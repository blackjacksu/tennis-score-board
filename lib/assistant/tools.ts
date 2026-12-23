import type Anthropic from "@anthropic-ai/sdk";
import { COURT_RESOURCES, filterCourts, type CourtKind } from "../courtResources";
import { KNOWLEDGE } from "../knowledge";
import { placeName } from "./guard";
import {
  formatWindow,
  sanitizeIntent,
  scoreMatch,
  type PlayFormat,
  type PlayRequest,
} from "../matchmaking";

// Every tool only reads, and only our own data. There is no web search, and no
// way to post, book, or message.

const MAX_COURTS = 8;
const MAX_PARTNERS = 5;
const KINDS: CourtKind[] = ["municipal", "state", "indoor", "platform"];
const FORMATS: PlayFormat[] = ["singles", "doubles", "either"];

export const ASSISTANT_TOOLS: Anthropic.Beta.BetaTool[] = [
  {
    name: "find_courts",
    description:
      "Search this site's directory of tennis courts and booking systems around Greater Boston. Returns how to reserve, who may book, notes on fees and rules, phone and link. Call it for any question about where to play or how to reserve. Omit every field to see which towns are covered. If a town returns nothing, try kind 'indoor' or 'platform' for alternatives.",
    input_schema: {
      type: "object",
      additionalProperties: false,
      properties: {
        query: {
          type: "string",
          description: "One town, park, school or booking system, e.g. 'Newton' or 'Daly Field'. Not a sentence.",
        },
        kind: {
          type: "string",
          enum: KINDS,
          description: "municipal = city or town, state = DCR, indoor = clubs open to non-members, platform = booking websites.",
        },
        open_to_anyone: {
          type: "boolean",
          description: "True to list only places a non-resident can reserve ahead.",
        },
      },
    },
  },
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
  {
    name: "read_knowledge",
    description: `Read this site's own answer on one topic. Call it only when a topic below really covers the question; if none does, the question can't be answered. Topics:\n${KNOWLEDGE.map((k) => `- ${k.id}: ${k.question}`).join("\n")}`,
    input_schema: {
      type: "object",
      additionalProperties: false,
      properties: { topic: { type: "string", enum: KNOWLEDGE.map((k) => k.id) } },
      required: ["topic"],
    },
  },
];

export type ToolDeps = { openRequests: () => Promise<PlayRequest[]> };
export type ToolOutcome = {
  content: string;
  isError: boolean;
  /** Whether our data had something to answer from. See the gate in agent.ts. */
  found: boolean;
};

const result = (found: boolean, data: unknown): ToolOutcome => ({
  content: JSON.stringify(data),
  isError: false,
  found,
});

const text = (v: unknown, max: number) =>
  typeof v === "string" && v.trim() ? v.trim().slice(0, max) : undefined;

function findCourts(input: Record<string, unknown>): ToolOutcome {
  const found = filterCourts({
    query: text(input.query, 80),
    kind: KINDS.find((k) => k === input.kind),
    openToAnyone: input.open_to_anyone === true,
  });
  return result(found.length > 0, {
    total: found.length,
    courts: found.slice(0, MAX_COURTS).map((c) => ({
      name: c.name,
      town: c.town,
      kind: c.kind,
      how_to_book: c.method,
      who_can_book: c.access === "ask" ? "not stated, ask the operator" : c.access,
      booking_system: c.platform,
      link: c.url,
      phone: c.phone,
      note: c.note.en,
      confirmed: c.confirmed,
    })),
    ...(found.length !== 1 && {
      towns_covered: [...new Set(COURT_RESOURCES.map((c) => c.town).filter(Boolean))],
    }),
  });
}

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

  // An empty board is still an answer: nobody is looking right now.
  return result(true, {
    total: fits.length,
    // No names, message text or contact handles: people posted those for other
    // players reading the board, not for a chatbot to repeat.
    requests: fits.slice(0, MAX_PARTNERS).map(({ r }) => ({
      date: r.play_date ?? "flexible",
      time: formatWindow(r.start_minute, r.end_minute) ?? "flexible",
      // Typed by strangers, so only a plain place name gets through.
      town: r.city ? placeName(r.city) ?? "not stated" : "flexible",
      format: r.format,
      ntrp: r.ntrp ?? "not stated",
      players_needed: r.players_needed,
    })),
    where_to_reply: "#play",
  });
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
    if (name === "find_courts") return findCourts(args);
    if (name === "find_partners") return await findPartners(args, deps);
    if (name === "read_knowledge") {
      const entry = KNOWLEDGE.find((k) => k.id === args.topic);
      return result(!!entry, entry ? { question: entry.question, answer: entry.answer } : { error: "No such topic." });
    }
    return { content: `Unknown tool: ${name}`, isError: true, found: false };
  } catch (err) {
    console.error(`assistant tool ${name} failed`, err);
    return { content: "This lookup is unavailable right now.", isError: true, found: false };
  }
}
