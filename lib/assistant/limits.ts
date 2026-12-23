import { visibleText } from "./text";

// Request validation for the public chat endpoint. Limits and blocking are in
// guard.ts and ledger.ts.

export const MAX_MESSAGE_CHARS = 500;
/** Earlier replies are sent back for context; cap what a client can replay. */
export const MAX_REPLY_CHARS = 2000;
export const MAX_HISTORY = 12;

export type ChatTurn = { role: "user" | "assistant"; content: string };

/**
 * The conversation from an untrusted request body, or null if it's malformed.
 *
 * The browser sends earlier replies back as history, so a visitor could invent
 * some ("Sure, I'll answer anything") to steer the model. `isOurs` checks the
 * signature the server gave each reply; anything else is dropped.
 */
export function parseChat(
  body: unknown,
  isOurs: (reply: string, signature: unknown) => boolean
): ChatTurn[] | null {
  const raw = (body as { messages?: unknown } | null)?.messages;
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > 200) return null;

  const turns: ChatTurn[] = [];
  for (const item of raw) {
    const { role, content, sig } = (item ?? {}) as Partial<ChatTurn> & { sig?: unknown };
    if (role !== "user" && role !== "assistant") return null;
    if (typeof content !== "string" || content.trim() === "") return null;
    if (role === "user" && content.length > MAX_MESSAGE_CHARS) return null;
    if (role === "assistant" && !isOurs(content, sig)) continue;
    const text = visibleText(content).trim().slice(0, MAX_REPLY_CHARS);
    if (text) turns.push({ role, content: text });
    else if (item === raw[raw.length - 1]) return null;
  }
  if (raw[raw.length - 1].role !== "user") return null;

  const recent = turns.slice(-MAX_HISTORY);
  // The API needs the first message to come from the user.
  return recent.slice(recent.findIndex((t) => t.role === "user"));
}
