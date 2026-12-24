import type { MetadataRoute } from "next";
import { LEARN_TOPICS } from "@/lib/guidePages";
import { SITE } from "@/lib/learnMeta";
import { learnPath } from "@/lib/learnPath";

export default function sitemap(): MetadataRoute.Sitemap {
  const topics = [undefined, ...LEARN_TOPICS.map((t) => t.id)].flatMap((id) => {
    const languages = { en: SITE + learnPath("en", id), "zh-TW": SITE + learnPath("zh", id) };
    return [languages.en, languages["zh-TW"]].map((url) => ({ url, alternates: { languages } }));
  });
  return [{ url: SITE }, ...topics];
}
