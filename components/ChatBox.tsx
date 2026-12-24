"use client";

import { useEffect, useRef, useState } from "react";
import { CourtResults, GameResults, GuideResult, Picture, toHome } from "@/components/ChatResults";
import { courtsById, splitReply, type GameCard } from "@/lib/assistant/cards";
import { linkParts } from "@/lib/assistant/links";
import { MAX_MESSAGE_CHARS, type ChatTurn } from "@/lib/assistant/limits";
import { languageOf } from "@/lib/assistant/text";
import { GUIDE_CARDS, START_TOPICS } from "@/lib/guideCards";
import { InLanguage, useI18n, type DictKey, type Lang } from "@/lib/i18n";
import { learnPath } from "@/lib/learnPath";

/** Replies carry the server's signature so it can trust them as history. */
type Turn = ChatTurn & { sig?: string; games?: GameCard[] };

export default function ChatBox() {
  const { t, lang } = useI18n();
  const [open, setOpen] = useState(false);
  const [wide, setWide] = useState(false);
  /** Null until the server says whether an API key is set. */
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<DictKey | null>(null);
  const launcher = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLElement>(null);
  const log = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    panel.current?.focus();
    fetch("/api/assistant")
      .then((r) => r.json())
      .then((d) => setEnabled(d.enabled === true))
      .catch(() => setEnabled(false));
  }, [open]);

  useEffect(() => {
    const box = log.current;
    if (!box) return;
    // Start a new answer at its question; the cards can run past the panel.
    const asked = [...box.querySelectorAll<HTMLElement>(".chat-mine")].pop();
    const answered = !busy && !error && asked;
    box.scrollTo({ top: answered ? asked.offsetTop - box.offsetTop - 12 : box.scrollHeight });
  }, [turns, busy, error]);

  function close() {
    setOpen(false);
    launcher.current?.focus();
  }

  /** A tapped topic is ours already, so show it at once without asking Claude. */
  function show(id: string, lang: Lang) {
    if (busy) return;
    setError(null);
    setTurns([
      ...turns,
      { role: "user", content: GUIDE_CARDS[id].title[lang] },
      { role: "assistant", content: `[guide: ${id}]` },
    ]);
  }

  async function ask(question: string) {
    const content = question.trim();
    if (!content || busy || !enabled) return;
    const next: Turn[] = [...turns, { role: "user", content }];
    setTurns(next);
    setDraft("");
    setError(null);
    setBusy(true);
    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // The server keeps only the latest turns; this just bounds the upload.
        body: JSON.stringify({
          messages: next.slice(-20).map(({ role, content, sig }) => ({ role, content, sig })),
        }),
      });
      const data = await response.json();
      if (response.ok) {
        setTurns([...next, { role: "assistant", content: data.reply, sig: data.sig, games: data.games }]);
        return;
      }
      throw new Error(data.error);
    } catch (err) {
      // Take the unanswered question back out so it can be edited and resent.
      setTurns(turns);
      setDraft(content);
      const code = err instanceof Error ? err.message : "";
      setError(code === "LIMIT" ? "chatLimit" : code === "BLOCKED" ? "chatBlocked" : "chatError");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="chat no-print">
      {open && (
        <section
          ref={panel}
          id="chat-panel"
          className={wide ? "chat-panel chat-wide" : "chat-panel"}
          tabIndex={-1}
          aria-label={t("chatTitle")}
          onKeyDown={(e) => e.key === "Escape" && (wide ? setWide(false) : close())}
        >
          <header>
            <h2>{t("chatTitle")}</h2>
            <button type="button" onClick={() => setWide(!wide)}>{t(wide ? "chatShrink" : "chatExpand")}</button>
            <button type="button" onClick={close}>{t("close")}</button>
          </header>

          <div
            className="chat-log"
            ref={log}
            role="log"
            aria-busy={busy}
            // A link to one of our own tabs would open behind the panel.
            onClick={(e) => (e.target as Element).closest?.('a[href^="/#"]') && setOpen(false)}
          >
            {(enabled === false || turns.length === 0) && <p>{t(enabled === false ? "chatOff" : "chatPick")}</p>}
            {enabled === false && (
              <p className="chat-starters">
                <a href="/#book">{t("bookCourt")}</a>
                <a href="/#play">{t("findGame")}</a>
              </p>
            )}
            {turns.length === 0 && !busy && (
              <div className="chat-topics">
                {START_TOPICS.map((id) => (
                  <button key={id} type="button" onClick={() => show(id, lang)}>
                    <span className="guide-pic"><Picture card={GUIDE_CARDS[id]} tile /></span>
                    <span>{GUIDE_CARDS[id].title[lang]}</span>
                  </button>
                ))}
              </div>
            )}
            {turns.length === 0 && !busy && <a className="chat-link" href={learnPath(lang)}>{t("learnAll")} →</a>}
            {turns.map((turn, i) =>
              turn.role === "user" ? (
                <p key={i} className="chat-mine">{turn.content}</p>
              ) : (
                // Cards match the language of the question, not of the page.
                <InLanguage key={i} lang={languageOf(turns[i - 1]?.content ?? "")}>
                  <Reply turn={turn} onPick={i === turns.length - 1 ? show : undefined} />
                </InLanguage>
              )
            )}
            {busy && <p className="chat-wait">{t("chatThinking")}</p>}
            {error && <p className="chat-error">{t(error)}</p>}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              ask(draft);
            }}
          >
            <input
              aria-label={t("chatPlaceholder")}
              placeholder={t("chatPlaceholder")}
              value={draft}
              maxLength={MAX_MESSAGE_CHARS}
              disabled={!enabled}
              onChange={(e) => setDraft(e.target.value)}
            />
            <button type="submit" disabled={!enabled || busy || !draft.trim()}>{t("chatSend")}</button>
          </form>
          <small>{t("chatDisclaimer")}</small>
        </section>
      )}
      <button
        ref={launcher}
        type="button"
        className="chat-launcher"
        aria-expanded={open}
        aria-controls="chat-panel"
        onClick={() => (open ? close() : setOpen(true))}
      >
        {t("chatOpen")}
      </button>
    </div>
  );
}

function Reply({ turn, onPick }: { turn: Turn; onPick?: (id: string, lang: Lang) => void }) {
  const { t, lang } = useI18n();
  const { text, guides, courts: ids } = splitReply(turn.content);
  const next = [...new Set(guides.flatMap((id) => GUIDE_CARDS[id]?.next ?? []))].filter((id) => !guides.includes(id)).slice(0, 3);
  const courts = courtsById(ids);
  const games = turn.games ?? [];
  return (
    <div className="chat-reply">
      {text && (
        <p>
          {linkParts(text).map((part, j) =>
            part.href ? (
              <a
                key={j}
                href={toHome(part.href)}
                {...(part.href.startsWith("#") ? {} : { target: "_blank", rel: "noreferrer" })}
              >
                {part.text}
              </a>
            ) : (
              part.text
            )
          )}
        </p>
      )}
      {guides.map((id) => <GuideResult key={id} id={id} />)}
      {courts.length > 0 && <CourtResults courts={courts} />}
      {games.length > 0 && <GameResults games={games} />}
      {onPick && next.length > 0 && (
        <div className="chat-next" role="group" aria-label={t("chatNext")}>
          {next.map((id) => (
            <button key={id} type="button" onClick={() => onPick(id, lang)}>{GUIDE_CARDS[id].title[lang]}</button>
          ))}
        </div>
      )}
    </div>
  );
}
