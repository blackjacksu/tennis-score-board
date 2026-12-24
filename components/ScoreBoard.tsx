"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { useI18n } from "@/lib/i18n";
import { learnPath } from "@/lib/learnPath";
import { isDemoMode } from "@/lib/supabase";
import { useTournamentData } from "@/lib/useTournamentData";
import { COURT_RESOURCES, filterCourts } from "@/lib/courtResources";
import ChatBox from "./ChatBox";
import CourtDirectory from "./CourtDirectory";
import CourtView from "./CourtView";
import GalleryView from "./GalleryView";
import PlayView from "./PlayView";
import ScoresView from "./ScoresView";
import TeamsView from "./TeamsView";
import Timetable from "./Timetable";

const destinations = {
  book: "bookCourt",
  play: "findGame",
  scores: "liveScores",
  schedule: "timetable",
  courts: "courtMap",
  roster: "roster",
  gallery: "gallery",
} as const;

/** What visitors see at the bare address. */
const HOME = "book" as const satisfies keyof typeof destinations;

const infoTotals = [
  [COURT_RESOURCES.length, "statPlaces"],
  [new Set(COURT_RESOURCES.map((c) => c.town).filter(Boolean)).size, "statTowns"],
  [filterCourts({ openToAnyone: true }).length, "statAnyone"],
] as const;

function currentView() {
  const key = window.location.hash.slice(1);
  return Object.hasOwn(destinations, key) ? key as keyof typeof destinations : HOME;
}

function subscribe(callback: () => void) {
  window.addEventListener("hashchange", callback);
  return () => window.removeEventListener("hashchange", callback);
}

export default function ScoreBoard() {
  const { lang, t } = useI18n();
  const data = useTournamentData();
  const { teams, matches, loading } = data;
  const view = useSyncExternalStore(subscribe, currentView, () => HOME);
  // Courts and partners are year-round; everything else is the tournament.
  const info = view === "book" || view === "play";
  const totals = info ? infoTotals.map(([n, key]) => [n, t(key)] as const) : [
    [teams.length, t("teamCount")],
    [matches.length, t("matchCount")],
    [matches.filter(m => m.status === "in_progress").length, t("inProgress")],
  ] as const;

  return (
    <>
      <div className="event-banner">
        <div className="event-copy">
          <p className="event-kicker">{t(info ? "siteName" : "appTitle")}{isDemoMode && view !== "book" && <small>{t("demoData")}</small>}</p>
          <h1>{t(destinations[view])}</h1>
          <dl className="event-stats">
            {totals.map(([value, label]) => (
              <div key={label}><dt>{label}</dt><dd>{loading && !info ? "–" : value}</dd></div>
            ))}
          </dl>
        </div>
        <div className="court-art" aria-hidden="true"><i /><b /></div>
      </div>
      <nav className="view-nav" aria-label={t("siteName")}>
        {Object.entries(destinations).map(([key, label]) => (
          <a key={key} href={`#${key}`} aria-current={view === key ? "page" : undefined}>{t(label)}</a>
        ))}
        <Link href={learnPath(lang)}>{t("learn")}</Link>
      </nav>
      {view === "book" ? <CourtDirectory /> : view === "play" ? <PlayView /> : view === "gallery" ? <GalleryView /> :
        loading ? <p className="empty-panel">{t("loading")}</p> :
        view === "roster" ? <TeamsView {...data} /> :
        view === "courts" ? <CourtView {...data} /> :
        !matches.length ? <p className="empty-panel">{t("noMatches")}</p> :
        view === "schedule" ? <Timetable {...data} /> : <ScoresView {...data} />}
      <ChatBox />
    </>
  );
}
