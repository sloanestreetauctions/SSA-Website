"use client";

import type { ReactNode } from "react";

import Image from "next/image";
import { useEffect, useState } from "react";

/**
 * PAST AUCTIONS — a year at a time. Each sale is one even row: its top lot
 * shown whole (no crop, no box) in the same-sized slot, the date, the name and
 * a link to the results on Easy Live. The year is kept in the address
 * (?year=2025) so it can be shared or come back to.
 */

export type PastRow = {
  key: string;
  year: string;
  day: string;
  month: string;
  title: string;
  link?: string | null;
  photo?: { image: string; alt?: string | null; onWhite?: boolean | null } | null;
};

export function PastAuctionsList({ rows, aside }: { rows: PastRow[]; aside?: ReactNode }) {
  const years = [...new Set(rows.map((r) => r.year))].sort((a, b) => b.localeCompare(a));
  const [year, setYear] = useState(years[0] ?? "");

  useEffect(() => {
    const fromAddress = new URLSearchParams(window.location.search).get("year");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the address can only be read in the browser
    if (fromAddress && years.includes(fromAddress)) setYear(fromAddress);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function pick(y: string) {
    setYear(y);
    const q = y === years[0] ? "" : `?year=${y}`;
    window.history.replaceState(null, "", `${window.location.pathname}${q}`);
  }

  const shown = rows.filter((r) => r.year === year);

  return (
    <div className="mt-10">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
      <div role="group" aria-label="Year" className="flex flex-wrap gap-2">
        {years.map((y) => (
          <button
            key={y}
            type="button"
            onClick={() => pick(y)}
            aria-pressed={y === year}
            className={`inline-flex h-11 w-[4.75rem] items-center justify-center border font-sans text-[0.9375rem] tabular-nums transition-colors ${
              y === year ? "border-navy bg-navy-deep text-ivory" : "border-line text-ink hover:border-navy"
            }`}
          >
            {y}
          </button>
        ))}
      </div>
      {aside}
      </div>

      <h2 className="sr-only" aria-live="polite">
        {shown.length} {shown.length === 1 ? "auction" : "auctions"} in {year}
      </h2>
      <ul className="mt-8 border-t border-navy">
        {shown.map((row, i) => {
          const inner = (
            <>
              <span className="relative block h-[4.5rem] w-24 shrink-0 md:h-[6.75rem] md:w-36">
                {row.photo?.image && (
                  <Image
                    src={row.photo.image}
                    alt=""
                    fill
                    sizes="(min-width: 768px) 144px, 96px"
                    priority={i < 4}
                    className={`object-contain transition-transform duration-[600ms] ease-[cubic-bezier(0.22,0.61,0.36,1)] group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100 ${
                      ""
                    }`}
                  />
                )}
              </span>
              <span className="flex items-baseline gap-2.5 max-md:hidden md:w-[6.875rem]">
                <span className="w-[3rem] text-right font-serif text-[2.5rem] leading-none font-[300] text-navy tabular-nums [font-variation-settings:'opsz'_72] max-md:hidden">
                  {row.day}
                </span>
                <span className="font-sans text-[0.75rem] tracking-[0.16em] text-ink-soft uppercase max-md:hidden">{row.month}</span>
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-sans text-[0.75rem] tracking-[0.14em] text-ink-soft uppercase tabular-nums md:hidden">
                  {row.day} {row.month} {row.year}
                </span>
                <span className="mt-1 block font-serif text-[1.25rem] leading-[1.25] [font-variation-settings:'opsz'_36] group-hover:text-navy md:mt-0 md:text-[1.5rem]">
                  {row.title}
                </span>
              </span>
              {row.link && (
                <span className="hidden items-center gap-3 font-sans text-[0.8125rem] tracking-[0.14em] text-ink uppercase md:inline-flex">
                  View results
                  <span aria-hidden="true" className="inline-block text-[1rem] transition-transform group-hover:translate-x-1 motion-reduce:transition-none">
                    →
                  </span>
                </span>
              )}
            </>
          );
          const rowClass = "group flex items-center gap-5 py-4 md:gap-7";
          return (
            <li key={row.key} className="border-b border-line">
              {row.link ? (
                <a href={row.link} className={rowClass}>
                  {inner}
                </a>
              ) : (
                <div className={rowClass}>{inner}</div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
