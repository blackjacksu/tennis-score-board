import "server-only";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { getSupabaseAdmin } from "../supabase-admin";
import { isSupabaseConfigured } from "../supabase";
import { guardConfig, POINTS, visitorAddress, type StrikeReason } from "./guard";

// Who may spend the API key, and the record of who misused it.
//   assistant_usage    one row per question; enforces the limits
//   assistant_strikes  one row per misuse; enough points block the visitor
// Neither table holds message text or an IP address, only a keyed hash.
//
// Refused questions are removed from assistant_usage again; otherwise one
// visitor hammering past their own limit would use up everyone's day.

const HOUR = 3_600_000;
const memory = {
  usage: [] as { visitor: string; at: number }[],
  strikes: [] as { visitor: string; at: number; points: number }[],
};

const demoSecret = randomBytes(32).toString("hex");
const mac = (purpose: string, value: string) =>
  createHmac("sha256", (isSupabaseConfigured && process.env.SUPABASE_SERVICE_ROLE_KEY) || demoSecret)
    .update(`${purpose}:${value}`)
    .digest("hex");

const visitorId = (headers: Headers) => mac("assistant", visitorAddress(headers));

/** Proves a reply sent back as history is one we wrote. See parseChat. */
export const signReply = (reply: string) => mac("assistant-reply", reply);
export function isOurReply(reply: string, signature: unknown): boolean {
  if (typeof signature !== "string" || !/^[0-9a-f]{64}$/.test(signature)) return false;
  return timingSafeEqual(Buffer.from(signature), Buffer.from(signReply(reply)));
}

async function pointsAgainst(visitor: string, hours: number): Promise<number> {
  const from = Date.now() - hours * HOUR;
  if (!isSupabaseConfigured) {
    memory.strikes = memory.strikes.filter((s) => s.at > from);
    return memory.strikes.filter((s) => s.visitor === visitor).reduce((n, s) => n + s.points, 0);
  }
  const { data, error } = await getSupabaseAdmin()
    .from("assistant_strikes")
    .select("points")
    .eq("visitor", visitor)
    .gt("created_at", new Date(from).toISOString())
    .limit(1000);
  if (error) throw new Error(`assistant_strikes read: ${error.message}`);
  return (data as { points: number }[]).reduce((n, s) => n + s.points, 0);
}

/** Records misuse. Never throws: the visitor's answer doesn't depend on it. */
export async function strike(headers: Headers, reason: StrikeReason): Promise<void> {
  try {
    const { blockPoints, blockHours, action } = guardConfig();
    const visitor = visitorId(headers);
    const before = await pointsAgainst(visitor, blockHours);
    // Already at the threshold: more rows would only fill the table.
    if (before >= blockPoints) return;
    const points = POINTS[reason];
    if (!isSupabaseConfigured) memory.strikes.push({ visitor, at: Date.now(), points });
    else {
      const { error } = await getSupabaseAdmin().from("assistant_strikes").insert({ visitor, reason, points });
      if (error) throw new Error(error.message);
    }
    if (before + points >= blockPoints) {
      console.warn(`assistant: visitor ${visitor.slice(0, 12)} reached ${before + points} points (${reason}); ${action === "block" ? `blocked for ${blockHours}h` : "log only"}`);
    }
  } catch (err) {
    console.error("assistant: strike not recorded", err);
  }
}

export type Reservation = {
  status: "ok" | "blocked" | "visitor_limit" | "daily_limit";
  id: number | null;
};

/** Records the question first, then counts, so parallel requests can't slip by. */
export async function reserve(headers: Headers): Promise<Reservation> {
  const visitor = visitorId(headers);
  const { hourly, daily, blockPoints, blockHours, action } = guardConfig();
  if (action === "block" && (await pointsAgainst(visitor, blockHours)) >= blockPoints) {
    return { status: "blocked", id: null };
  }

  const now = Date.now();
  const decide = (lastHour: number, lastDay: number): Reservation["status"] =>
    lastHour > hourly ? "visitor_limit" : lastDay > daily ? "daily_limit" : "ok";

  if (!isSupabaseConfigured) {
    memory.usage = memory.usage.filter((m) => m.at > now - 24 * HOUR);
    const entry = { visitor, at: now };
    memory.usage.push(entry);
    const lastHour = memory.usage.filter((m) => m.visitor === visitor && m.at > now - HOUR).length;
    const status = decide(lastHour, memory.usage.length);
    if (status !== "ok") memory.usage.splice(memory.usage.indexOf(entry), 1);
    return { status, id: null };
  }

  const table = () => getSupabaseAdmin().from("assistant_usage");
  const { data, error } = await table().insert({ visitor }).select("id").single();
  if (error) throw new Error(`assistant_usage insert: ${error.message}`);

  const since = (ms: number) => new Date(now - ms).toISOString();
  const [hour, day] = await Promise.all([
    table().select("id", { count: "exact", head: true }).eq("visitor", visitor).gt("created_at", since(HOUR)),
    table().select("id", { count: "exact", head: true }).gt("created_at", since(24 * HOUR)),
  ]);
  if (hour.error || day.error || hour.count == null || day.count == null) {
    throw new Error("assistant_usage count failed");
  }
  const status = decide(hour.count, day.count);
  if (status !== "ok") {
    const removed = await table().delete().eq("id", data.id);
    if (removed.error) console.error("assistant_usage cleanup failed", removed.error.message);
  }
  return { status, id: data.id as number };
}

export async function recordTokens(id: number | null, input: number, output: number) {
  if (id === null) {
    // Demo mode has no table to write to.
    console.info(`assistant: ${input} input tokens, ${output} output tokens`);
    return;
  }
  const { error } = await getSupabaseAdmin()
    .from("assistant_usage")
    .update({ input_tokens: input, output_tokens: output })
    .eq("id", id);
  if (error) console.error("assistant_usage update failed", error.message);
}

/**
 * The same limits and blocks for Find a Game, which reads each post with AI.
 * Returns null when this post should use the plain keyword parser instead.
 */
export async function reserveForPost(headers: Headers, suspicious: boolean): Promise<Reservation | null> {
  if (!guardConfig().enabled) return null;
  try {
    if (suspicious) {
      await strike(headers, "injection");
      return null;
    }
    const reservation = await reserve(headers);
    if (reservation.status === "visitor_limit") await strike(headers, "rate_limited");
    return reservation.status === "ok" ? reservation : null;
  } catch (err) {
    console.error("play request: AI use could not be recorded", err);
    return null;
  }
}
