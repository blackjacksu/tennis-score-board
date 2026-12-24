import { GUIDE_CARDS } from "./guideCards";
import { LEARN_GROUPS } from "./guidePages";
import { KNOWLEDGE } from "./knowledge";

// Search on the Learn page. It runs in the browser on our own topics, so it is
// instant and costs nothing, unlike a question to the assistant.

const SKIP = new Set("a an and are at can do does for from get how i in is it me my of on or should the to what when where which who why with you your".split(" "));

const tidy = (s: string) => s.toLowerCase().replace(/rackets?|racquets?/g, "racquet").replace(/['’]/g, "");

/** English words, and pairs of characters for Chinese, which has no spaces. */
function terms(query: string): string[] {
  const q = tidy(query);
  const words = (q.match(/[a-z0-9]+(?:\.[0-9]+)?/g) ?? []).filter((w) => !SKIP.has(w)).map((w) => (w.length > 3 ? w.replace(/(ing|s)$/, "") : w));
  const pairs = (q.match(/[\u4e00-\u9fff]+/g) ?? []).flatMap((run) =>
    run.length < 3 ? [run] : Array.from({ length: run.length - 1 }, (_, i) => run.slice(i, i + 2))
  );
  return [...new Set([...words, ...pairs])];
}

const TOPICS = LEARN_GROUPS.flatMap((g) => g.ids).map((id) => {
  const { title, points, places } = GUIDE_CARDS[id];
  const guide = KNOWLEDGE.find((k) => k.id === id);
  return {
    id,
    title: tidy(`${title.en} ${title.zh}`),
    rest: tidy([guide?.question, ...(points ?? []).flatMap((p) => [p.en, p.zh]), ...(places ?? []).flatMap((p) => [p.name, p.town])].join(" ")),
  };
});

/** Topic ids that match the most words, with matches in the title first. */
export function searchTopics(query: string): string[] {
  const wanted = terms(query);
  const scored = TOPICS.map(({ id, title, rest }) => {
    const inTitle = wanted.filter((w) => title.includes(w)).length;
    return { id, inTitle, hits: wanted.filter((w) => title.includes(w) || rest.includes(w)).length };
  });
  const best = Math.max(0, ...scored.map((s) => s.hits));
  if (!best) return [];
  return scored.filter((s) => s.hits === best).sort((a, b) => b.inTitle - a.inTitle).map((s) => s.id);
}
