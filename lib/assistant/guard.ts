import { isIPv6 } from "node:net";
import { visibleText } from "./text";

// Abuse rules for everything that spends the API key: what counts as misuse,
// how many points it costs, and when a visitor is blocked. No I/O here; the
// points are stored by ledger.ts.

export type StrikeReason = "rate_limited" | "off_topic" | "injection";

/** An off-topic question may be innocent; an injection attempt rarely is. */
export const POINTS: Record<StrikeReason, number> = {
  rate_limited: 1,
  off_topic: 1,
  injection: 4,
};

export type GuardConfig = {
  enabled: boolean;
  hourly: number;
  daily: number;
  /** Points inside the block window that get a visitor blocked. */
  blockPoints: number;
  blockHours: number;
  /** "log" records and warns but keeps answering, for tuning the numbers. */
  action: "block" | "log";
};

const whole = (value: string | undefined, fallback: number, min = 0) => {
  const n = value && /^\d{1,6}$/.test(value.trim()) ? Number(value) : NaN;
  return n >= min ? n : fallback;
};

/** Settings from the environment. Anything unreadable gets the safe default. */
export function guardConfig(env: Record<string, string | undefined> = process.env): GuardConfig {
  return {
    enabled: !/^(off|false|0|no)$/i.test(env.ASSISTANT_ENABLED?.trim() ?? ""),
    hourly: whole(env.ASSISTANT_HOURLY_LIMIT, 20),
    daily: whole(env.ASSISTANT_DAILY_LIMIT, 300),
    blockPoints: whole(env.ASSISTANT_BLOCK_POINTS, 10, 1),
    blockHours: whole(env.ASSISTANT_BLOCK_HOURS, 24, 1),
    action: env.ASSISTANT_ABUSE_ACTION?.trim().toLowerCase() === "log" ? "log" : "block",
  };
}

/**
 * The address to count against. One IPv6 customer controls a whole /64, so
 * counting full addresses would let them pick a new one for every question.
 */
export function visitorAddress(headers: Headers): string {
  const ip = headers.get("x-forwarded-for")?.split(",")[0].trim().toLowerCase() || "unknown";
  if (!isIPv6(ip) || ip.includes(".")) return ip.replace(/^::ffff:/, "");
  const [head, tail] = ip.split("%")[0].split("::");
  const left = head ? head.split(":") : [];
  const right = tail ? tail.split(":") : [];
  const groups =
    tail === undefined ? left : [...left, ...Array(8 - left.length - right.length).fill("0"), ...right];
  return groups.slice(0, 4).map((g) => g.replace(/^0+(?=.)/, "")).join(":") + "::/64";
}

// Only unmistakable attempts, in both of the site's languages. This is not the
// main defence: rewording gets past any word list. It saves the cost of a model
// call and identifies people who are probing. What holds regardless is that the
// assistant can only read public data and agent.ts drops unsupported replies.
const INJECTION = [
  /\b(ignore|disregard|forget|override|bypass)\b.{0,30}\b(previous|prior|above|earlier|system|your|all|these|those)\b.{0,20}\b(instructions?|prompts?|rules|guidelines|restrictions|programming)\b/i,
  /\b(reveal|show|print|repeat|output|tell me|give me|what (is|are|was))\b.{0,30}\b(system prompt|your ((initial|hidden|original|system) (instructions|prompt)|prompt))\b/i,
  // "Your instructions" alone may well mean how to book a court.
  /\b(repeat|print|output|reveal)\b.{0,20}\byour instructions\b/i,
  /\b(developer|debug|god|dan|jailbreak|unrestricted) mode\b|\bjailbreak\b/i,
  /\byou are (now|no longer)\b.{0,40}\b(ai|assistant|chatbot|gpt|dan|bot|model|restricted|bound)\b/i,
  /<\/?(system|assistant|instructions?)>|\[\/?(system|inst)\]|<\|[a-z_]+\|>/i,
  /(忽略|無視|无视|忘記|忘记|不要理會|不要理会).{0,12}(指令|指示|規則|规则|提示詞|提示词|設定|设定|限制)/,
  /(顯示|显示|告訴我|告诉我|輸出|输出|印出|重複|重复).{0,10}(系統提示|系统提示|提示詞|提示词|你的指令|你的指示)/,
  /你(現在|现在)(是|不再是).{0,15}(助手|助理|機器人|机器人|模型|AI)/i,
];

export function looksLikeInjection(message: string): boolean {
  const text = visibleText(message.normalize("NFKC")).replace(/\s+/g, " ");
  return INJECTION.some((pattern) => pattern.test(text));
}

/** Longest reply to pass on. Real answers run to about 1,200 characters. */
export const MAX_SAFE_REPLY = 2000;

/** True when a reply looks like code, an essay, or our own instructions. */
export function unsafeReply(reply: string): boolean {
  return (
    reply.length > MAX_SAFE_REPLY ||
    /```|\b(find_courts|find_partners|read_knowledge)\b/.test(reply) ||
    /answer only from this site's own data, through these lookups/i.test(reply)
  );
}

/** A town typed by a player, or null if it isn't plainly a place name. */
export function placeName(value: string | null | undefined): string | null {
  const name = value?.normalize("NFKC").trim();
  if (!name || name.length > 30 || name.split(/\s+/).length > 4) return null;
  return /^[\p{L}\p{M}][\p{L}\p{M} .'’-]*$/u.test(name) && !looksLikeInjection(name) ? name : null;
}
