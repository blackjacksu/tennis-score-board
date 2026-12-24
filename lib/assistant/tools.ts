import type Anthropic from "@anthropic-ai/sdk";
import type { GameCard } from "./cards";
import { placeName } from "./guard";
import {
  formatWindow,
  sanitizeIntent,
  scoreMatch,
  type PlayFormat,
  type PlayRequest,
} from "../matchmaking";

// The one lookup: open Find a Game posts, which change by the minute. Courts and
// guides don't, so they are in the system prompt (prompt.ts), which saves a
// round trip to Claude on nearly every question. It only reads.

const MAX_PARTNERS = 5;
const FORMATS: PlayFormat[] = ["singles", "doubles", "either"];

export const ASSISTANT_TOOLS: Anthropic.Beta.BetaTool[] = [
  {
    name: "find_partners",
    description:
      "Search open requests on the Find a Game board for players who fit. Returns day, time, town, format and level, never names or contact details. Leave out anything the person hasn't told you; a missing field matches everyone.",
    input_schema: {
      type: "object",
      additionalProperties: false,
      properties: {
        city: { type: "string", description: "Town name alone, e.g. 'Boston'." },
        date: { type: "string", description: "YYYY-MM-DD." },
        start_minute: { type: "integer", description: "Minutes from midnight. 18:00 is 1080." },
        end_minute: { type: "integer", description: "Minutes from midnight." },
        format: { type: "string", enum: FORMATS },
        ntrp: { type: "number", description: "The person's own NTRP rating, 1.0 to 7.0." },
      },
    },
  },
];

export type ToolDeps = { openRequests: () => Promise<PlayRequest[]> };
export type ToolOutcome = {
  content: string;
  isError: boolean;
  /** What the chat box may draw for this lookup. */
  games?: GameCard[];
};

const text = (v: unknown, max: number) =>
  typeof v === "string" && v.trim() ? v.trim().slice(0, max) : undefined;

async function findPartners(
  input: Record<string, unknown>,
  deps: ToolDeps
): Promise<ToolOutcome> {
  const date = text(input.date, 10);
  const wanted = sanitizeIntent({
    city: text(input.city, 60) ?? null,
    play_date: date && /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : null,
    start_minute: input.start_minute as number,
    end_minute: input.end_minute as number,
    format: FORMATS.find((f) => f === input.format) ?? "either",
    ntrp: input.ntrp as number,
  });

  const fits = (await deps.openRequests())
    .filter((r) => r.status === "open")
    .map((r) => ({ r, fit: scoreMatch(wanted, r) }))
    .filter((m) => m.fit !== null)
    .sort((a, b) => b.fit!.score - a.fit!.score);

  // No names, message text or contact handles: people posted those for other
  // players reading the board, not for a chatbot to repeat. The town is typed by
  // strangers, so only a plain place name gets through.
  const games: GameCard[] = fits.slice(0, MAX_PARTNERS).map(({ r }) => ({
    ref: `g${r.id}`,
    date: r.play_date,
    time: formatWindow(r.start_minute, r.end_minute),
    town: placeName(r.city),
    format: r.format,
    ntrp: r.ntrp,
    players: r.players_needed,
  }));

  const content = JSON.stringify({
    total: fits.length,
    requests: games.map((g) => ({
      ref: g.ref,
      date: g.date ?? "flexible",
      time: g.time ?? "flexible",
      town: g.town ?? "not stated",
      format: g.format,
      ntrp: g.ntrp ?? "not stated",
      players_needed: g.players,
    })),
    where_to_reply: "#play",
  });
  return { content, isError: false, games };
}

export async function runTool(
  name: string,
  input: unknown,
  deps: ToolDeps
): Promise<ToolOutcome> {
  const args =
    input && typeof input === "object" && !Array.isArray(input)
      ? (input as Record<string, unknown>)
      : {};
  try {
    if (name === "find_partners") return await findPartners(args, deps);
    return { content: `Unknown tool: ${name}`, isError: true };
  } catch (err) {
    console.error(`assistant tool ${name} failed`, err);
    return { content: "This lookup is unavailable right now.", isError: true };
  }
}
