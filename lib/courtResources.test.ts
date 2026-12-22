import { describe, expect, it } from "vitest";
import { CHECKED_ON, COURT_RESOURCES, filterCourts } from "./courtResources";

const ids = (filter: Parameters<typeof filterCourts>[0]) =>
  filterCourts(filter).map((c) => c.id);

describe("court directory data", () => {
  it("gives every listing a unique id", () => {
    const all = COURT_RESOURCES.map((c) => c.id);
    expect(new Set(all).size).toBe(all.length);
  });

  it("has a real check date", () => {
    expect(new Date(`${CHECKED_ON}T00:00:00Z`).toISOString().slice(0, 10)).toBe(CHECKED_ON);
  });

  it.each(COURT_RESOURCES.map((c) => [c.id, c] as const))("%s is complete", (_id, c) => {
    expect(new URL(c.url).protocol).toBe("https:");
    expect(new URL(c.source).protocol).toBe("https:");
    expect(c.note.en.trim()).not.toBe("");
    expect(c.note.zh).toMatch(/\p{Script=Han}/u);
    if (c.phone) expect(c.phone).toMatch(/^\d{3}-\d{3}-\d{4}( x\d+)?$/);
    // Only platforms and statewide systems may leave the town out.
    if (c.kind === "municipal" || c.kind === "indoor") expect(c.town).toBeTruthy();
  });

  it("never links with referral or tracking parameters", () => {
    for (const c of COURT_RESOURCES) expect(c.url).not.toMatch(/utm_|[?&]ref=/);
  });

  it("does not present third-party guides as confirmed", () => {
    for (const c of COURT_RESOURCES.filter((r) => /down2rally/.test(r.source))) {
      expect(c.confirmed).toBe(false);
    }
  });
});

describe("filterCourts", () => {
  it("returns everything when nothing is asked for", () => {
    expect(filterCourts({})).toHaveLength(COURT_RESOURCES.length);
    expect(filterCourts({ query: "   " })).toHaveLength(COURT_RESOURCES.length);
  });

  it.each([
    ["Newton South High", "newton-south"],
    ["newton north", "newton-north"],
    ["Daly Field", "daly-field"],
    ["quincy high school", "quincy"],
  ])("finds the requested court %s", (query, id) => {
    expect(ids({ query })).toContain(id);
  });

  it("ignores case, punctuation and full-width letters", () => {
    expect(ids({ query: "SPORTSMEN'S" })).toEqual(["sportsmens"]);
    expect(ids({ query: "Ｎewton-South" })).toEqual(["newton-south"]);
  });

  it("finds towns by their Chinese name", () => {
    expect(ids({ query: "牛頓" })).toEqual(["newton-south", "newton-north", "newton-parks"]);
  });

  it("needs every word to match", () => {
    expect(ids({ query: "newton dorchester" })).toEqual([]);
  });

  it("finds courts by booking system", () => {
    expect(ids({ query: "playlocal" })).toEqual(expect.arrayContaining(["wellesley", "moakley", "playlocal"]));
  });

  it("narrows by kind", () => {
    expect(filterCourts({ kind: "indoor" }).every((c) => c.kind === "indoor")).toBe(true);
    expect(ids({ kind: "state", query: "brighton" })).toEqual(["daly-field"]);
  });

  it("leaves out resident-only and walk-up places when anyone must be able to book", () => {
    const open = ids({ openToAnyone: true });
    expect(open).toEqual(expect.arrayContaining(["waltham", "watertown", "winchester-indoor"]));
    expect(open).not.toContain("belmont");
    expect(open).not.toContain("framingham");
    expect(open).not.toContain("quincy"); // eligibility not stated
  });
});
