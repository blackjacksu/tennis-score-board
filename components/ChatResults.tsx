"use client";

import { useRef, useState } from "react";
import GuideArt from "@/components/GuideArt";
import type { GameCard } from "@/lib/assistant/cards";
import { ACCESS, METHOD, telHref } from "@/lib/courtLabels";
import type { CourtResource } from "@/lib/courtResources";
import { current, useToday } from "@/lib/current";
import { GUIDE_CARDS, type GuideCard, type Video } from "@/lib/guideCards";
import { GUIDE_PAGES } from "@/lib/guidePages";
import { type Lang, useI18n } from "@/lib/i18n";
import { learnPath } from "@/lib/learnPath";
import { sessionOf } from "@/lib/sessions";

// What the chat box draws under a reply. Everything here comes from our own
// data, never from the model's text. Keep each card to a picture, a few short
// points and one main button.

const FIRST = 3;

/** The first few, with a button for the rest. */
function useShortList<T>(all: T[]) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const rest = all.length - FIRST;
  return {
    shown: open ? all : all.slice(0, FIRST),
    more: !open && rest > 0 && (
      <button type="button" className="chat-link" onClick={() => setOpen(true)}>{t("chatMore", { n: rest })}</button>
    ),
  };
}

const outside = (url: string) => (url.startsWith("#") ? {} : { target: "_blank", rel: "noreferrer" });
/** Our tabs live on the home page; the chat also opens on topic pages. */
export const toHome = (url: string) => (url.startsWith("#") ? `/${url}` : url);
const mapUrl = (place: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${place} MA`)}`;

export const youtube = (v: Video, lang: Lang) => `https://www.youtube.com/watch?v=${(lang === "zh" && v.zh) || v.en}`;

export function Picture({ card, tile }: { card: GuideCard; tile?: boolean }) {
  const { lang } = useI18n();
  const art = card.art ?? (tile ? card.tile : undefined);
  if (art) return <GuideArt name={art} lang={lang} />;
  return card.still ? <img src={`/sessions/${card.still}.webp`} alt="" loading="lazy" /> : null;
}

export function StrokeDemo({ src, title, alignRight }: { src: string; title: string; alignRight: boolean }) {
  const { lang } = useI18n();
  const video = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const label = lang === "en" ? `${title} · 3D contact point demo` : `${title}擊球點 3D 示範`;
  return (
    <div className="stroke-demo" data-align={alignRight ? "right" : "left"}>
      <video
        ref={video}
        aria-label={label}
        src={`${src}.mp4`}
        poster={`${src}.jpg`}
        preload="none"
        muted
        playsInline
        controls={started}
        onEnded={(event) => {
          setStarted(false);
          event.currentTarget.load();
        }}
      />
      {!started && (
        <button
          type="button"
          aria-label={lang === "en" ? `Play ${label} (10 seconds)` : `播放${label}（10 秒）`}
          onClick={() => {
            setStarted(true);
            void video.current?.play().catch(() => setStarted(false));
          }}
        >
          <span>▶ {lang === "en" ? "3D demo · 10s" : "3D 示範 · 10 秒"}</span>
        </button>
      )}
    </div>
  );
}

/** `full` is the card on its own page, where it carries the page heading. */
export function GuideResult({ id, full }: { id: string; full?: boolean }) {
  const { t, lang } = useI18n();
  const card = GUIDE_CARDS[id];
  const places = useShortList(current(card?.places ?? [], useToday()));
  if (!card) return null;
  const lesson = sessionOf(id);
  const Points = card.steps ? "ol" : "ul";
  return (
    <article className="guide">
      {(card.art || card.still || (full && card.tile)) && <div className="guide-pic"><Picture card={card} tile={full} /></div>}
      <div className="guide-body">
        {full ? <h1>{card.title[lang]}</h1> : <h3>{card.title[lang]}</h3>}
        {places.shown.length > 0 && (
          <ul className="spots">
            {places.shown.map((p) => (
              <li key={p.name}>
                <strong>{p.name}</strong>
                <span>{[p.town, p.when?.[lang]].filter(Boolean).join(" · ")}</span>
                {p.price && <b>{p.price[lang]}</b>}
                <span className="spot-go">
                  {p.url && <a className="court-go" href={p.url} {...outside(p.url)}>{t("chatVisit")}<span className="sr-only"> {p.name}</span></a>}
                  {p.phone && <a href={telHref(p.phone)}>{p.phone}</a>}
                  {!p.url && <a href={mapUrl(`${p.name} ${p.town}`)} {...outside("https")}>{t("chatMap")}<span className="sr-only"> {p.name}</span></a>}
                </span>
              </li>
            ))}
          </ul>
        )}
        {places.more}
        <Points className="guide-points">
          {card.points.map((p) => <li key={p.en}>{p[lang]}</li>)}
        </Points>
        <span className="spot-go">
          {lesson && <a className="court-go" href={learnPath(lang, id)} target="_blank">{t(lesson.scene ? "open3d" : "openSession")}</a>}
          {card.link && <a className="court-go" href={toHome(card.link.url)} {...outside(card.link.url)}>{card.link.label[lang]}</a>}
          {!full && GUIDE_PAGES[id] && <a href={learnPath(lang, id)} target="_blank">{t("learnMore")}</a>}
          {card.video && <a className="video-link" href={youtube(card.video, lang)} target="_blank" rel="noreferrer">{t("chatWatch")} ↗</a>}
        </span>
      </div>
    </article>
  );
}

export function CourtResults({ courts }: { courts: CourtResource[] }) {
  const { t, lang } = useI18n();
  const { shown, more } = useShortList(courts);
  return (
    <>
      <ul className="spots spots-grid">
        {shown.map((c) => (
          <li key={c.id}>
            <strong>{c.name}</strong>
            <span>{[c.town, t(ACCESS[c.access])].filter(Boolean).join(" · ")}</span>
            {c.fee && <b>{c.fee[lang]}</b>}
            <span className="spot-go">
              <a className="court-go" href={c.url} target="_blank" rel="noreferrer">
                {t(METHOD[c.method].action)}<span className="sr-only"> {c.name}</span>
              </a>
              {c.phone && <a href={telHref(c.phone)}>{t("chatCall")}<span className="sr-only"> {c.name}</span></a>}
              {c.town && <a href={mapUrl(`${c.name} ${c.town}`)} target="_blank" rel="noreferrer">{t("chatMap")}<span className="sr-only"> {c.name}</span></a>}
            </span>
            <details>
              <summary>{t("chatDetails")}</summary>
              {!c.confirmed && <em>{t("unconfirmed")}. </em>}
              {c.note[lang]}
              {c.phone && ` ${c.phone}`}
            </details>
          </li>
        ))}
      </ul>
      {more}
    </>
  );
}

export function GameResults({ games }: { games: GameCard[] }) {
  const { t, lang } = useI18n();
  const { shown, more } = useShortList(games);
  const day = (iso: string) =>
    new Date(`${iso}T12:00:00Z`).toLocaleDateString(lang === "zh" ? "zh-TW" : "en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    });
  return (
    <>
      <ul className="spots spots-grid">
        {shown.map((g) => (
          <li key={g.ref}>
            <strong>{g.date ? day(g.date) : t("anyDay")}</strong>
            <span>{[g.time ?? t("anyTime"), g.town ?? t("anywhere")].join(" · ")}</span>
            <span>
              {[
                t(g.format === "singles" ? "fmtSingles" : g.format === "doubles" ? "fmtDoubles" : "fmtEither"),
                t("needsPlayers", { n: g.players }),
                g.ntrp == null ? t("levelOpen") : `NTRP ${g.ntrp.toFixed(1)}`,
              ].join(" · ")}
            </span>
          </li>
        ))}
      </ul>
      {more}
      <a className="court-go chat-play" href="/#play">{t("findGame")}</a>
    </>
  );
}
