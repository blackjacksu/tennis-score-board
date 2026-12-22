import "server-only";
import { createHmac } from "node:crypto";
import { getSupabaseAdmin } from "../supabase-admin";
import { isSupabaseConfigured } from "../supabase";
import { dailyTotalFrom, withinLimits } from "./limits";

// One row per question in assistant_usage: it enforces the limits and doubles
// as the record of what the API key is being spent on. No message text is kept.
// Refused questions are removed again; otherwise one visitor hammering past
// their own limit would use up the daily total for everyone.

const HOUR = 3_600_000;
const memory: { visitor: string; at: number }[] = [];

/** A keyed hash, so the table never holds an IP address. */
function visitorId(request: Request): string {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  return createHmac("sha256", process.env.SUPABASE_SERVICE_ROLE_KEY || "demo")
    .update(`assistant:${ip}`)
    .digest("hex");
}

/** Records the question first, then counts, so parallel requests can't slip by. */
export async function reserve(
  request: Request
): Promise<{ allowed: boolean; id: number | null }> {
  const visitor = visitorId(request);
  const daily = dailyTotalFrom(process.env.ASSISTANT_DAILY_LIMIT);
  const now = Date.now();

  if (!isSupabaseConfigured) {
    while (memory.length && memory[0].at < now - 24 * HOUR) memory.shift();
    const entry = { visitor, at: now };
    memory.push(entry);
    const visitorLastHour = memory.filter(
      (m) => m.visitor === visitor && m.at > now - HOUR
    ).length;
    const allowed = withinLimits({ visitorLastHour, totalLastDay: memory.length }, daily);
    if (!allowed) memory.splice(memory.indexOf(entry), 1);
    return { allowed, id: null };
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
  const allowed = withinLimits({ visitorLastHour: hour.count, totalLastDay: day.count }, daily);
  if (!allowed) {
    const removed = await table().delete().eq("id", data.id);
    if (removed.error) console.error("assistant_usage cleanup failed", removed.error.message);
  }
  return { allowed, id: data.id as number };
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
