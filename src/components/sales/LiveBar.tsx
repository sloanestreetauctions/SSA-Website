import { calendar } from "@/content";
import { getSales } from "@/lib/sales";
import { LiveBidLink } from "./LiveBidLink";

/**
 * LIVE NOW — a slim bar across the top of every page, shown only on the day
 * of a sale that has a live bidding link (Auction calendar). It leads straight
 * to the live sale on Easy Live, where bidding happens.
 */
export async function LiveBar() {
  const { liveNow } = await getSales();
  if (liveNow.length === 0) return null;
  const words = calendar.live ?? { barText: "Live now", buttonLabel: "Bid live" };
  return (
    <aside aria-label="Live sale" className="bg-[#c8a8b1] text-navy-deep">
      {liveNow.map((sale, i) => (
        <LiveBidLink
          key={`${sale.title}-${i}`}
          href={sale.liveLink!}
          className="group shell flex min-h-11 flex-wrap items-center justify-center gap-x-4 gap-y-1 py-2.5 text-center font-sans text-[0.75rem] sm:text-[0.8125rem]"
        >
          <span className="inline-flex items-center gap-2 font-[600] tracking-[0.22em] text-navy-deep uppercase">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-[#9e1b2f] motion-safe:animate-pulse" />
            {words.barText || "Live now"}
          </span>
          <span className="font-serif text-[1rem] text-navy-deep italic [font-variation-settings:'opsz'_18] sm:text-[1.0625rem]">{sale.title}</span>
          <span className="inline-flex items-center gap-1.5 font-[500] tracking-[0.04em] text-navy-deep underline decoration-navy-deep/40 underline-offset-[5px] group-hover:decoration-navy-deep">
            {words.buttonLabel || "Bid live"} <span aria-hidden="true">→</span>
          </span>
        </LiveBidLink>
      ))}
    </aside>
  );
}

