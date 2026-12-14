import Image from "next/image";
import Link from "next/link";
import { covers } from "@/content";
import { versioned } from "@/lib/photo-version";

const COUNT = 7;
const SPREAD = 48; // degrees from the first cover to the last

/**
 * PAST CATALOGUES, FANNED — the newest printed catalogues spread in a fan,
 * like catalogues on a table. Hovering over (or tabbing to) a catalogue lifts
 * it out of the fan, straightens it and shows its sale and date; clicking opens
 * it. Covers and links come from the editor (Past catalogue covers).
 */
export function CatalogueStand() {
  // Oldest first, so the newest catalogue lies on top of the pile, at the right.
  const items = (covers.items ?? []).filter((item) => item.cover?.image).slice(0, COUNT).reverse();
  if (covers.show === false || items.length < 3) return null;
  const n = items.length;
  const step = SPREAD / (n - 1);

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

        {/* The fan. Each catalogue turns about a point well below the pile, as a hand of cards does. */}
        <ul className="relative mx-auto h-[15rem] w-full max-w-[44rem] [--k:0.75] sm:h-[26rem] sm:[--k:0.9] md:col-span-8 md:h-[33rem] md:[--k:1]">
          {items.map((item, i) => {
            const angle = -SPREAD / 2 + i * step;
            const label = `${item.title}${item.date ? `, ${item.date}` : ""}`;
            const card = (
              <>
                <span className="relative block aspect-[595/742] shadow-[0_24px_40px_-18px_rgba(0,0,0,.85),0_4px_10px_-4px_rgba(0,0,0,.5)] transition-transform duration-500 ease-(--ease-gallery) group-hover:-translate-y-[18%] group-hover:scale-[1.06] group-focus-visible:-translate-y-[18%] group-focus-visible:scale-[1.06] motion-reduce:transition-none">
                  <Image
                    src={versioned(item.cover!.image!)}
                    alt={item.cover?.alt ?? ""}
                    fill
                    sizes="(min-width: 768px) 15rem, 40vw"
                    className="object-cover"
                  />
                  <span aria-hidden="true" className="absolute inset-y-0 left-0 w-[5%] bg-[linear-gradient(90deg,rgba(0,0,0,.3),transparent)]" />
                </span>
                {/* the sale and date, shown as the catalogue lifts out */}
                <span className="pointer-events-none absolute inset-x-[-20%] top-full mt-2 text-center opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
                  <span className="block font-serif text-[1.0625rem] leading-snug">{item.title}</span>
                  {item.date && <span className="mt-0.5 block font-sans text-[0.6875rem] tracking-[0.12em] text-ivory/60 uppercase">{item.date}</span>}
                </span>
              </>
            );
            return (
              <li
                key={`${item.title}-${i}`}
                className="absolute bottom-[12%] left-1/2 z-[var(--z)] w-[32%] max-w-[14rem] sm:w-[36%] origin-[50%_240%] hover:z-50 focus-within:z-50"
                style={{ transform: `translateX(-50%) rotate(calc(${angle}deg * var(--k)))`, ["--z" as string]: i + 1 }}
              >
                {item.link ? (
                  <a href={item.link} className="group relative block outline-none" aria-label={`${label}: read the catalogue`}>
                    {card}
                  </a>
                ) : (
                  <span className="group relative block" aria-label={label}>
                    {card}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
