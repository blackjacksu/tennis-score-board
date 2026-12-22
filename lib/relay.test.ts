import { afterEach, describe, expect, it, vi } from "vitest";
import type { PlayRequest } from "./matchmaking";
import { buildIntro, contactLink, copyIntro, shareIntro } from "./relay";

const person = (author_name: string, over: Partial<PlayRequest> = {}) =>
  ({
    author_name,
    play_date: null,
    start_minute: null,
    end_minute: null,
    city: null,
    format: "either",
    ...over,
  }) as PlayRequest;

afterEach(() => vi.unstubAllGlobals());

describe("buildIntro", () => {
  it("names both players and the details of the game", () => {
    const text = buildIntro(
      person("Ann"),
      person("Bo", { city: "Quincy", format: "doubles", start_minute: 1080, end_minute: 1200 }),
      "https://example.com"
    );
    expect(text).toContain("Hi Bo — I'm Ann");
    expect(text).toContain("6:00 PM – 8:00 PM, Quincy, doubles");
    expect(text.endsWith("https://example.com")).toBe(true);
  });

  it("skips the details sentence when everything is flexible", () => {
    expect(buildIntro(person("Ann"), person("Bo"))).not.toContain("You're looking for");
  });
});

describe("contactLink", () => {
  it("returns nothing without a usable contact", () => {
    expect(contactLink("none", "ann", "hi")).toBeNull();
    expect(contactLink("instagram", null, "hi")).toBeNull();
    expect(contactLink("sms", "   ", "hi")).toBeNull();
    expect(contactLink("whatsapp", "no digits", "hi")).toBeNull();
  });

  it.each([
    ["instagram", "@ann", "https://ig.me/m/ann"],
    ["instagram", "https://www.instagram.com/ann/?hl=en", "https://ig.me/m/ann"],
    ["messenger", "https://m.me/ann.lee", "https://m.me/ann.lee"],
  ] as const)("opens %s for %s", (channel, handle, href) => {
    expect(contactLink(channel, handle, "hi")).toEqual({ channel, href, prefilled: false });
  });

  it("strips phone formatting and escapes the message", () => {
    expect(contactLink("whatsapp", "+1 (617) 555-0100", "a & b?")).toMatchObject({
      href: "https://wa.me/16175550100?text=a%20%26%20b%3F",
      prefilled: true,
    });
    expect(contactLink("sms", "617-555-0100", "hi")!.href).toBe("sms:6175550100?body=hi");
  });

  it("can't be steered to another site by a crafted handle", () => {
    const { href } = contactLink("instagram", "x/../../evil?u=1", "hi")!;
    expect(new URL(href).host).toBe("ig.me");
    expect(href).not.toContain("?");
  });
});

describe("sharing", () => {
  it("reports whether the message went out", async () => {
    vi.stubGlobal("navigator", { share: async () => {}, clipboard: { writeText: async () => {} } });
    expect([await shareIntro("hi"), await copyIntro("hi")]).toEqual([true, true]);
  });

  it("returns false when sharing is missing, dismissed or blocked", async () => {
    vi.stubGlobal("navigator", {});
    expect([await shareIntro("hi"), await copyIntro("hi")]).toEqual([false, false]);
    vi.stubGlobal("navigator", { share: async () => { throw new Error("dismissed"); } });
    expect(await shareIntro("hi")).toBe(false);
  });
});
