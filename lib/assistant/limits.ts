// Request validation and spending limits for the public chat endpoint. Every
// message costs the site owner money, so all of these fail closed.

export const MAX_MESSAGE_CHARS = 500;
/** Earlier replies are sent back for context; cap what a client can replay. */
export const MAX_REPLY_CHARS = 2000;
export const MAX_HISTORY = 12;
export const HOURLY_PER_VISITOR = 20;
export const DEFAULT_DAILY_TOTAL = 300;

export type ChatTurn = { role: "user" | "assistant"; content: string };

/** The conversation from an untrusted request body, or null if it's malformed. */
export function parseChat(body: unknown): ChatTurn[] | null {
  const raw = (body as { messages?: unknown } | null)?.messages;
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > 200) return null;

  const turns: ChatTurn[] = [];
  for (const item of raw) {
    const { role, content } = (item ?? {}) as Partial<ChatTurn>;
    if (role !== "user" && role !== "assistant") return null;
    if (typeof content !== "string" || content.trim() === "") return null;
    if (role === "user" && content.length > MAX_MESSAGE_CHARS) return null;
    turns.push({ role, content: content.trim().slice(0, MAX_REPLY_CHARS) });
  }
  if (turns[turns.length - 1].role !== "user") return null;

  const recent = turns.slice(-MAX_HISTORY);
  // The API needs the first message to come from the user.
  return recent.slice(recent.findIndex((t) => t.role === "user"));
}

export type UsageCounts = { visitorLastHour: number; totalLastDay: number };

/** Counts include the request being decided. */
export function withinLimits(
  counts: UsageCounts,
  dailyTotal = DEFAULT_DAILY_TOTAL
): boolean {
  return counts.visitorLastHour <= HOURLY_PER_VISITOR && counts.totalLastDay <= dailyTotal;
}

/** ASSISTANT_DAILY_LIMIT, ignoring anything that isn't a whole number. */
export function dailyTotalFrom(value: string | undefined): number {
  return value && /^\d+$/.test(value.trim()) ? Number(value) : DEFAULT_DAILY_TOTAL;
}
