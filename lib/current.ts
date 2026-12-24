import { useEffect, useState } from "react";

/** Give a class or a line about it the last day it's useful, as YYYY-MM-DD. */
export type Dated = { until?: string };

export const bostonDay = (now = new Date()) => now.toLocaleDateString("en-CA", { timeZone: "America/New_York" });

/** Leaves out anything whose last day has passed. */
export const current = <T extends Dated>(items: T[], today: string) => items.filter((i) => !i.until || i.until >= today);

/**
 * Today in Boston, or "" on the first render. Topic pages are built once and
 * served for weeks, so the date has to come from the visitor's browser.
 */
export function useToday(): string {
  const [today, setToday] = useState("");
  useEffect(() => setToday(bostonDay()), []);
  return today;
}
