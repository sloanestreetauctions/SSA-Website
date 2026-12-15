import Image from "next/image";
import { lotPool } from "@/lib/lot-pool";
import { versioned } from "@/lib/photo-version";
import photoSizes from "@/content/photo-sizes.json";

const measured = photoSizes as Record<
  string,
  { width: number; height: number } | undefined
>;

/* Relative heights, largest in the middle, so the wall has a shape rather than a row of equals. */
const HEIGHTS = [0.8, 0.92, 1, 0.92, 0.8];

/**
 * A SALON HANG of recent results across the full width: framed pictures of
 * different sizes on a warm gallery wall, each under its own pool of light
 * and all centred on one line, as in a saleroom before a sale.
 * Only framed pictures (not objects or room shots), drawn from the same pool
 * as the other walls, so it stays current.
 */
export function SalonWall({
  eyebrow,
  title,
  start = 0,
}: {
  eyebrow?: string;
  title?: string;
  start?: number;
}) {
  const pictures = lotPool().filter(
    (l) => !l.cutout && !l.inSitu && measured[l.image],
  );
  if (pictures.length < 5) return null;
  const count = Math.min(HEIGHTS.length, pictures.length);
  const heights =
    count === HEIGHTS.length ? HEIGHTS : HEIGHTS.slice(1, 1 + count);
  const lots = heights.map((h, i) => {
    const lot = pictures[(start + i) % pictures.length];
    const size = measured[lot.image]!;
    const ratio = size.width / size.height;
    return { ...lot, ratio, h, w: ratio * h };
  });

  return (
    <section aria-label={title || eyebrow} className="overflow-x-clip bg-[#e2d8c6]">
      <div className="relative z-[1] shell pt-14 md:pt-20">
        {eyebrow && (
          <p className="type-eyebrow mb-4 text-ink-soft">{eyebrow}</p>
        )}
        {title && (
          <h2 className="font-serif text-[2.25rem] leading-tight font-[380] [font-variation-settings:'opsz'_60] md:text-[3rem]">
            {title}
          </h2>
        )}
      </div>

      <div className="relative pb-14 md:mt-6 md:pb-20">
        <ul className="flex snap-x snap-mandatory pt-16 md:pt-0 scroll-px-5 items-stretch gap-6 overflow-x-auto px-5 [scrollbar-width:none] md:gap-6 md:overflow-visible md:px-6 lg:gap-8 lg:px-10 [&::-webkit-scrollbar]:hidden">
          {lots.map((lot, i) => {
            const picture = (
              <div className="relative">
                {/* A pool of gallery light on the wall, brightest just above the frame. */}
                <div
                  aria-hidden
                  className="pointer-events-none absolute -inset-x-[30%] -top-[45%] -bottom-[15%]"
                  style={{
                    background:
                      "radial-gradient(ellipse 50% 55% at 50% 38%, rgba(255,250,238,.85), rgba(255,250,238,.35) 45%, transparent 72%)",
                  }}
                />
                <div
                  className="relative w-full transition-[transform,box-shadow] duration-[900ms] ease-(--ease-gallery) group-hover:-translate-y-1.5 motion-reduce:transition-none"
                  style={{
                    aspectRatio: `${lot.ratio}`,
                    boxShadow:
                      "0 22px 34px -14px rgba(50,36,20,.45), 0 3px 8px rgba(50,36,20,.14)",
                  }}
                >
                  <Image
                    src={versioned(lot.image)}
                    alt={lot.alt}
                    fill
                    sizes="(min-width: 1440px) 24rem, (min-width: 768px) 22vw, 60vw"
                    className="object-contain"
                  />
                </div>
              </div>
            );
            return (
              <li
                key={`${lot.image}-${i}`}
                className="flex w-[calc(15rem*var(--w))] shrink-0 snap-start flex-col md:w-auto md:min-w-0 md:[flex:var(--w)_1_0%]"
                style={{ ["--w" as string]: `${lot.w}` }}
              >
                <div aria-hidden className="min-h-[1.5rem] flex-1" />
                {lot.link ? (
                  <a href={lot.link} className="group block">
                    {picture}
                  </a>
                ) : (
                  <div className="group">{picture}</div>
                )}
                <div className="min-h-[5.5rem] flex-[1_0_auto] pt-4 font-serif [font-variation-settings:'opsz'_18]">
                  {lot.maker && (
                    <p className="line-clamp-1 font-sans text-[0.6875rem] tracking-[0.14em] text-ink-soft uppercase">
                      {lot.maker
                        .replace(/\s*\([^)]*\d{4}[^)]*\)\s*/g, " ")
                        .trim()}
                    </p>
                  )}
                  {lot.title && (
                    <h3 className="mt-1 line-clamp-2 text-[1.0625rem] leading-snug">
                      {lot.title}
                    </h3>
                  )}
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
