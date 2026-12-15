import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import { getSales } from "@/lib/sales";
import { auctionsPage as c, isShown } from "@/content";
import { AuctionTabs } from "@/components/sales/AuctionTabs";
import { CatalogueStand } from "@/components/sales/CatalogueStand";
import { HighlightsReel } from "@/components/sales/HighlightsReel";
import { PastAuctionsList } from "@/components/sales/PastAuctionsList";
import { PastLotSearch } from "@/components/sales/PastLotSearch";
import { saleDateParts } from "@/lib/format";
import { Breadcrumbs } from "@/components/ui/Editorial";
import { pageTitle, serifText } from "@/components/ui/type";

export const metadata: Metadata = pageMetadata(
  "/auctions/past",
  { title: c.past.title || "Past auctions", description: c.past.text },
  "Catalogues and results from previous sales at Sloane Street Auctions.",
);

/**
 * PAST AUCTIONS — every sale from the Auction calendar whose date has passed,
 * newest first, as the same cards as Upcoming auctions, each linking to its
 * catalogue (and results) on Easy Live.
 * Sales move here automatically the day after they take place.
 */
export default async function PastAuctionsPage() {
  const { past } = await getSales();

  return (
    <>
    <div className="shell pt-8">
      <Breadcrumbs items={[{ label: c.eyebrow || c.title, href: "/auctions" }, { label: c.past.title || "Past auctions" }]} />

      <div className="mt-8">
        {c.eyebrow && <p className="type-eyebrow mb-4 text-ink-soft">{c.eyebrow}</p>}
        <h1 className={pageTitle}>{c.past.title || "Past auctions"}</h1>
      </div>

      <AuctionTabs current="past" />

      {c.past.text && <p className={`mt-8 max-w-[44rem] ${serifText} text-[1.25rem] text-ink-soft`}>{c.past.text}</p>}


      {isShown(c.past) && past.length > 0 ? (
        <PastAuctionsList
          aside={<PastLotSearch />}
          rows={past.map((sale, i) => {
            const d = saleDateParts(sale.date ?? "");
            return {
              key: `${sale.title}-${sale.date}-${i}`,
              year: (sale.date ?? "").slice(0, 4),
              day: d.day,
              month: d.month.toUpperCase(),
              title: sale.title ?? "",
              link: sale.catalogueLink ?? null,
              photo: sale.photo?.image ? { image: sale.photo.image, alt: sale.photo.alt ?? null, onWhite: sale.photo.onWhite ?? null } : null,
            };
          })}
        />
      ) : (
        <p className={`mt-8 max-w-[44rem] ${serifText} text-[1.25rem] text-ink-soft`}>
          Past sales appear here automatically after they take place.
        </p>
      )}

    </div>
    {/* The catalogue covers, as on the homepage (switch them off in the editor under Catalogue covers) */}
    <div className="mt-20 md:mt-24">
      <CatalogueStand />
    </div>
    {/* Recent results, on the light page under the navy catalogues band */}
    <HighlightsReel page="past" />
    </>
  );
}
