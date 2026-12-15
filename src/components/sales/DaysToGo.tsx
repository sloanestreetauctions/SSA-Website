"use client";

import { isoDateIn } from "@/lib/london-date";

import { useSyncExternalStore } from "react";

/** Today's date in London as YYYY-MM-DD. */
function todayInLondon() {
  return isoDateIn();
}

/** Nothing to listen for: the count is worked out once per page view. */
const noChanges = () => () => {};

/**
 * "in 30 days", "tomorrow" or "today", worked out in the visitor's browser so it
 * is always right on the day, however long the page has been cached. Shows
 * nothing until the browser has worked it out, so the page never flickers.
 */
export function DaysToGo({ date, className = "text-navy", dotClassName = "text-gold" }: { date: string; className?: string; dotClassName?: string }) {
  const words = useSyncExternalStore(
    noChanges,
    () => {
      const days = Math.round((Date.parse(`${date}T12:00:00Z`) - Date.parse(`${todayInLondon()}T12:00:00Z`)) / 86_400_000);
      if (!Number.isFinite(days)) return "";
      return days <= 0 ? "today" : days === 1 ? "tomorrow" : `in ${days} days`;
    },
    () => "",
  );
  if (!words) return null;
  return (
    <>
      <span aria-hidden="true" className={dotClassName}>
        ·
      </span>
      <span className={className}>{words}</span>
    </>
  );
}
