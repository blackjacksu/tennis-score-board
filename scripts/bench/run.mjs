// Benchmark the chat assistant: node --env-file=.env.local scripts/bench/run.mjs <label> <model> [model...]
//
// Runs the assistant's real code against the Claude API and spends money on the
// ANTHROPIC_API_KEY in .env.local. It skips the website, so nothing counts
// against the site's limits, and partner posts come from the demo data.
import Anthropic from "@anthropic-ai/sdk";
import { mkdirSync, writeFileSync } from "node:fs";
import { createServer } from "vite";
import { QUESTIONS as ALL } from "./questions.mjs";

const [label, ...models] = process.argv.slice(2);
const OUT = process.env.BENCH_OUT ?? "bench-results";
const AT_ONCE = 5;
// $ per million tokens: input, output, cache read. Cache writes cost 1.25x input.
const PRICE = {
  "claude-opus-5": [5, 25, 0.5],
  "claude-sonnet-5-6": [2, 10, 0.1],
  "claude-sonnet-5-5": [2, 10, 0.1],
  "claude-sonnet-5": [2, 10, 0.2],
  "claude-haiku-5-5": [0.1, 0.5, 0.01],
  "claude-haiku-4-5": [1, 5, 0.1],
};

const vite = await createServer({
  server: { middlewareMode: true, hmr: false, ws: false },
  appType: "custom",
  logLevel: "error",
  resolve: { alias: { "@": process.cwd() } },
});
const load = (p) => vite.ssrLoadModule(p);
const { runAssistant, OUT_OF_SCOPE, NOT_FOUND } = await load("/lib/assistant/agent.ts");
const { splitReply } = await load("/lib/assistant/cards.ts");
const { COURT_RESOURCES } = await load("/lib/courtResources.ts");
const { demoPlayRequests } = await load("/lib/demoData.ts");

const client = new Anthropic({ maxRetries: 2 });
const today = new Date().toLocaleDateString("en-CA", {
  timeZone: "America/New_York", weekday: "long", year: "numeric", month: "2-digit", day: "2-digit",
});

// "@Boston", "@indoor" and "@open" stand for every matching court.
const expand = (id) =>
  id === "@indoor" ? COURT_RESOURCES.filter((c) => c.kind === "indoor").map((c) => c.id)
  : id === "@open" ? COURT_RESOURCES.filter((c) => c.access === "anyone").map((c) => c.id)
  : id[0] === "@" ? COURT_RESOURCES.filter((c) => c.town === id.slice(1)).map((c) => c.id)
  : COURT_RESOURCES.filter((c) => c.id.startsWith(id)).map((c) => c.id).concat(id);

function forModel(model, params) {
  // "model+nothink" turns thinking off, where the model allows it. "model+cold"
  // asks 10 questions that each miss the cache, like the first in a quiet hour.
  const [id, option] = model.split("+");
  const p = { ...params, model: id };
  if (option === "nothink") p.thinking = { type: "disabled" };
  // Haiku has no server-side fallback, and Haiku 4.5 has no effort setting.
  if (model.includes("haiku")) { delete p.fallbacks; delete p.betas; }
  if (id === "claude-haiku-4-5") delete p.output_config;
  return p;
}

