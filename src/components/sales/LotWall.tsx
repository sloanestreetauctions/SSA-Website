import Image from "next/image";
import { pickLots } from "@/lib/lot-pool";
import { versioned } from "@/lib/photo-version";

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
  const lots = pickLots(count, start);
  if (lots.length < 3) return null;
  const dark = tone === "dark";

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
        <ul className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-4 md:gap-6 md:overflow-visible md:px-0 [&::-webkit-scrollbar]:hidden">
          {lots.map((lot, i) => {
            const body = (
              <>
                <div
                  className="relative aspect-[4/5] overflow-hidden"
                  style={{
                    background: dark
                      ? "radial-gradient(ellipse 85% 75% at 50% 42%, #24345c 0%, #142042 60%, #0c1530 100%)"
                      : "radial-gradient(ellipse 85% 75% at 50% 42%, #efebe4 0%, #e3dccf 60%, #d6cebf 100%)",
                  }}
                >
                  <div className="absolute inset-[13%] transition-transform duration-[900ms] ease-(--ease-gallery) group-hover:scale-[1.05] motion-reduce:transition-none motion-reduce:group-hover:scale-100">
                    <Image
                      src={versioned(lot.image)}
                      alt={lot.alt}
                      fill
                      sizes="(min-width: 1440px) 18rem, (min-width: 768px) 24vw, 70vw"
                      className="object-contain"
                      style={{
                        filter: lot.cutout
                          ? `drop-shadow(0 14px 12px rgba(${dark ? "0,0,0,.45" : "60,45,30,.22"}))`
                          : `drop-shadow(0 12px 16px rgba(${dark ? "0,0,0,.5" : "50,38,25,.28"}))`,
                      }}
                    />
                  </div>
                </div>
                <div className="mt-4 font-serif [font-variation-settings:'opsz'_18]">
                  {lot.maker && (
                    <p className={`line-clamp-1 font-sans text-[0.75rem] tracking-[0.14em] uppercase ${dark ? "text-ivory/60" : "text-ink-soft"}`}>{lot.maker}</p>
                  )}
                  {lot.title && <h3 className="mt-1 line-clamp-2 text-[1.1875rem] leading-snug [font-variation-settings:'opsz'_36]">{lot.title}</h3>}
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
              <li key={`${lot.image}-${i}`} className="w-[70vw] shrink-0 snap-start sm:w-[42vw] md:w-auto">
                {lot.link ? (
                  <a href={lot.link} className="group block">
                    {body}
                  </a>
                ) : (
                  <div className="group">{body}</div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
