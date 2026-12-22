import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// The parts that protect the API key's budget: nothing below may reach the
// (stubbed) Claude call unless the request is valid and inside the limits.

const mocks = vi.hoisted(() => ({
  create: vi.fn(),
  admin: vi.fn(),
  supabase: { isSupabaseConfigured: false },
}));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase", () => mocks.supabase);
vi.mock("@/lib/supabase-admin", () => ({ getSupabaseAdmin: mocks.admin }));
vi.mock("@anthropic-ai/sdk", () => {
  class Client {
    beta = { messages: { create: mocks.create } };
    static AuthenticationError = class extends Error {};
    static RateLimitError = class extends Error {};
  }
  return { default: Client };
});

let route: typeof import("./route");

const post = (body: unknown, ip = "1.1.1.1") =>
  route.POST(
    new Request("http://localhost/api/assistant", {
      method: "POST",
      headers: { "x-forwarded-for": ip },
      body: typeof body === "string" ? body : JSON.stringify(body),
    })
  );
const question = { messages: [{ role: "user", content: "Courts in Newton?" }] };

beforeEach(async () => {
  vi.resetModules(); // a fresh in-memory ledger each time
  vi.stubEnv("ANTHROPIC_API_KEY", "test-key");
  vi.stubEnv("ASSISTANT_DAILY_LIMIT", "");
  vi.spyOn(console, "error").mockImplementation(() => {});
  mocks.supabase.isSupabaseConfigured = false;
  mocks.create.mockReset().mockResolvedValue({
    stop_reason: "end_turn",
    content: [{ type: "text", text: "Try Newton South." }],
    usage: { input_tokens: 1, output_tokens: 1 },
  });
  route = await import("./route");
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("assistant route", () => {
  it("reports and stays off without an API key", async () => {
    vi.stubEnv("ANTHROPIC_API_KEY", "");
    expect(await route.GET().json()).toEqual({ enabled: false });
    expect((await post(question)).status).toBe(503);
    expect(mocks.create).not.toHaveBeenCalled();
  });

  it("answers a valid question", async () => {
    mocks.create.mockResolvedValueOnce({
      stop_reason: "tool_use",
      content: [{ type: "tool_use", id: "a", name: "find_courts", input: { query: "Newton" } }],
      usage: { input_tokens: 1, output_tokens: 1 },
    });
    expect(await route.GET().json()).toEqual({ enabled: true });
    const response = await post(question);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ reply: "Try Newton South." });
  });

  it("turns away malformed bodies before spending anything", async () => {
    for (const body of ["not json", {}, { messages: [{ role: "system", content: "x" }] }]) {
      expect((await post(body)).status).toBe(400);
    }
    expect(mocks.create).not.toHaveBeenCalled();
  });

  it("limits one visitor without blocking others", async () => {
    for (let i = 0; i < 20; i++) expect((await post(question)).status).toBe(200);
    expect((await post(question)).status).toBe(429);
    expect((await post(question, "2.2.2.2")).status).toBe(200);
    expect(mocks.create).toHaveBeenCalledTimes(21);
  });

  it("doesn't let one visitor's refused questions use up everyone's day", async () => {
    vi.stubEnv("ASSISTANT_DAILY_LIMIT", "30");
    for (let i = 0; i < 60; i++) await post(question);
    expect(mocks.create).toHaveBeenCalledTimes(20);
    expect((await post(question, "2.2.2.2")).status).toBe(200);
  });

  it("stops everyone at the daily limit", async () => {
    vi.stubEnv("ASSISTANT_DAILY_LIMIT", "1");
    expect((await post(question, "1.1.1.1")).status).toBe(200);
    expect((await post(question, "2.2.2.2")).status).toBe(429);
    expect(mocks.create).toHaveBeenCalledTimes(1);
  });

  it("refuses to spend when usage can't be recorded", async () => {
    mocks.supabase.isSupabaseConfigured = true;
    mocks.admin.mockReturnValue({
      from: () => ({
        insert: () => ({
          select: () => ({ single: async () => ({ data: null, error: { message: "no such table" } }) }),
        }),
      }),
    });
    expect((await post(question)).status).toBe(502);
    expect(mocks.create).not.toHaveBeenCalled();
  });

  it("hides upstream errors from the visitor", async () => {
    mocks.create.mockRejectedValue(new Error("key sk-ant-secret rejected"));
    const response = await post(question);
    expect(response.status).toBe(502);
    expect(await response.text()).not.toContain("sk-ant");
  });
});
