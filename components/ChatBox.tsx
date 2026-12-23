"use client";

import { useEffect, useRef, useState } from "react";
import { linkParts } from "@/lib/assistant/links";
import { MAX_MESSAGE_CHARS, type ChatTurn } from "@/lib/assistant/limits";
import { useI18n, type DictKey } from "@/lib/i18n";

/** Replies carry the server's signature so it can trust them as history. */
type Turn = ChatTurn & { sig?: string };

const STARTERS: DictKey[] = ["chatAsk1", "chatAsk2", "chatAsk3"];

export default function ChatBox() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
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
    log.current?.scrollTo({ top: log.current.scrollHeight });
  }, [turns, busy, error]);

  function close() {
    setOpen(false);
    launcher.current?.focus();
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
        body: JSON.stringify({ messages: next.slice(-20) }),
      });
      const data = await response.json();
      if (response.ok) {
        setTurns([...next, { role: "assistant", content: data.reply, sig: data.sig }]);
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
          className="chat-panel"
          tabIndex={-1}
          aria-label={t("chatTitle")}
          onKeyDown={(e) => e.key === "Escape" && close()}
        >
          <header>
            <h2>{t("chatTitle")}</h2>
            <button type="button" onClick={close}>{t("close")}</button>
          </header>

          <div className="chat-log" ref={log} role="log" aria-busy={busy}>
            <p>{t(enabled === false ? "chatOff" : "chatIntro")}</p>
            {enabled === false && (
              <p className="chat-starters">
                <a href="#book">{t("bookCourt")}</a>
                <a href="#play">{t("findGame")}</a>
              </p>
            )}
            {enabled && turns.length === 0 && !busy && (
              <div className="chat-starters">
                {STARTERS.map((key) => (
                  <button key={key} type="button" onClick={() => ask(t(key))}>{t(key)}</button>
                ))}
              </div>
            )}
            {turns.map((turn, i) => (
              <p key={i} className={turn.role === "user" ? "chat-mine" : undefined}>
                {turn.role === "user"
                  ? turn.content
                  : linkParts(turn.content).map((part, j) =>
                      part.href ? (
                        <a
                          key={j}
                          href={part.href}
                          {...(part.href.startsWith("#") ? {} : { target: "_blank", rel: "noreferrer" })}
                        >
                          {part.text}
                        </a>
                      ) : (
                        part.text
                      )
                    )}
              </p>
            ))}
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