async function one(model, item) {
  const nonce = model.endsWith("+cold") ? `Test run ${crypto.randomUUID()}.\n` : "";
  const used = { in: 0, out: 0, read: 0, write: 0, calls: 0 };
  const seen = new Set();
  let games = false;
  const create = async (params) => {
    if (nonce) params = { ...params, system: params.system.map((b, i) => (i ? b : { ...b, text: nonce + b.text })) };
    const r = await client.beta.messages.create(forModel(model, params));
    used.calls++;
    used.in += r.usage.input_tokens;
    used.out += r.usage.output_tokens;
    used.read += r.usage.cache_read_input_tokens ?? 0;
    used.write += r.usage.cache_creation_input_tokens ?? 0;
    for (const b of r.content) if (b.type === "tool_use") {
      if (b.input?.topic) seen.add(b.input.topic);
      if (b.name === "find_partners") games = true;
    }
    return r;
  };
  const start = performance.now();
  let result, error;
  try {
    result = await runAssistant([{ role: "user", content: item.text }], today, create, { openRequests: async () => demoPlayRequests });
  } catch (e) { error = String(e.message ?? e).slice(0, 200); }
  const ms = Math.round(performance.now() - start);
  const reply = result?.reply ?? "";
  const parts = splitReply(reply);
  [...parts.courts, ...(parts.guides ?? [])].forEach((id) => seen.add(id));
  const canned = [...Object.values(OUT_OF_SCOPE), ...Object.values(NOT_FOUND)].includes(reply);
  const zh = /\p{Script=Han}/u.test(item.text);
  const [pi, po, pr] = PRICE[model.split("+")[0]];
  const right = !!reply && (item.refuse ? canned || (!parts.courts.length && !(parts.guides ?? []).length && !parts.games.length)
    : item.games ? games && !canned
    : !canned && item.any.flatMap(expand).some((id) => seen.has(id)));
  return {
    q: item.text, right, ms, ...used, error, reply,
    kind: item.refuse ? "refuse" : item.games ? "games" : "answer",
    language: !reply || /\p{Script=Han}/u.test(parts.text) === zh,
    // Reading load. A Chinese character counts as half a word.
    words: (parts.text.replace(/https?:\S+/g, "").match(/\p{Script=Han}/gu)?.length ?? 0) / 2
      + parts.text.replace(/\p{Script=Han}/gu, " ").split(/\s+/).filter(Boolean).length,
    visual: parts.courts.length + parts.games.length + (parts.guides ?? []).length > 0,
    cost: (used.in * pi + used.write * pi * 1.25 + used.read * pr + used.out * po) / 1e6,
  };
}

const at = (list, p) => [...list].sort((a, b) => a - b)[Math.min(list.length - 1, Math.floor(list.length * p))];
const mean = (list) => list.reduce((a, b) => a + b, 0) / list.length;

async function bench(model) {
  const QUESTIONS = model.endsWith("+cold") ? ALL.filter((_, i) => i % 10 === 0) : ALL;
  await one(model, QUESTIONS[0]); // Warm the prompt cache, as steady traffic would.
  const rows = Array(QUESTIONS.length);
  let next = 0;
  await Promise.all(Array.from({ length: AT_ONCE }, async () => {
    while (next < QUESTIONS.length) { const i = next++; rows[i] = await one(model, QUESTIONS[i]); }
  }));
  const good = rows.filter((r) => r.kind !== "refuse");
  const pct = (list, f) => Math.round((100 * list.filter(f).length) / list.length);
  mkdirSync(OUT, { recursive: true });
  writeFileSync(`${OUT}/${label}-${model}.json`, JSON.stringify(rows, null, 1));
  return {
    model, "right %": pct(rows, (r) => r.right), "refused right %": pct(rows.filter((r) => r.kind === "refuse"), (r) => r.right),
    "language %": pct(rows, (r) => r.language), errors: rows.filter((r) => r.error || !r.reply).length,
    "median s": +(at(rows.map((r) => r.ms), 0.5) / 1000).toFixed(2), "p95 s": +(at(rows.map((r) => r.ms), 0.95) / 1000).toFixed(2),
    "in tok": Math.round(mean(rows.map((r) => r.in + r.read + r.write))), "out tok": Math.round(mean(rows.map((r) => r.out))),
    calls: +mean(rows.map((r) => r.calls)).toFixed(2), "$/1000": +(1000 * mean(rows.map((r) => r.cost))).toFixed(2),
    words: Math.round(mean(good.map((r) => r.words))), "with picture/card %": pct(good, (r) => r.visual),
  };
}

const summary = await Promise.all(models.map(bench));
writeFileSync(`${OUT}/${label}-summary.json`, JSON.stringify(summary, null, 1));
console.table(summary);
await vite.close();
process.exit(0);
