import Link from "next/link";
import { covers } from "@/content";
import { versioned } from "@/lib/photo-version";
import { CatalogueFan } from "./CatalogueFan";

/**
 * PAST CATALOGUES, FANNED — the printed catalogues spread in a fan, like
 * catalogues on a table, newest on top. Arrows work through the pile one at a
 * time; the one on top is named below with a link to turn its pages. Covers and
 * links come from the editor (Past catalogue covers), newest first.
 */
export function CatalogueStand() {
  const items = (covers.items ?? []).filter((item) => item.cover?.image);
  if (covers.show === false || items.length < 3) return null;

  return (
    <section aria-labelledby="catalogue-stand-title" className="theme-dark overflow-hidden bg-navy-deep text-ivory">
      <div className="shell grid items-center gap-4 py-16 md:grid-cols-12 md:gap-8 md:py-24">
        <div className="md:col-span-4">
          <p className="type-eyebrow mb-4 text-gold-pale">{covers.eyebrow || "From our archive"}</p>
          <h2
            id="catalogue-stand-title"
            className="font-serif text-[2.25rem] leading-tight font-[380] [font-variation-settings:'opsz'_60] md:text-[3rem]"
          >
            {covers.title || "Past auction catalogues"}
          </h2>
          <p className="mt-4 max-w-[26rem] font-serif text-[1.25rem] leading-[1.5] text-ivory/75 [font-variation-settings:'opsz'_18]">
            {covers.intro || "Pick one out of the pile and turn its pages, online."}
          </p>
          <Link
            href="/auctions/past"
            className="mt-8 inline-flex items-center gap-3 border-b border-ivory/40 pb-1 font-serif text-[1.125rem] hover:border-ivory"
          >
            All past auctions <span aria-hidden="true">→</span>
          </Link>
        </div>

        <CatalogueFan
          items={items.map((item) => ({
            image: versioned(item.cover!.image!),
            alt: item.cover?.alt ?? "",
            title: item.title ?? "",
            date: item.date ?? null,
            link: item.link ?? null,
          }))}
        />
      </div>
    </section>
  );
}
