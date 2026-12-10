import Image from "next/image";
import { lotPool } from "@/lib/lot-pool";
import { versioned } from "@/lib/photo-version";
import photoSizes from "@/content/photo-sizes.json";

const measured = photoSizes as Record<string, { width: number; height: number } | undefined>;

/* Relative heights, largest in the middle, so the wall has a shape rather than a row of equals. */
const HEIGHTS = [0.6, 0.82, 0.66, 1, 0.66, 0.82, 0.6];

/**
 * A SALON HANG of recent results across the full width: framed pictures of
 * different sizes on a warm gallery wall, each hung on wires from a gilt
 * picture rail and all centred on one line, as in a saleroom before a sale.
 * Only framed pictures (not objects or room shots), drawn from the same pool
 * as the other walls, so it stays current.
 */
export function SalonWall({ eyebrow, title, start = 0 }: { eyebrow?: string; title?: string; start?: number }) {
  const pictures = lotPool().filter((l) => !l.cutout && !l.inSitu && measured[l.image]);
  if (pictures.length < 5) return null;
  const count = Math.min(HEIGHTS.length, pictures.length);
  const heights = count === HEIGHTS.length ? HEIGHTS : HEIGHTS.slice(1, 1 + count);
  const lots = heights.map((h, i) => {
    const lot = pictures[(start + i) % pictures.length];
    const size = measured[lot.image]!;
    const ratio = size.width / size.height;
    return { ...lot, ratio, h, w: ratio * h };
  });

  return (
    <section aria-label={title || eyebrow} className="bg-[#e9e1d3]">
      <div className="shell pt-16 md:pt-24">
        {eyebrow && <p className="type-eyebrow mb-4 text-ink-soft">{eyebrow}</p>}
        {title && <h2 className="font-serif text-[2.25rem] leading-tight font-[380] [font-variation-settings:'opsz'_60] md:text-[3rem]">{title}</h2>}
      </div>

      <div className="relative mt-10 pb-16 md:mt-14 md:pb-24">
        {/* The picture rail, gilt, running the full width of the wall. */}
        <div aria-hidden className="absolute inset-x-0 top-0 h-[5px] bg-[linear-gradient(#d9c08a,#a8874e_55%,#7d6233)] shadow-[0_2px_3px_rgba(60,45,25,.25)]" />

        <ul className="flex snap-x snap-mandatory scroll-px-5 items-stretch gap-6 overflow-x-auto px-5 [scrollbar-width:none] md:gap-7 md:overflow-visible md:px-8 lg:gap-10 lg:px-12 [&::-webkit-scrollbar]:hidden">
          {lots.map((lot, i) => {
            const picture = (
              <div
                className="relative w-full transition-[transform,box-shadow] duration-[900ms] ease-(--ease-gallery) group-hover:-translate-y-1.5 motion-reduce:transition-none"
                style={{ aspectRatio: `${lot.ratio}`, boxShadow: "0 22px 34px -14px rgba(50,36,20,.45), 0 3px 8px rgba(50,36,20,.14)" }}
              >
                <Image src={versioned(lot.image)} alt={lot.alt} fill sizes="(min-width: 1440px) 24rem, (min-width: 768px) 22vw, 60vw" className="object-contain" />
              </div>
            );
            return (
              <li
                key={`${lot.image}-${i}`}
                className="flex w-[calc(15rem*var(--w))] shrink-0 snap-start flex-col md:w-auto md:min-w-0 md:[flex:var(--w)_1_0%]"
                style={{ ["--w" as string]: `${lot.w}` }}
              >
                {/* Two wires from a hook on the rail down to the frame. */}
                <div aria-hidden className="relative min-h-[3rem] flex-1">
                  <svg className="absolute inset-0 h-full w-full overflow-visible" preserveAspectRatio="none" viewBox="0 0 100 100">
                    <path d="M50 0 L24 100 M50 0 L76 100" fill="none" stroke="#7d6a4a" strokeOpacity=".55" strokeWidth="1" vectorEffect="non-scaling-stroke" />
                  </svg>
                  <span className="absolute top-0 left-1/2 size-[7px] -translate-x-1/2 -translate-y-[1px] rounded-full bg-[#9c7d45] shadow-[0_1px_1px_rgba(0,0,0,.3)]" />
                </div>
                {lot.link ? (
                  <a href={lot.link} className="group block">
                    {picture}
                  </a>
                ) : (
                  <div className="group">{picture}</div>
                )}
                <div className="min-h-[6.5rem] flex-1 pt-4 font-serif [font-variation-settings:'opsz'_18]">
                  {lot.maker && (
                    <p className="line-clamp-1 font-sans text-[0.6875rem] tracking-[0.14em] text-ink-soft uppercase">
                      {lot.maker.replace(/\s*\([^)]*\d{4}[^)]*\)\s*/g, " ").trim()}
                    </p>
                  )}
                  {lot.title && <h3 className="mt-1 line-clamp-2 text-[1.0625rem] leading-snug">{lot.title}</h3>}
                  {lot.price && (
                    <p className="mt-1 text-[1.125rem] text-gold-ink">
                      <span className="sr-only">Sold for </span>
                      {lot.price}
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
