import { expect, it } from "vitest";
import { bostonDay, current } from "./current";
import { GUIDE_CARDS } from "./guideCards";
import { GUIDE_PAGES } from "./guidePages";

it("keeps a class through its last day, then drops it", () => {
  const items = [{ id: 1, until: "2027-02-27" }, { id: 2 }];
  expect(current(items, "2027-02-27")).toHaveLength(2);
  expect(current(items, "2027-02-28")).toEqual([{ id: 2 }]);
  expect(current(items, "")).toHaveLength(2);
});

it("uses the Boston day, not UTC", () => {
  expect(bostonDay(new Date("2027-01-01T03:00:00Z"))).toBe("2026-12-31");
});

it("writes every last day as YYYY-MM-DD and never empties a card", () => {
  const places = Object.values(GUIDE_CARDS).flatMap((c) => c.places ?? []);
  const lines = Object.values(GUIDE_PAGES).flat().flatMap((s) => s.lines);
  for (const { until } of [...places, ...lines]) if (until) expect(until).toMatch(/^20\d\d-[01]\d-[0-3]\d$/);
  for (const c of Object.values(GUIDE_CARDS)) if (c.places) expect(current(c.places, "2099-01-01").length || c.points.length).toBeGreaterThan(0);
});
