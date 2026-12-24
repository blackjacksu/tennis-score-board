import type { Metadata } from "next";
import { GUIDE_CARDS } from "./guideCards";
import type { Lang } from "./i18n";
import { KNOWLEDGE } from "./knowledge";
import { learnPath } from "./learnPath";

export const SITE = "https://anyone-can-be-roger.com";

const INDEX = {
  en: { title: "Learn Tennis in Boston", description: "Picture guides for new tennis players around Boston: free lessons, classes, coaches, gear, strokes and rules." },
  zh: { title: "學網球", description: "給波士頓網球新手的圖解：免費課程、教練、裝備、擊球與規則。" },
};

const short = (s: string) => (s.length <= 160 ? s : `${s.slice(0, 157).replace(/\s+\S*$/, "")}…`);

/** Title, description and language links for a topic page, or the topic list. */
export function learnMetadata(lang: Lang, id?: string): Metadata {
  const card = id ? GUIDE_CARDS[id] : null;
  const question = lang === "en" ? KNOWLEDGE.find((k) => k.id === id)?.question : undefined;
  const title = card ? card.title[lang] : INDEX[lang].title;
  const description = card ? short([question, ...card.points.map((p) => p[lang]), lang === "zh" && "大波士頓地區網球新手圖解。"].filter(Boolean).join(" ")) : INDEX[lang].description;
  return {
    title: `${title} | TAA Tennis`,
    description,
    alternates: { canonical: learnPath(lang, id), languages: { en: learnPath("en", id), "zh-TW": learnPath("zh", id) } },
    openGraph: { title, description, url: learnPath(lang, id), siteName: "TAA Tennis", locale: lang === "en" ? "en_US" : "zh_TW", type: "website", images: "/opengraph-image" },
  };
}
