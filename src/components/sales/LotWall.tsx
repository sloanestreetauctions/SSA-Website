import Image from "next/image";
import { pickLots } from "@/lib/lot-pool";
import { versioned } from "@/lib/photo-version";
import photoSizes from "@/content/photo-sizes.json";

const measured = photoSizes as Record<string, { width: number; height: number } | undefined>;

/**
 * A GALLERY WALL of recent results: each lot on a soft studio backdrop (light
 * at the centre, a whisper darker at the corners) with a gentle shadow, so
 * paintings hang and objects stand. Pulled from Sale highlights and What we
 * sell, so it stays current with no extra work.
 */
export function LotWall({
  eyebrow = "Recent results",
  title,
  intro,
  start = 0,
  count = 4,
  tone = "light",
  className = "",
}: {
  eyebrow?: string;
  title?: string;
  intro?: string;
  start?: number;
  count?: number;
  tone?: "light" | "dark";
  className?: string;
}) {
  const lots = pickLots(count, start).map((lot) => {
    const size = measured[lot.image];
    return { ...lot, ratio: size ? size.width / size.height : 1 };
  });
  if (lots.length < 3) return null;
  const dark = tone === "dark";
  // With eight or more, the first lot is shown large, so the wall has a rhythm rather than identical squares.
  const feature = lots.length >= 8;

  return (
    <section aria-label={title || eyebrow} className={`${dark ? "theme-dark bg-navy-deep text-ivory" : ""} ${className}`}>
      <div className={`shell ${dark ? "py-16 md:py-24" : "py-14 md:py-20"}`}>
        {(eyebrow || title) && (
          <div className="mb-9 max-w-[44rem] md:mb-12">
            {eyebrow && <p className={`type-eyebrow mb-4 ${dark ? "text-gold-pale" : "text-ink-soft"}`}>{eyebrow}</p>}
            {title && (
              <h2 className="font-serif text-[2.25rem] leading-tight font-[380] [font-variation-settings:'opsz'_60] md:text-[3rem]">{title}</h2>
            )}
            {intro && (
              <p className={`mt-3 font-serif text-[1.25rem] leading-[1.5] [font-variation-settings:'opsz'_18] ${dark ? "text-ivory/70" : "text-ink-soft"}`}>{intro}</p>
            )}
          </div>
        )}
        <ul className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-4 md:gap-x-6 md:gap-y-10 md:overflow-visible md:px-0 [&::-webkit-scrollbar]:hidden">
          {lots.map((lot, i) => {
            const big = feature && i === 0;
            const body = (
              <>
                <div
                  className={`relative aspect-[4/5] overflow-hidden ${big ? "md:aspect-auto md:min-h-0 md:flex-1" : ""}`}
                  style={{
                    background: dark
                      ? "radial-gradient(ellipse 85% 75% at 50% 42%, #24345c 0%, #142042 60%, #0c1530 100%)"
                      : "radial-gradient(ellipse 85% 75% at 50% 42%, #efebe4 0%, #e3dccf 60%, #d6cebf 100%)",
                  }}
                >
                  {/* The picture at its true shape, centred and as large as fits, so a plain shadow can sit under it
                      (much lighter for the browser than a shadow traced around the image). */}
                  <div className="absolute inset-[13%] flex items-center justify-center [container-type:size]">
                    <div
                      className="relative transition-transform duration-[900ms] ease-(--ease-gallery) group-hover:scale-[1.05] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                      style={{
                        aspectRatio: `${lot.ratio}`,
                        width: `min(100cqw, calc(100cqh * ${lot.ratio}))`,
                        boxShadow: lot.cutout
                          ? undefined
                          : dark
                            ? "0 16px 26px -10px rgba(0,0,0,.6), 0 2px 6px rgba(0,0,0,.3)"
                            : "0 16px 26px -12px rgba(50,38,25,.42), 0 2px 6px rgba(50,38,25,.12)",
                      }}
                    >
                      <Image
                        src={versioned(lot.image)}
                        alt={lot.alt}
                        fill
                        sizes="(min-width: 1440px) 18rem, (min-width: 768px) 24vw, 70vw"
                        className="object-contain"
                        style={lot.cutout ? { filter: `drop-shadow(0 10px 8px rgba(${dark ? "0,0,0,.45" : "60,45,30,.2"}))` } : undefined}
                      />
                    </div>
                  </div>
                </div>
                <div className="mt-4 font-serif [font-variation-settings:'opsz'_18]">
                  {lot.maker && (
                    <p className={`line-clamp-1 font-sans text-[0.75rem] tracking-[0.14em] uppercase ${dark ? "text-ivory/60" : "text-ink-soft"}`}>{lot.maker.replace(/\s*\([^)]*\d{4}[^)]*\)\s*/g, " ").trim()}</p>
                  )}
                  {lot.title && (
                    <h3 className={`mt-1 line-clamp-2 leading-snug [font-variation-settings:'opsz'_36] ${big ? "text-[1.1875rem] md:text-[1.625rem]" : "text-[1.1875rem]"}`}>{lot.title}</h3>
                  )}
                  {lot.price && (
                    <p className={`mt-1.5 text-[1.25rem] ${dark ? "text-tan" : "text-gold-ink"}`}>
                      <span className="sr-only">Sold for </span>
                      {lot.price}
                    </p>
                  )}
                </div>
              </>
            );
            return (
              <li key={`${lot.image}-${i}`} className={`w-[70vw] shrink-0 snap-start sm:w-[42vw] md:flex md:w-auto md:flex-col ${big ? "md:col-span-2 md:row-span-2" : ""}`}>
                {lot.link ? (
                  <a href={lot.link} className="group block md:flex md:flex-1 md:flex-col">
                    {body}
                  </a>
                ) : (
                  <div className="group md:flex md:flex-1 md:flex-col">{body}</div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
