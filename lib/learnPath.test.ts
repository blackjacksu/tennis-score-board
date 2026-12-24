import { expect, it } from "vitest";
import sitemap from "../app/sitemap";
import { LEARN_TOPICS } from "./guidePages";
import { learnMetadata } from "./learnMeta";
import { learnPath, pathLang, samePageIn } from "./learnPath";

it("gives each language its own address", () => {
  expect(learnPath("en", "serve")).toBe("/en/learn/serve");
  expect(learnPath("zh")).toBe("/learn");
  expect(pathLang("/en/learn/serve")).toBe("en");
  expect(pathLang("/learn/serve")).toBeNull();
});

it("finds the same page in the other language", () => {
  expect(samePageIn("zh", "/en/learn/serve")).toBe("/learn/serve");
  expect(samePageIn("en", "/learn")).toBe("/en/learn");
  expect(samePageIn("en", "/")).toBeNull();
  expect(samePageIn("en", "/play")).toBeNull();
});

it("lists every topic once per language in the sitemap", () => {
  const urls = sitemap().map((e) => e.url);
  expect(new Set(urls).size).toBe(urls.length);
  for (const { id } of LEARN_TOPICS) for (const lang of ["zh", "en"] as const) expect(urls.some((u) => u.endsWith(learnPath(lang, id)) && u.includes("/en/") === (lang === "en"))).toBe(true);
});

it("writes a description search results can show", () => {
  for (const { id } of LEARN_TOPICS) for (const lang of ["zh", "en"] as const) {
    const { description, alternates } = learnMetadata(lang, id);
    expect(description!.length, id).toBeGreaterThan(10);
    expect(description!.length, id).toBeLessThanOrEqual(160);
    expect(alternates?.canonical).toBe(learnPath(lang, id));
  }
});
