import { describe, expect, it } from "vitest";
import { COURT_RESOURCES } from "../courtResources";
import { courtsById, joinReply, knownParts, MAX_CARDS, splitReply } from "./cards";

describe("splitReply", () => {
  it("separates the text from the listings", () => {
    expect(splitReply("Try Quincy first.\n[guide: grip-size]\n[courts: quincy, woburn]\n[games: g1]")).toEqual({
      text: "Try Quincy first.",
      guides: ["grip-size"],
      courts: ["quincy", "woburn"],
      games: ["g1"],
    });
  });

  it("leaves a plain reply alone and drops empty or repeated ids", () => {
    expect(splitReply("Hello [there]")).toEqual({ text: "Hello [there]", guides: [], courts: [], games: [] });
    expect(splitReply("Hi\n[courts: a, , a]").courts).toEqual(["a"]);
    expect(splitReply("Hi\n[courts: ]").text).toBe("Hi");
  });

  it("caps how many are shown", () => {
    expect(splitReply(`[courts: ${COURT_RESOURCES.map((c) => c.id).join(",")}]`).courts).toHaveLength(MAX_CARDS);
  });
});

it("keeps only cards that exist in our data", () => {
  const parts = { text: "Try these.", guides: ["grip-size", "constructor"], courts: ["quincy", "made-up"], games: ["g9"] };
  expect(joinReply(knownParts(parts, new Set()))).toBe("Try these.\n[guide: grip-size]\n[courts: quincy]");
});

it("ignores ids that aren't in the directory", () => {
  const { id } = COURT_RESOURCES[0];
  expect(courtsById([id, "nope"]).map((c) => c.id)).toEqual([id]);
});

it("turns a Markdown link into its bare address", () => {
  expect(splitReply("See ([guide](https://example.com/a)).\n[courts: quincy]")).toMatchObject({
    text: "See (https://example.com/a).",
    courts: ["quincy"],
  });
});
