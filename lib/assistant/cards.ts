import { COURT_RESOURCES, type CourtResource } from "../courtResources";
import { GUIDE_CARDS } from "../guideCards";
import type { PlayFormat } from "../matchmaking";

// A reply is one short sentence plus, on its last lines, the cards to show:
// "[guide: grip-size]", "[courts: quincy, woburn]" or "[games: g12]". The chat box draws those
// from our own data, so fees, phones and links are never retyped by the model.
// The lines stay in the history so follow-up questions know what was shown.

export const MAX_CARDS = 6;
/** One picture at a time; two only when a question has two parts. */
export const MAX_GUIDES = 2;

export type GameCard = {
  ref: string;
  date: string | null;
  time: string | null;
  town: string | null;
  format: PlayFormat;
  ntrp: number | null;
  players: number;
};

export type ReplyParts = { text: string; guides: string[]; courts: string[]; games: string[] };
type Kind = "guides" | "courts" | "games";

const MARKER = /\[(guides?|courts?|games?):([^\]\n]*)\]/gi;

export function splitReply(reply: string): ReplyParts {
  const found: Record<Kind, string[]> = { guides: [], courts: [], games: [] };
  // The chat shows plain text, so a Markdown link becomes its bare address.
  const plain = reply.replace(/\[[^\]\n]*\]\((https:\/\/[^\s)]+)\)/g, "$1").replace(/\*\*/g, "");
  const text = plain.replace(MARKER, (_all, kind: string, list: string) => {
    const key = `${kind.toLowerCase().replace(/s$/, "")}s` as Kind;
    found[key].push(...list.split(",").map((s) => s.trim()).filter(Boolean));
    return "";
  });
  const unique = (ids: string[], max = MAX_CARDS) => [...new Set(ids)].slice(0, max);
  return {
    text: text.replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim(),
    guides: unique(found.guides, MAX_GUIDES),
    courts: unique(found.courts),
    games: unique(found.games),
  };
}

/** The same reply without any card that isn't in our data. */
export function knownParts(parts: ReplyParts, games: Set<string>): ReplyParts {
  return {
    text: parts.text,
    guides: parts.guides.filter((id) => Object.hasOwn(GUIDE_CARDS, id)),
    courts: courtsById(parts.courts).map((c) => c.id),
    games: parts.games.filter((ref) => games.has(ref)),
  };
}

/** A card the visitor tapped open: just a marker for one of our guides. */
export const isTappedCard = (reply: string) =>
  Object.hasOwn(GUIDE_CARDS, reply.match(/^\[guide: ([a-z0-9-]+)\]$/)?.[1] ?? "");

export const joinReply = ({ text, guides, courts, games }: ReplyParts): string =>
  [
    text,
    guides.length && `[guide: ${guides.join(", ")}]`,
    courts.length && `[courts: ${courts.join(", ")}]`,
    games.length && `[games: ${games.join(", ")}]`,
  ]
    .filter(Boolean)
    .join("\n");

export const courtsById = (ids: string[]): CourtResource[] =>
  ids.flatMap((id) => COURT_RESOURCES.find((c) => c.id === id) ?? []);
