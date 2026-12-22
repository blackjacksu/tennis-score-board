"use client";

import { useMemo, useState } from "react";
import {
  CHECKED_ON,
  filterCourts,
  type BookingAccess,
  type BookingMethod,
  type CourtKind,
} from "@/lib/courtResources";
import { useI18n, type DictKey } from "@/lib/i18n";

const KINDS: [CourtKind | "all", DictKey][] = [
  ["all", "kindAll"],
  ["municipal", "kindMunicipal"],
  ["state", "kindState"],
  ["indoor", "kindIndoor"],
  ["platform", "kindPlatform"],
];

const METHOD: Record<BookingMethod, { label: DictKey; action: DictKey }> = {
  online: { label: "methodOnline", action: "openBooking" },
  request: { label: "methodRequest", action: "openRequest" },
  walkup: { label: "methodWalkup", action: "openDetails" },
};

const ACCESS: Record<BookingAccess, DictKey> = {
  anyone: "accessAnyone",
  residents: "accessResidents",
  ask: "accessAsk",
};

export default function CourtDirectory() {
  const { t, lang } = useI18n();
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<CourtKind | "all">("all");
  const [openToAnyone, setOpenToAnyone] = useState(false);

  const courts = useMemo(
    () => filterCourts({ query, kind: kind === "all" ? undefined : kind, openToAnyone }),
    [query, kind, openToAnyone]
  );

  const checked = new Date(`${CHECKED_ON}T12:00:00Z`).toLocaleDateString(
    lang === "zh" ? "zh-TW" : "en-US",
    { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }
  );

  return (
    <div>
      <div className="court-filters">
        <label className="court-search">
          {t("courtSearch")}
          <input
            type="search"
            className="limit-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("courtSearchHint")}
          />
        </label>
        <div className="team-nav" role="group" aria-label={t("bookCourt")}>
          {KINDS.map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={kind === value}
              onClick={() => setKind(value)}
            >
              {t(label)}
            </button>
          ))}
        </div>
        <label className="court-check">
          <input
            type="checkbox"
            checked={openToAnyone}
            onChange={(e) => setOpenToAnyone(e.target.checked)}
          />
          {t("openToAnyone")}
        </label>
      </div>

      <p className="court-note">{t("seasonNote", { date: checked })}</p>
      <p className="court-count" role="status">{t("courtCount", { n: courts.length })}</p>

      {courts.length === 0 ? (
        <div className="empty-panel">
          <p>{t("noCourts")}</p>
          <button
            type="button"
            className="desk-link mt-4"
            onClick={() => {
              setQuery("");
              setKind("all");
              setOpenToAnyone(false);
            }}
          >
            {t("clearFilters")}
          </button>
        </div>
      ) : (
        <ul className="court-list">
          {courts.map((c) => (
            <li key={c.id}>
              <div className="court-place">
                <h3>{c.name}</h3>
                <p>{[c.town, c.platform !== c.name && c.platform].filter(Boolean).join(" · ")}</p>
              </div>
              <div className="court-facts">
                <p className="court-terms">
                  <strong>{t(METHOD[c.method].label)}</strong>
                  <span>{t(ACCESS[c.access])}</span>
                  {!c.confirmed && (
                    <span className="court-unconfirmed" title={t("unconfirmedHint")}>
                      {t("unconfirmed")}
                    </span>
                  )}
                </p>
                <p>{c.note[lang]}</p>
                {!c.confirmed && <p className="sr-only">{t("unconfirmedHint")}</p>}
              </div>
              <div className="court-actions">
                <a className="court-go" href={c.url} target="_blank" rel="noreferrer">
                  {t(METHOD[c.method].action)}
                  <span className="sr-only"> {c.name}</span>
                </a>
                {c.phone && (
                  <a href={`tel:${c.phone.replace(/\s*x/, ",").replace(/[^\d,]/g, "")}`}>{c.phone}</a>
                )}
                <a href={c.source} target="_blank" rel="noreferrer">{t("sourceLink")}</a>
              </div>
            </li>
          ))}
        </ul>
      )}

      <p className="court-partner">
        {t("needPartner")} <a className="desk-link" href="#play">{t("findGame")}</a>
      </p>
    </div>
  );
}
