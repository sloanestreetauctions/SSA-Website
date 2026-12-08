import Link from "next/link";
import { calendar } from "@/content";
import { getSales } from "@/lib/sales";
import { formatSaleDate } from "@/lib/format";
import { DaysToGo } from "./DaysToGo";

/**
 * LIVE NOW — a slim bar across the top of every page, shown only on the day
 * of a sale that has a live bidding link (Auction calendar). It leads straight
 * to the live sale on Easy Live, where bidding happens.
 */
export async function LiveBar() {
  const { liveNow, upcoming } = await getSales();
  if (liveNow.length === 0) return <NextSaleBar next={upcoming[0]} />;
  const words = calendar.live ?? { barText: "Live now", buttonLabel: "Bid live" };
  return (
    <aside aria-label="Live sale" className="bg-tan text-navy-deep">
      {liveNow.map((sale, i) => (
        <a
          key={`${sale.title}-${i}`}
          href={sale.liveLink ?? undefined}
          className="group shell flex min-h-11 flex-wrap items-center justify-center gap-x-3 gap-y-1 py-2 text-center font-sans text-[0.875rem] sm:text-[0.9375rem]"
        >
          <span className="inline-flex items-center gap-2 font-[600] tracking-[0.08em] uppercase">
            <span aria-hidden="true" className="size-2 rounded-full bg-[#b3261e] motion-safe:animate-pulse" />
            {words.barText || "Live now"}
          </span>
          <span className="font-serif text-[1rem] [font-variation-settings:'opsz'_18] sm:text-[1.0625rem]">{sale.title}</span>
          <span className="inline-flex items-center gap-1.5 font-[600] underline decoration-navy-deep/40 underline-offset-4 group-hover:decoration-navy-deep">
            {words.buttonLabel || "Bid live"} <span aria-hidden="true">→</span>
          </span>
        </a>
      ))}
    </aside>
  );
}

/**
 * NEXT AUCTION — the same slim bar on every other day: the next sale, its date
 * and how many days to go, leading to the Auctions page. Switched off in the
 * editor (Auction calendar → Next-auction bar), or when no sale is coming up.
 */
function NextSaleBar({ next }: { next?: { title: string; date?: string | null } }) {
  const bar = calendar.nextBar;
  if (!bar?.show || !next?.date) return null;
  return (
    <aside aria-label="Next auction" className="border-b border-gold/20 bg-navy-deep text-gold-pale">
      <Link
        href="/auctions"
        className="group shell flex min-h-10 flex-wrap items-center justify-center gap-x-3 gap-y-0.5 py-2 text-center font-sans text-[0.8125rem] sm:text-[0.875rem]"
      >
        <span className="tracking-[0.16em] uppercase">{bar.label || "Next auction"}</span>
        <span aria-hidden="true" className="text-gold">·</span>
        <span className="font-serif text-[0.9375rem] text-ivory [font-variation-settings:'opsz'_18] sm:text-[1rem]">{next.title}</span>
        <span className="hidden text-ivory/75 sm:inline">{formatSaleDate(next.date)}</span>
        <DaysToGo date={next.date} className="text-ivory" dotClassName="hidden text-gold sm:inline" />
        <span className="inline-flex items-center gap-1.5 text-ivory underline decoration-gold/50 underline-offset-4 transition-colors group-hover:decoration-gold">
          {bar.linkLabel || "View the sale"} <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-0.5">→</span>
        </span>
      </Link>
    </aside>
  );
}
