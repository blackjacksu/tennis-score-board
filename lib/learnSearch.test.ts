import { describe, expect, it } from "vitest";
import { searchTopics } from "./learnSearch";

describe("searchTopics", () => {
  it.each([
    ["hold racket", "hold-the-racquet"],
    ["How do I hold my racquet?", "hold-the-racquet"],
    ["free", "free-lessons"],
    ["coach", "find-a-coach"],
    ["Brookline", "beginner-lessons"],
    ["wheelchair", "adaptive-tennis"],
    ["tiebreak", "who-serves-next"],
    ["握拍", "hold-the-racquet"],
    ["免費的課程", "free-lessons"],
    ["singles", "singles-basics"],
  ])("finds %s", (query, id) => {
    expect(searchTopics(query).slice(0, 3)).toContain(id);
  });

  it("returns nothing for blank, filler or unknown words", () => {
    for (const q of ["", "  ", "how do I", "zzzz", "[.*("]) expect(searchTopics(q)).toEqual([]);
  });
});
