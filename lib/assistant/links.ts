import { COURT_RESOURCES } from "../courtResources";
import { KNOWLEDGE } from "../knowledge";

// Turns a reply into text and links. Only addresses from our own data and
// this site's own tabs become clickable, so a made-up or injected URL in a
// reply stays plain text.

export type ReplyPart = { text: string; href?: string };

const KNOWN = new Set([...COURT_RESOURCES.map((c) => c.url), ...KNOWLEDGE.flatMap((k) => k.links ?? [])]);
const TABS = new Set(["#book", "#play", "#scores", "#schedule", "#courts", "#roster", "#gallery"]);

export function linkParts(reply: string): ReplyPart[] {
  const parts: ReplyPart[] = [];
  const push = (text: string, href?: string) => {
    if (!text) return;
    const last = parts[parts.length - 1];
    if (!href && last && !last.href) last.text += text;
    else parts.push(href ? { text, href } : { text });
  };

  let end = 0;
  // Stops at CJK text and full-width punctuation, which can follow a URL directly.
  for (const m of reply.matchAll(/https:\/\/[\x21-\x7e]+|#[a-z]+/g)) {
    push(reply.slice(end, m.index));
    const token = m[0].replace(/[.,;:!?)\]>"']+$/, "");
    const ok = KNOWN.has(token) || TABS.has(token);
    push(token, ok ? token : undefined);
    end = m.index + token.length;
  }
  push(reply.slice(end));
  return parts;
}
