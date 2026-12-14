import Image from "next/image";
import Link from "next/link";
import { covers } from "@/content";
import { versioned } from "@/lib/photo-version";

/* A slight, fixed lean for each cover, so the stand looks stocked by hand rather than set by machine. */
const LEAN = [-1.4, 0.8, -0.6, 1.2, -1, 0.5, -1.2, 0.9, -0.4, 1.1];
const PER_SHELF = 5;
const SHELVES = 2;

/**
 * THE CATALOGUE STAND — the newest printed catalogues displayed like
 * magazines on a news stand: covers standing on two brass ledges across a
 * navy wall, each leaning a touch, lifting and straightening on hover, with
 * its sale and date on the ledge below. Covers and links come from the editor
 * (Past catalogue covers).
 */
export function CatalogueStand() {
  const items = (covers.items ?? []).filter((item) => item.cover?.image).slice(0, PER_SHELF * SHELVES);
  if (covers.show === false || items.length < 3) return null;
  const shelves = Array.from({ length: Math.ceil(items.length / PER_SHELF) }, (_, s) =>
    items.slice(s * PER_SHELF, s * PER_SHELF + PER_SHELF),
  );

  return (
    <section aria-labelledby="catalogue-stand-title" className="theme-dark bg-navy-deep text-ivory">
      <div className="shell py-16 md:py-24">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="type-eyebrow mb-4 text-gold-pale">{covers.eyebrow || "From our archive"}</p>
            <h2
              id="catalogue-stand-title"
              className="font-serif text-[2.25rem] leading-tight font-[380] [font-variation-settings:'opsz'_60] md:text-[3.25rem]"
            >
              {covers.title || "Past auction catalogues"}
            </h2>
            <p className="mt-3 max-w-[40rem] font-serif text-[1.25rem] leading-[1.5] text-ivory/75 [font-variation-settings:'opsz'_18]">
              {covers.intro || "Pick one up and turn the pages, online."}
            </p>
          </div>
          <Link
            href="/auctions/past"
            className="inline-flex shrink-0 items-center gap-3 self-start border-b border-ivory/40 pb-1 font-serif text-[1.1875rem] hover:border-ivory md:self-auto"
          >
            All past auctions <span aria-hidden="true">→</span>
          </Link>
        </div>

        <div className="mt-12 flex flex-col gap-14 md:mt-16 md:gap-20">
          {shelves.map((shelf, s) => (
            <div key={s} className="relative">
              <ul className="-mx-5 flex snap-x snap-mandatory scroll-px-5 items-end gap-5 overflow-x-auto px-5 pt-4 [scrollbar-width:none] md:mx-0 md:gap-[3%] md:overflow-visible md:px-[3%] [&::-webkit-scrollbar]:hidden">
                {shelf.map((item, i) => {
                  const n = s * PER_SHELF + i;
                  const cover = (
                    <span
                      className="relative block aspect-[595/742] origin-bottom shadow-[0_18px_24px_-12px_rgba(0,0,0,.7),6px_4px_14px_-6px_rgba(0,0,0,.5)] transition-transform duration-500 ease-(--ease-gallery) group-hover:!rotate-0 group-hover:-translate-y-3 group-hover:scale-[1.04] motion-reduce:transition-none"
                      style={{ transform: `rotate(${LEAN[n % LEAN.length]}deg)` }}
                    >
                      <Image
                        src={versioned(item.cover!.image!)}
                        alt={item.cover?.alt ?? ""}
                        fill
                        sizes="(min-width: 1280px) 13rem, (min-width: 768px) 17vw, 42vw"
                        className="object-cover"
                      />
                      {/* the sheen of a glossy cover */}
                      <span aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(115deg,rgba(255,255,255,.14)_0%,transparent_35%,transparent_70%,rgba(0,0,0,.12)_100%)]" />
                    </span>
                  );
                  return (
                    <li key={`${item.title}-${n}`} className="w-[42vw] shrink-0 snap-start md:w-auto md:min-w-0 md:flex-1">
                      {item.link ? (
                        <a href={item.link} className="group block" aria-label={`${item.title}${item.date ? `, ${item.date}` : ""}: read the catalogue`}>
                          {cover}
                        </a>
                      ) : (
                        <div className="group">{cover}</div>
                      )}
                      {/* On phones each cover carries its own stretch of ledge, so it scrolls with it. */}
                      <span aria-hidden="true" className="-mx-[10px] mt-0 block h-[12px] bg-[linear-gradient(#e2c98f,#b8955a_45%,#80622f)] shadow-[0_10px_18px_-6px_rgba(0,0,0,.75)] md:hidden" />
                      <p className="mt-4 line-clamp-1 font-serif text-[1rem] md:hidden">{item.title}</p>
                    </li>
                  );
                })}
              </ul>
              {/* The brass ledge the covers stand on. */}
              <div
                aria-hidden="true"
                className="relative hidden h-[14px] bg-[linear-gradient(#e2c98f,#b8955a_45%,#80622f)] shadow-[0_10px_18px_-6px_rgba(0,0,0,.75)] before:absolute before:inset-x-0 before:top-0 before:h-px before:bg-white/40 md:block"
              />
              {/* Each catalogue's sale and date, on the ledge's label rail. */}
              <ul className="-mx-5 hidden gap-[3%] px-[3%] pt-4 md:mx-0 md:flex">
                {shelf.map((item, i) => (
                  <li key={i} className="min-w-0 flex-1 font-serif [font-variation-settings:'opsz'_18]">
                    <p className="line-clamp-1 text-[1.0625rem] leading-snug">{item.title}</p>
                    {item.date && <p className="mt-0.5 font-sans text-[0.6875rem] tracking-[0.12em] text-ivory/55 uppercase">{item.date}</p>}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
