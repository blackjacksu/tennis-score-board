import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";
import { runAssistant } from "@/lib/assistant/agent";
import { recordTokens, reserve } from "@/lib/assistant/ledger";
import { parseChat } from "@/lib/assistant/limits";
import { demoPlayRequests } from "@/lib/demoData";
import type { PlayRequest } from "@/lib/matchmaking";
import { isSupabaseConfigured } from "@/lib/supabase";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const enabled = () => !!process.env.ANTHROPIC_API_KEY;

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

  const turns = parseChat(await request.json().catch(() => null));
  if (!turns) return fail("BAD_REQUEST", 400);

  try {
    const { allowed, id } = await reserve(request);
    if (!allowed) return fail("LIMIT", 429);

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
    await recordTokens(id, result.inputTokens, result.outputTokens);
    return result.reply ? NextResponse.json({ reply: result.reply }) : fail("NO_REPLY", 502);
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
