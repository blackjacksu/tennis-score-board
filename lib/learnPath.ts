import type { Lang } from "./i18n";

/** Topic pages have an address per language, so search engines can list both. */
export const learnPath = (lang: Lang, id?: string) => `${lang === "en" ? "/en" : ""}/learn${id ? `/${id}` : ""}`;

/** The language an address is written in, if it says. */
export const pathLang = (path: string | null): Lang | null => (path?.startsWith("/en/") ? "en" : null);

/** The same topic in the other language, or null for pages with one address. */
export function samePageIn(lang: Lang, path: string | null): string | null {
  const id = path?.match(/^(?:\/en)?\/learn(?:\/([^/]+))?\/?$/);
  return id ? learnPath(lang, id[1]) : null;
}
