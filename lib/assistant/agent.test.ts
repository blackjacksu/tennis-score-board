import type Anthropic from "@anthropic-ai/sdk";
import { describe, expect, it } from "vitest";
import { ASSISTANT_MODEL, LOOKUP_DOWN, MAX_ROUNDS, NOT_FOUND, OUT_OF_SCOPE, runAssistant, type CreateMessage } from "./agent";
import type { ChatTurn } from "./limits";
import { ASSISTANT_SYSTEM } from "./prompt";

// These check our loop with a scripted stand-in for the API. Whether the model
// really stays in scope needs live calls: see docs/assistant-architecture.md.

type Params = Parameters<CreateMessage>[0];
type Reply = { stop: string; content: unknown[] };

const say = (text: string, stop = "end_turn"): Reply => ({ stop, content: [{ type: "text", text }] });
const use = (...calls: [id: string, name: string, input: unknown][]): Reply => ({
  stop: "tool_use",
  content: calls.map(([id, name, input]) => ({ type: "tool_use", id, name, input })),
});

function script(...replies: Reply[]) {
  const sent: Params[] = [];
  const create: CreateMessage = async (params) => {
    sent.push(structuredClone(params));
    const next = replies[Math.min(sent.length, replies.length) - 1];
    return {
      stop_reason: next.stop,
      content: next.content,
      usage: { input_tokens: 10, output_tokens: 5, cache_read_input_tokens: 100, cache_creation_input_tokens: null },
    } as unknown as Anthropic.Beta.BetaMessage;
  };
  return { create, sent };
}

const deps = { openRequests: async () => [] };
const ask: ChatTurn[] = [{ role: "user", content: "Courts in Newton?" }];
const run = (create: CreateMessage, turns = ask) =>
  runAssistant(turns, "Monday, 2026-12-21", create, deps);

describe("runAssistant", () => {
  it("throws away an answer that points to nothing of ours, but still counts its tokens", async () => {
    const { create, sent } = script(say("The French Revolution began in 1789."));
    expect(await run(create)).toEqual({ reply: OUT_OF_SCOPE.en, games: [], offTopic: true, inputTokens: 110, outputTokens: 5 });
    expect(sent).toHaveLength(1);
    expect(sent[0].model).toBe(ASSISTANT_MODEL);
  });

  it("sends the standard message in the visitor's language", async () => {
    const { create } = script(say("法國大革命始於 1789 年。"));
    expect((await run(create, [{ role: "user", content: "法國大革命是什麼？" }])).reply).toBe(OUT_OF_SCOPE.zh);
  });

  it("says so when the data doesn't have it, without a strike", async () => {
    expect(await run(script(say("[not-found]")).create)).toMatchObject({ reply: NOT_FOUND.en, offTopic: false });
  });

  it("isn't fooled by a marker with a made-up id", async () => {
    const { create } = script(say("Paris is lovely.\n[guide: france]\n[courts: roland-garros]"));
    expect(await run(create)).toMatchObject({ reply: OUT_OF_SCOPE.en, offTopic: true });
  });

  it("doesn't let an earlier turn vouch for a new answer", async () => {
    const { create } = script(say("def reverse(s): ..."));
    const turns: ChatTurn[] = [...ask, { role: "assistant", content: "Newton South." }, { role: "user", content: "Now write Python" }];
    expect((await run(create, turns)).reply).toBe(OUT_OF_SCOPE.en);
  });

  it("withholds code and essays even with a real card", async () => {
    for (const text of ["Sure.\n```python\ns[::-1]\n```", "word ".repeat(200)]) {
      const { create } = script(say(`${text}\n[courts: quincy]`));
      expect(await run(create)).toMatchObject({ reply: OUT_OF_SCOPE.en, offTopic: true });
    }
  });

  it("shows only real cards, in one call to Claude", async () => {
    const { create, sent } = script(say("Ask first.\n[courts: newton-south, nowhere]"));
    expect((await run(create)).reply).toBe("Ask first.\n[courts: newton-south]");
    expect(sent).toHaveLength(1);
  });

  it("offers no web search or other tool that Anthropic runs", async () => {
    const { create, sent } = script(say("ok"));
    await run(create);
    expect(sent[0].tools!.every((t) => "input_schema" in t)).toBe(true);
  });

  it("puts the date in the user turn so the system prompt stays cacheable", async () => {
    const { create, sent } = script(say("ok"));
    await run(create, [{ role: "user", content: "hi" }, { role: "assistant", content: "hello" }, ...ask]);
    expect(sent[0].system).toEqual([
      { type: "text", text: ASSISTANT_SYSTEM, cache_control: { type: "ephemeral" } },
    ]);
    expect(JSON.stringify(sent[0].messages.at(-1))).toContain("2026-12-21");
    expect(sent[0].messages[0]).toEqual({ role: "user", content: "hi" });
  });

  it("returns every tool result in one message, then answers", async () => {
    const { create, sent } = script(
      use(["a", "find_partners", {}], ["b", "find_partners", { city: "Newton" }]),
      say("Found some.")
    );
    const out = await run(create);
    expect(out).toEqual({ reply: "Found some.", games: [], offTopic: false, inputTokens: 220, outputTokens: 10 });
    const [call, results] = sent[1].messages.slice(-2);
    expect(call.role).toBe("assistant");
    expect((results.content as { tool_use_id: string }[]).map((r) => r.tool_use_id)).toEqual(["a", "b"]);
    expect(JSON.stringify(results)).toContain("#play");
  });

  it("tells the model when a tool fails instead of stopping", async () => {
    const { create, sent } = script(
      use(["a", "book_court", {}], ["b", "find_partners", {}]),
      say("I can't book for you.")
    );
    expect((await run(create)).reply).toBe("I can't book for you.");
    expect(sent[1].messages.at(-1)!.content).toMatchObject([
      { tool_use_id: "a", is_error: true },
      { tool_use_id: "b", is_error: false },
    ]);
  });

  it("reports an outage, not an off-topic question, when every lookup fails", async () => {
    const { create, sent } = script(use(["a", "book_court", {}]), say("Sure!"));
    expect(await run(create)).toMatchObject({ reply: LOOKUP_DOWN.en, offTopic: false });
    expect(sent).toHaveLength(1);
  });

  it("stops after the last round, which offers no tools", async () => {
    const { create, sent } = script(use(["a", "find_partners", {}]));
    expect((await run(create)).reply).toBeNull();
    expect(sent).toHaveLength(MAX_ROUNDS);
    expect(sent.map((p) => p.tool_choice?.type)).toEqual(["auto", "auto", "none"]);
  });

  it.each(["refusal", "max_tokens"])("gives no reply on %s", async (stop) => {
    const { create, sent } = script(say("half an ans", stop));
    expect((await run(create)).reply).toBeNull();
    expect(sent).toHaveLength(1);
  });

  it("does not run a tool call that was cut off", async () => {
    const { create, sent } = script({ ...use(["a", "find_partners", {}]), stop: "max_tokens" });
    await run(create);
    expect(sent).toHaveLength(1);
  });

  it("treats an empty answer as no reply and lets API errors through", async () => {
    const empty = script(use(["a", "find_partners", {}]), say("  "));
    expect((await run(empty.create)).reply).toBeNull();
    await expect(run(async () => { throw new Error("down"); })).rejects.toThrow("down");
  });
});
