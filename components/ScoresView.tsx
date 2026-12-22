"use client";

import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { eventTimetable, formatClock } from "@/lib/schedule";
import type { Line, Match, Team } from "@/lib/types";
import MatchCard from "./MatchCard";
import ResultsSidebar from "./ResultsSidebar";

export default function ScoresView({ teams, matches, teamById, lineById }: {
  teams: Team[];
  matches: Match[];
  teamById: Map<number, Team>;
  lineById: Map<number, Line>;
}) {
  const { t } = useI18n();
  const slots = eventTimetable(matches, lineById);
  const [selection, setSelection] = useState<number | null>(null);
  const [showTable, setShowTable] = useState(false);
  const live = slots.flatMap(s => s.matches).filter(({ match }) => match.status === "in_progress");
  const slot = slots.find(s => s.index === selection)
    ?? slots.find(s => s.matches.some(m => m.match.status === "scheduled"))
    ?? slots[slots.length - 1];

  const showLive = live.length > 0 && (selection === null || selection === -1);

  // Live may span several time blocks. Treat it as the first picker entry.
  const options = [...(live.length ? [-1] : []), ...slots.map(s => s.index)];
  const current = showLive ? -1 : slot?.index;
  const position = options.indexOf(current);

  return (
    <div className="score-layout" data-table={showTable}>
      <div className="score-switch">
        <button aria-pressed={!showTable} onClick={() => setShowTable(false)}>{t("liveScores")}</button>
        <button aria-pressed={showTable} onClick={() => setShowTable(true)}>{t("standings")}</button>
      </div>
      {slot && <section className="min-w-0">
        <div className="session-picker">
          <label className="sr-only" htmlFor="time-block">{t("session")}</label>
          {live.length > 0 && !showLive && (
            <button className="live-shortcut" onClick={() => setSelection(-1)}>{t("inProgress")} · {live.length}</button>
          )}
          <button aria-label={t("prevSlot")} disabled={position <= 0}
            onClick={() => setSelection(options[position - 1])}>‹</button>
          <select id="time-block" value={current} onChange={e => setSelection(Number(e.target.value))}>
            {live.length > 0 && <option value={-1}>{t("nowPlaying")} ({live.length})</option>}
            {slots.map(s => <option key={s.index} value={s.index}>
              {t("eventDay")} · {formatClock(s.startMinutes)} – {formatClock(s.endMinutes)}
            </option>)}
          </select>
          <button aria-label={t("nextSlot")} disabled={position >= options.length - 1}
            onClick={() => setSelection(options[position + 1])}>›</button>
        </div>
        <div className="court-grid">
          {(showLive ? live : slot.matches).map(({match, court}) => <MatchCard key={match.id} match={match}
            teamA={teamById.get(match.team_a_id)} teamB={teamById.get(match.team_b_id)}
            line={lineById.get(match.line_id)} plannedCourt={court} />)}
        </div>
      </section>}
      <aside><ResultsSidebar teams={teams} matches={matches} /></aside>
    </div>
  );
}
