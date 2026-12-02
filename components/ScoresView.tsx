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
  const live = slots.flatMap(s => s.matches).filter(({ match }) => match.status === "in_progress");
  const slot = slots.find(s => s.index === selection)
    ?? slots.find(s => s.matches.some(m => m.match.status === "scheduled"))
    ?? slots[slots.length - 1];

  const showLive = live.length > 0 && (selection === null || selection === -1);

  return (
    <div className="score-layout">
      {slot && <section className="min-w-0">
        <div className="session-picker">
          <label htmlFor="time-block">{t("session")}</label>
          <select id="time-block" value={showLive ? -1 : slot.index} onChange={e => setSelection(Number(e.target.value))}>
            {live.length > 0 && <option value={-1}>{t("nowPlaying")} ({live.length})</option>}
            {slots.map(s => <option key={s.index} value={s.index}>
              {t("eventDay")} · {formatClock(s.startMinutes)} – {formatClock(s.endMinutes)}
            </option>)}
          </select>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {(showLive ? live : slot.matches).map(({match, court}) => <MatchCard key={match.id} match={match}
            teamA={teamById.get(match.team_a_id)} teamB={teamById.get(match.team_b_id)}
            line={lineById.get(match.line_id)} plannedCourt={court} />)}
        </div>
      </section>}
      <aside><ResultsSidebar teams={teams} matches={matches} /></aside>
    </div>
  );
}
