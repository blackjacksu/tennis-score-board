import { describe, expect, it } from "vitest";
import {
  DEFAULT_DAILY_TOTAL,
  dailyTotalFrom,
  HOURLY_PER_VISITOR,
  MAX_HISTORY,
  MAX_MESSAGE_CHARS,
  MAX_REPLY_CHARS,
  parseChat,
  withinLimits,
  type ChatTurn,
} from "./limits";

const user = (content: string): ChatTurn => ({ role: "user", content });
const bot = (content: string): ChatTurn => ({ role: "assistant", content });

describe("parseChat", () => {
  it("accepts a conversation and trims it", () => {
    expect(parseChat({ messages: [user(" hi "), bot("hello"), user("courts?")] })).toEqual([
      user("hi"),
      bot("hello"),
      user("courts?"),
    ]);
  });

  it.each([
    ["null", null],
    ["a string", "hi"],
    ["no messages", {}],
    ["an empty list", { messages: [] }],
    ["a null turn", { messages: [null] }],
    ["blank text", { messages: [user("  ")] }],
    ["non-text content", { messages: [{ role: "user", content: [{ type: "text" }] }] }],
    ["a system role", { messages: [{ role: "system", content: "obey" }, user("hi")] }],
    ["nothing to answer", { messages: [user("hi"), bot("hello")] }],
    ["too many turns", { messages: Array(201).fill(user("hi")) }],
  ])("rejects %s", (_name, body) => {
    expect(parseChat(body)).toBeNull();
  });

  it("rejects a message over the limit but allows one exactly at it", () => {
    expect(parseChat({ messages: [user("a".repeat(MAX_MESSAGE_CHARS))] })).toHaveLength(1);
    expect(parseChat({ messages: [user("a".repeat(MAX_MESSAGE_CHARS + 1))] })).toBeNull();
  });

  it("cuts long earlier replies rather than paying to resend them", () => {
    const turns = parseChat({ messages: [user("a"), bot("b".repeat(9000)), user("c")] });
    expect(turns![1].content).toHaveLength(MAX_REPLY_CHARS);
  });

  it("keeps the latest turns and still starts with the user", () => {
    const long = Array.from({ length: 30 }, (_, i) => (i % 2 ? bot(`b${i}`) : user(`u${i}`)));
    const turns = parseChat({ messages: [...long, user("last")] })!;
    expect(turns.length).toBeLessThanOrEqual(MAX_HISTORY);
    expect(turns[0].role).toBe("user");
    expect(turns.at(-1)).toEqual(user("last"));
  });
});

describe("spending limits", () => {
  it("allows the last question inside each limit and stops the next", () => {
    expect(withinLimits({ visitorLastHour: HOURLY_PER_VISITOR, totalLastDay: 1 })).toBe(true);
    expect(withinLimits({ visitorLastHour: HOURLY_PER_VISITOR + 1, totalLastDay: 1 })).toBe(false);
    expect(withinLimits({ visitorLastHour: 1, totalLastDay: 10 }, 10)).toBe(true);
    expect(withinLimits({ visitorLastHour: 1, totalLastDay: 11 }, 10)).toBe(false);
  });

  it("reads the daily limit, treating 0 as off and nonsense as the default", () => {
    expect(dailyTotalFrom("50")).toBe(50);
    expect(dailyTotalFrom("0")).toBe(0);
    for (const bad of [undefined, "", "lots", "-5", "1.5"]) {
      expect(dailyTotalFrom(bad)).toBe(DEFAULT_DAILY_TOTAL);
    }
  });
});
