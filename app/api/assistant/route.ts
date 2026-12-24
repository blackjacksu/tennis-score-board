import Anthropic from "@anthropic-ai/sdk";
import { after, NextResponse } from "next/server";
import { OUT_OF_SCOPE, runAssistant } from "@/lib/assistant/agent";
import { isTappedCard, type GameCard } from "@/lib/assistant/cards";
import { guardConfig, looksLikeInjection } from "@/lib/assistant/guard";
import { isOurReply, recordTokens, reserve, signReply, strike } from "@/lib/assistant/ledger";
import { parseChat } from "@/lib/assistant/limits";
import { languageOf } from "@/lib/assistant/text";
import { demoPlayRequests } from "@/lib/demoData";
import type { PlayRequest } from "@/lib/matchmaking";
import { isSupabaseConfigured } from "@/lib/supabase";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const enabled = () => !!process.env.ANTHROPIC_API_KEY && guardConfig().enabled;

/** Lets the chat box show whether it's switched on. */
export function GET() {
  return NextResponse.json({ enabled: enabled() });
}

async function openRequests(): Promise<PlayRequest[]> {
  if (!isSupabaseConfigured) return demoPlayRequests;
  const { data, error } = await getSupabaseAdmin()
    .from("play_requests")
    .select("*")
    .eq("status", "open")
    .gt("expires_at", new Date().toISOString())
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) throw new Error(error.message);
  return data as PlayRequest[];
}

export async function POST(request: Request) {
  const fail = (error: string, status: number) => NextResponse.json({ error }, { status });
  if (!enabled()) return fail("NOT_CONFIGURED", 503);

  // Tapped cards never came from the server, so they carry no signature. They
  // are safe as history because they can only name one of our guides.
  const isOurs = (reply: string, sig: unknown) => isTappedCard(reply) || isOurReply(reply, sig);
  const parsed = parseChat(await request.json().catch(() => null), isOurs);
  if (!parsed) return fail("BAD_REQUEST", 400);
  const question = parsed[parsed.length - 1];
  const answer = (reply: string, games: GameCard[] = []) =>
    NextResponse.json({ reply, sig: signReply(reply), games });

  try {
    // Never reaches Claude, so it doesn't use up anyone's daily total either.
    if (looksLikeInjection(question.content)) {
      await strike(request.headers, "injection");
      return answer(OUT_OF_SCOPE[languageOf(question.content)]);
    }

    const { status, id } = await reserve(request.headers);
    if (status === "blocked") return fail("BLOCKED", 429);
    if (status === "visitor_limit") await strike(request.headers, "rate_limited");
    if (status !== "ok") return fail("LIMIT", 429);

    const turns = parsed.filter((t) => t.role === "assistant" || !looksLikeInjection(t.content));

    const client = new Anthropic({ maxRetries: 1 });
    // One deadline for the whole answer, inside the platform's maxDuration.
    const signal = AbortSignal.timeout(50_000);
    const today = new Date().toLocaleDateString("en-CA", {
      timeZone: "America/New_York",
      weekday: "long",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
    const result = await runAssistant(
      turns,
      today,
      (params) => client.beta.messages.create(params, { signal }),
      { openRequests }
    );
    // Bookkeeping runs after the reply is sent, so nobody waits for it.
    after(async () => {
      await recordTokens(id, result.inputTokens, result.outputTokens);
      if (result.offTopic) await strike(request.headers, "off_topic");
    });
    return result.reply ? answer(result.reply, result.games) : fail("NO_REPLY", 502);
  } catch (err) {
    if (err instanceof Anthropic.AuthenticationError) {
      console.error("assistant: ANTHROPIC_API_KEY was rejected");
    } else if (err instanceof Anthropic.RateLimitError) {
      console.error("assistant: Anthropic rate limit reached");
    } else {
      console.error("assistant failed", err);
    }
    return fail("UNAVAILABLE", 502);
  }
}
