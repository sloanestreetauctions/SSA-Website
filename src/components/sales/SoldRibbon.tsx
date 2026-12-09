import Image from "next/image";
import photoSizes from "@/content/photo-sizes.json";
import { pickLots } from "@/lib/lot-pool";
import { versioned } from "@/lib/photo-version";
import { Marquee } from "./Marquee";

const measured = photoSizes as Record<string, { width: number; height: number } | undefined>;

/**
 * SOLD AT SLOANE STREET — a ribbon of sold lots gliding slowly across the
 * page: each one shown whole at the same height, with a soft shadow, its
 * maker and hammer price beneath. Drawn from Sale highlights, What we sell
 * and the Past results archive.
 */
export function SoldRibbon({ count = 24, start = 60, title = "Sold at Sloane Street" }: { count?: number; start?: number; title?: string }) {
  const lots = pickLots(count, start);
  if (lots.length < 6) return null;
  const H = 190;

  const items = lots.map((lot, i) => {
    const size = measured[lot.image] ?? { width: 4, height: 3 };
    const width = Math.round(Math.min(300, Math.max(110, (H * size.width) / size.height)));
    const caption = lot.maker || lot.title;
    const body = (
      <>
        <span className="relative block" style={{ width, height: H }}>
          <Image
            src={versioned(lot.image)}
            alt={lot.alt}
            fill
            sizes={`${width}px`}
            className="object-contain object-bottom"
            style={{ filter: `drop-shadow(0 12px 12px rgba(60,45,30,${lot.cutout ? ".2" : ".28"}))` }}
          />
        </span>
        <span className="mt-4 block max-w-[15rem] font-serif [font-variation-settings:'opsz'_18]" style={{ width: Math.max(width, 150) }}>
          {caption && <span className="line-clamp-1 block font-sans text-[0.6875rem] tracking-[0.14em] text-ink-soft uppercase">{caption}</span>}
          {lot.price && <span className="mt-1 block text-[1.125rem] text-gold-ink">{lot.price}</span>}
        </span>
      </>
    );
    return lot.link ? (
      <a key={`${lot.image}-${i}`} href={lot.link} className="block shrink-0 transition-transform duration-500 hover:-translate-y-1">
        {body}
      </a>
    ) : (
      <div key={`${lot.image}-${i}`} className="shrink-0">
        {body}
      </div>
    );
  });

  return (
    <section aria-labelledby="sold-ribbon-title" className="overflow-hidden pt-14 pb-24 md:pt-20 md:pb-28">
      <div className="shell mb-10 flex flex-wrap items-end justify-between gap-x-8 gap-y-2 md:mb-12">
        <div>
          <p className="type-eyebrow mb-3 text-ink-soft">From our past auctions</p>
          <h2 id="sold-ribbon-title" className="font-serif text-[2.25rem] leading-tight font-[380] [font-variation-settings:'opsz'_60] md:text-[3rem]">
            {title}
          </h2>
        </div>
        <a href="/auctions/past" className="group inline-flex min-h-11 items-center gap-3 border-b border-ink/40 font-serif text-[1.1875rem] hover:border-ink">
          Past auctions <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
        </a>
      </div>
      <Marquee seconds={lots.length * 5} label="Lots recently sold, moving slowly">
        {items}
      </Marquee>
    </section>
  );
}
