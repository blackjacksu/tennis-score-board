import type Anthropic from "@anthropic-ai/sdk";
import { languageOf } from "./text";
import { joinReply, knownParts, splitReply, type GameCard } from "./cards";
import { unsafeReply } from "./guard";
import type { ChatTurn } from "./limits";
import { ASSISTANT_SYSTEM } from "./prompt";
import { ASSISTANT_TOOLS, runTool, type ToolDeps } from "./tools";

export const ASSISTANT_MODEL = "claude-sonnet-5-6";
/** Model calls per question. The last one may not use tools, so it must answer. */
export const MAX_ROUNDS = 3;
/** Covers thinking and the reply. Deliberately low: replies are a few lines. */
const MAX_TOKENS = 2000;

// The boundary, enforced here rather than left to the model: a reply only
// reaches the visitor if it points to a real guide or court of ours, or if the
// Find a Game board was checked. Otherwise they get one of these.
export const OUT_OF_SCOPE = {
  en: "I can only answer questions about playing tennis around Greater Boston: courts, partners, gear and stringing, lessons and leagues, and this website. Try asking about a town, or see #book and #play.",
  zh: "我只能回答在大波士頓地區打網球的問題：球場與預約、找球友、球具與穿線、課程與聯賽，以及本網站的使用方式。你可以輸入城鎮名稱來詢問，或查看 #book 與 #play。",
};
export const NOT_FOUND = {
  en: "I don't have that in my listings. You can browse every court at #book, or call that town's recreation department.",
  zh: "我的資料中沒有這項資訊。你可以在 #book 瀏覽所有球場，或致電該城鎮的 recreation 部門詢問。",
};
export const LOOKUP_DOWN = {
  en: "I can't look that up right now. You can still browse courts at #book and partner requests at #play.",
  zh: "目前無法查詢這項資訊。你仍可在 #book 瀏覽球場，或在 #play 查看找球友的需求。",
};
type CreateParams = Anthropic.Beta.Messages.MessageCreateParamsNonStreaming;
/** The one SDK call this loop needs, so tests can stand in for the API. */
export type CreateMessage = (
  params: CreateParams
) => Promise<Anthropic.Beta.BetaMessage>;

export type AssistantResult = {
  /** Null when the model declined, ran out of room, or said nothing. */
  reply: string | null;
  /** Find a Game posts the reply refers to, for the chat box to draw. */
  games: GameCard[];
  /** The model answered without support from our data, so it was replaced. */
  offTopic: boolean;
  inputTokens: number;
  outputTokens: number;
};

export async function runAssistant(
  turns: ChatTurn[],
  today: string,
  create: CreateMessage,
  deps: ToolDeps
): Promise<AssistantResult> {
  const messages: Anthropic.Beta.BetaMessageParam[] = turns.map((t, i) =>
    i === turns.length - 1
      ? {
          role: "user",
          content: [
            { type: "text", text: `Today in Boston is ${today}.` },
            { type: "text", text: t.content },
          ],
        }
      : t
  );

  let inputTokens = 0;
  let outputTokens = 0;
  let checkedBoard = false;
  const gamesSeen = new Map<string, GameCard>();
  const lang = languageOf(turns[turns.length - 1].content);
  const done = (reply: string | null, offTopic = false, games: GameCard[] = []): AssistantResult => ({
    reply,
    games,
    offTopic,
    inputTokens,
    outputTokens,
  });

  for (let round = 1; round <= MAX_ROUNDS; round++) {
    const response = await create({
      model: ASSISTANT_MODEL,
      max_tokens: MAX_TOKENS,
      // Short lookups don't need deep thinking, and this is a chat box.
      output_config: { effort: "low" },
      system: [
        { type: "text", text: ASSISTANT_SYSTEM, cache_control: { type: "ephemeral" } },
      ],
      tools: ASSISTANT_TOOLS,
      tool_choice: { type: round === MAX_ROUNDS ? "none" : "auto" },
      messages,
      // If a safety classifier declines a harmless question, the API retries it
      // on another Claude model instead of leaving the visitor with nothing.
      // Haiku models don't support this; remove both lines if switching to one.
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
    });

    const u = response.usage;
    inputTokens +=
      u.input_tokens + (u.cache_creation_input_tokens ?? 0) + (u.cache_read_input_tokens ?? 0);
    outputTokens += u.output_tokens;

    if (response.stop_reason === "end_turn") {
      const reply = response.content
        .flatMap((b) => (b.type === "text" ? [b.text] : []))
        .join("")
        .trim();
      // A lookup can succeed and the reply still carry code or an essay.
      if (unsafeReply(reply)) return done(OUT_OF_SCOPE[lang], true);
      if (!reply) return done(null);
      if (/\[not-found\]/i.test(reply)) return done(NOT_FOUND[lang]);
      const parts = knownParts(splitReply(reply), new Set(gamesSeen.keys()));
      if (!checkedBoard && !parts.guides.length && !parts.courts.length) return done(OUT_OF_SCOPE[lang], true);
      return done(joinReply(parts) || null, false, parts.games.map((ref) => gamesSeen.get(ref)!));
    }
    // Any other stop can leave a half-written tool call behind; never run it.
    if (response.stop_reason !== "tool_use") return done(null);

    const calls = response.content.flatMap((b) => (b.type === "tool_use" ? [b] : []));
    const outcomes = await Promise.all(calls.map((c) => runTool(c.name, c.input, deps)));
    // A failed lookup is our outage, not an off-topic question.
    if (outcomes.every((o) => o.isError)) return done(LOOKUP_DOWN[lang]);
    checkedBoard = true;
    for (const o of outcomes) o.games?.forEach((g) => gamesSeen.set(g.ref, g));

    messages.push({ role: "assistant", content: response.content });
    messages.push({
      role: "user",
      content: outcomes.map((out, i) => ({
        type: "tool_result" as const,
        tool_use_id: calls[i].id,
        content: out.content,
        is_error: out.isError,
      })),
    });
  }
  return done(null);
}
