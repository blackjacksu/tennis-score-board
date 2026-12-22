"use client";

import { courtNumber } from "@/lib/court";
import { useI18n } from "@/lib/i18n";
import type { Line, Match, Team } from "@/lib/types";

const statusStyles: Record<Match["status"], string> = {
  scheduled: "bg-slate-100 text-slate-800",
  in_progress: "bg-[var(--lime)] text-slate-900",
  completed: "bg-emerald-100 text-emerald-700",
};

export default function MatchCard({
  match,
  teamA,
  teamB,
  line,
  plannedCourt = null,
}: {
  match: Match;
  teamA: Team | undefined;
  teamB: Team | undefined;
  line: Line | undefined;
  /** Court from the timetable, shown (muted) before the match is on court. */
  plannedCourt?: number | null;
}) {
  const { t, teamName } = useI18n();

  const statusLabel = {
    scheduled: t("scheduled"),
    in_progress: t("inProgress"),
    completed: t("completed"),
  }[match.status];

  const started = match.status !== "scheduled";
  const aWon = match.status === "completed" && match.score_a > match.score_b;
  const bWon = match.status === "completed" && match.score_b > match.score_a;

  // A live match owns its court (dark bar). A not-yet-started match shows its
  // planned court muted, so the time-ordered board still reads court-by-court.
  const liveCourt = courtNumber(match.court);
  const court = liveCourt ?? (started ? null : plannedCourt);

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      {/* Top bar: which court this match is on, at a glance. */}
      <div
        className={`flex flex-wrap items-center justify-between gap-2 border-b px-3 py-1.5 ${
          match.status === "in_progress"
            ? "border-slate-800 bg-slate-800 text-white"
            : "border-slate-200 bg-slate-50 text-slate-500"
        }`}
      >
        <span className="flex items-baseline gap-1.5">
          {liveCourt == null && court != null ? (
            <span className="text-sm font-bold">{t("plannedCourt", { n: court })}</span>
          ) : court != null ? (
            <>
              <span className="text-xs font-bold uppercase tracking-wider">
                {t("court")}
              </span>
              <span className="text-lg font-black leading-none tabular-nums">
                {court}
              </span>
            </>
          ) : (
            <span className="text-[11px] font-semibold uppercase tracking-wide">
              {t("courtTbd")}
            </span>
          )}
        </span>
        <span className="flex items-center gap-2 text-xs">
          <span
            className={`font-semibold ${match.status === "in_progress" ? "text-white/90" : "text-slate-500"}`}
          >
            {line?.label ?? "—"}
          </span>
          <span
            className={`rounded-full px-2 py-0.5 font-medium ${statusStyles[match.status]}`}
          >
            {match.status === "in_progress" && (
              <span className="mr-1 inline-block h-1.5 w-1.5 rounded-full bg-emerald-800 align-middle" />
            )}
            {statusLabel}
          </span>
        </span>
      </div>

      <div className="p-3">
        <Row
          color={teamA?.color}
          team={teamName(teamA)}
          pair={match.pair_a ?? t("tbd")}
          score={started ? match.score_a : null}
          winner={aWon}
        />
        <div className="my-1.5 border-t border-slate-100" />
        <Row
          color={teamB?.color}
          team={teamName(teamB)}
          pair={match.pair_b ?? t("tbd")}
          score={started ? match.score_b : null}
          winner={bWon}
        />
      </div>
    </div>
  );
}

function Row({
  color,
  team,
  pair,
  score,
  winner,
}: {
  color: string | undefined;
  team: string;
  pair: string;
  score: number | null;
  winner: boolean;
}) {
  return (
    <div className="flex items-center gap-2">
      <span
        className="h-8 w-1 shrink-0 rounded-full"
        style={{ backgroundColor: color ?? "#94a3b8" }}
      />
      <div className="min-w-0 flex-1">
        <div
          className={`break-words text-[15px] leading-tight ${winner ? "font-bold" : "font-semibold"}`}
        >
          {pair}
        </div>
        <div className="break-words text-xs text-slate-500">{team}</div>
      </div>
      <div
        className={`min-w-10 rounded-md text-center text-[28px] tabular-nums ${
          winner ? "bg-emerald-50 font-bold text-emerald-800" : "font-semibold text-slate-600"
        }`}
      >
        {score ?? "–"}
      </div>
    </div>
  );
}
