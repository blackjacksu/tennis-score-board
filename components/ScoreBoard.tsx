"use client";

import { useSyncExternalStore } from "react";
import { useI18n } from "@/lib/i18n";
import { isDemoMode } from "@/lib/supabase";
import { useTournamentData } from "@/lib/useTournamentData";
import CourtView from "./CourtView";
import GalleryView from "./GalleryView";
import PlayView from "./PlayView";
import ScoresView from "./ScoresView";
import TeamsView from "./TeamsView";
import Timetable from "./Timetable";

const destinations = {
  scores: "liveScores",
  schedule: "timetable",
  courts: "courtMap",
  roster: "roster",
  play: "findGame",
  gallery: "gallery",
} as const;

function currentView() {
  const key = window.location.hash.slice(1);
  return Object.hasOwn(destinations, key) ? key as keyof typeof destinations : "scores";
}

function subscribe(callback: () => void) {
  window.addEventListener("hashchange", callback);
  return () => window.removeEventListener("hashchange", callback);
}

export default function ScoreBoard() {
  const { t } = useI18n();
  const data = useTournamentData();
  const { teams, matches, loading } = data;
  const view = useSyncExternalStore(subscribe, currentView, () => "scores" as const);
  const totals = [
    [teams.length, t("roster")],
    [matches.length, t("matchCount")],
    [matches.filter(m => m.status === "in_progress").length, t("inProgress")],
  ] as const;

  return (
    <>
      <div className="event-banner">
        <div className="event-copy">
          <p className="event-kicker">{t("appTitle")}</p>
          <h1>{t("matchCentre")}</h1>
          <dl className="event-stats">
            {totals.map(([value, label]) => (
              <div key={label}><dt>{label}</dt><dd>{loading ? "–" : value}</dd></div>
            ))}
          </dl>
        </div>
        <div className="court-art" aria-hidden="true"><i /><b /></div>
      </div>
      <nav className="view-nav" aria-label={t("matchCentre")}>
        {Object.entries(destinations).map(([key, label]) => (
          <a key={key} href={`#${key}`} aria-current={view === key ? "page" : undefined}>{t(label)}</a>
        ))}
      </nav>
      <div className="section-title">
        <h2>{t(destinations[view])}</h2>
        {isDemoMode && <small>{t("demoData")}</small>}
      </div>
      {view === "play" ? <PlayView /> : view === "gallery" ? <GalleryView /> :
        loading ? <p className="empty-panel">{t("loading")}</p> :
        view === "roster" ? <TeamsView {...data} /> :
        view === "courts" ? <CourtView {...data} /> :
        !matches.length ? <p className="empty-panel">{t("noMatches")}</p> :
        view === "schedule" ? <Timetable {...data} /> : <ScoresView {...data} />}
    </>
  );
}
