import { describe, expect, it } from "vitest";
import { linkParts } from "./links";

const links = (s: string) => linkParts(s).flatMap((p) => (p.href ? [p.href] : []));
const joined = (s: string) => linkParts(s).map((p) => p.text).join("");

describe("linkParts", () => {
  it("links directory addresses and leaves the full stop outside", () => {
    expect(linkParts("Book at https://dalyfield.org/permits/. Good luck")).toEqual([
      { text: "Book at " },
      { text: "https://dalyfield.org/permits/", href: "https://dalyfield.org/permits/" },
      { text: ". Good luck" },
    ]);
  });

  it("links this site's tabs but not other hashes", () => {
    expect(links("See #play or #admin")).toEqual(["#play"]);
  });

  it("does not link addresses we don't know", () => {
    for (const s of [
      "https://evil.example/login",
      "https://dalyfield.org/permits/../phish",
      "https://dalyfield.org.evil.example/permits/",
      "javascript:alert(1)",
      "http://dalyfield.org/permits/",
    ]) {
      expect(links(s)).toEqual([]);
    }
  });

  it("handles Chinese text right after an address", () => {
    expect(links("請到https://www.winchesterindoortennis.com。或#play頁面")).toEqual([
      "https://www.winchesterindoortennis.com",
      "#play",
    ]);
  });

  it("never loses text", () => {
    for (const s of ["", "plain", "a https://x.example, b #play.", "(https://www.playlocal.com/)"]) {
      expect(joined(s)).toBe(s);
    }
  });
});
