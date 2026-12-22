import { describe, expect, it } from "vitest";
import {
  acceptsLevel,
  consistentLimits,
  validOverrides,
  writtenPreferences,
  zipFit,
} from "./partnerPreferences";

const NEWTON: [number, number] = [42.33, -71.21];
const QUINCY: [number, number] = [42.25, -71.0]; // roughly 12 miles away

describe("writtenPreferences", () => {
  it("reads a ZIP and radius, in digits or words", () => {
    expect(writtenPreferences("near 02459 within 5 miles", 3.5)).toMatchObject({ zip: "02459", radius_miles: 5 });
    expect(writtenPreferences("up to ten miles", null).radius_miles).toBe(10);
    expect(writtenPreferences("最多 8 英里", null).radius_miles).toBe(8);
  });

  it("doesn't mistake longer numbers for a ZIP", () => {
    expect(writtenPreferences("call 6175550100", null).zip).toBeNull();
  });

  it("reads a requested partner level, not the writer's own", () => {
    expect(writtenPreferences("I'm 3.5 looking for a 4.0 player", 3.5)).toMatchObject({ partner_min: 4, partner_max: 4 });
    expect(writtenPreferences("I'm 3.5", 3.5)).toMatchObject({ partner_min: null, partner_max: null });
    expect(writtenPreferences("same level only", 3.5)).toMatchObject({ partner_min: 3.5, partner_max: 3.5 });
  });
});

describe("acceptsLevel", () => {
  it("includes both ends of the range", () => {
    const range = { partner_min: 3, partner_max: 4 };
    expect([2.5, 3, 4, 4.5].map((n) => acceptsLevel(range, n))).toEqual([false, true, true, false]);
  });

  it("only accepts an unknown level when there is no limit", () => {
    expect(acceptsLevel({}, null)).toBe(true);
    expect(acceptsLevel({ partner_min: 3 }, null)).toBe(false);
  });
});

describe("zipFit", () => {
  const at = (zip: string, center: [number, number], radius_miles?: number) => ({ zip, center, radius_miles });

  it("compares distance against the stricter radius", () => {
    expect(zipFit(at("02459", NEWTON, 20), at("02169", QUINCY))).toBe("nearbyZip");
    expect(zipFit(at("02459", NEWTON, 20), at("02169", QUINCY, 5))).toBe("outside");
  });

  it("handles the same, missing and unlocatable ZIPs", () => {
    expect(zipFit({ zip: "02459" }, { zip: "02459" })).toBe("sameZip");
    expect(zipFit({}, {})).toBe("unknown");
    expect(zipFit({ zip: "02459" }, {})).toBe("outside");
    expect(zipFit({ zip: "02459", radius_miles: 50 }, { zip: "00000" })).toBe("outside");
    expect(zipFit({ radius_miles: 5 }, {})).toBe("outside");
  });
});

describe("limit validation", () => {
  it("accepts sensible limits and none at all", () => {
    expect(validOverrides({})).toBe(true);
    expect(validOverrides({ zip: "02459", radius_miles: 0, partner_min: 1, partner_max: 7 })).toBe(true);
  });

  it.each([
    { zip: "2459" },
    { zip: "02459-1234" },
    { radius_miles: -1 },
    { radius_miles: NaN },
    { partner_min: 0.5 },
    { partner_max: 7.5 },
    { partner_min: 5, partner_max: 3 },
  ])("rejects %j", (limits) => {
    expect(validOverrides(limits)).toBe(false);
  });

  it("needs a ZIP before a radius means anything", () => {
    expect(consistentLimits({ radius_miles: 5 })).toBe(false);
    expect(consistentLimits({ radius_miles: 5, zip: "02459" })).toBe(true);
    expect(consistentLimits({ partner_min: 4, partner_max: 3 })).toBe(false);
  });
});
