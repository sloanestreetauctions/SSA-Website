import Image from "next/image";
import Link from "next/link";
import { covers } from "@/content";
import { versioned } from "@/lib/photo-version";

const EARLIER = 6;

/**
 * PAST CATALOGUES, as a printed book and a reading list — the newest catalogue
 * shown large, like a printed catalogue with its spine and a soft shadow, with
 * its sale, date and a link to turn its pages; beside it a short list of
 * earlier catalogues, each with a small cover. Covers and links come from the
 * editor (Past catalogue covers).
 */
export function CatalogueStand() {
  const items = (covers.items ?? []).filter((item) => item.cover?.image);
  if (covers.show === false || items.length < 2) return null;
  const [latest, ...rest] = items;
  const earlier = rest.slice(0, EARLIER);

  return (
    <section aria-labelledby="catalogue-stand-title" className="theme-dark bg-navy-deep text-ivory">
      <div className="shell grid gap-12 py-16 md:grid-cols-12 md:gap-10 md:py-24 lg:gap-16">
        {/* The latest catalogue, as a printed book. */}
        <div className="md:col-span-5">
          <a
            href={latest.link || "/auctions/past"}
            className="group relative mx-auto block max-w-[22rem] md:max-w-none"
            aria-label={`${latest.title}${latest.date ? `, ${latest.date}` : ""}: read the catalogue`}
          >
            <span className="relative block aspect-[595/742] shadow-[0_30px_50px_-20px_rgba(0,0,0,.8),0_8px_16px_-8px_rgba(0,0,0,.6)] transition-transform duration-700 ease-(--ease-gallery) group-hover:-translate-y-1.5 motion-reduce:transition-none">
              <Image
                src={versioned(latest.cover!.image!)}
                alt={latest.cover?.alt ?? ""}
                fill
                sizes="(min-width: 1280px) 30rem, (min-width: 768px) 40vw, 88vw"
                className="object-cover"
              />
              {/* the spine and the light along it */}
              <span aria-hidden="true" className="absolute inset-y-0 left-0 w-[5%] bg-[linear-gradient(90deg,rgba(0,0,0,.35),rgba(255,255,255,.12)_55%,transparent)]" />
              {/* the page edges, just visible at the right */}
              <span aria-hidden="true" className="absolute inset-y-[0.6%] -right-[5px] w-[5px] bg-[repeating-linear-gradient(180deg,#f3efe6_0px,#f3efe6_1px,#d8d1c3_2px)] shadow-[2px_0_4px_rgba(0,0,0,.35)]" />
            </span>
          </a>
        </div>

        <div className="md:col-span-7 md:pt-2">
          <p className="type-eyebrow mb-4 text-gold-pale">{covers.eyebrow || "From our archive"}</p>
          <h2
            id="catalogue-stand-title"
            className="font-serif text-[2.25rem] leading-tight font-[380] [font-variation-settings:'opsz'_60] md:text-[3.25rem]"
          >
            {covers.title || "Past auction catalogues"}
          </h2>

          <div className="mt-8 border-t border-ivory/15 pt-8">
            <p className="font-sans text-[0.75rem] tracking-[0.16em] text-ivory/55 uppercase">Latest catalogue</p>
            <p className="mt-2 font-serif text-[1.75rem] leading-snug [font-variation-settings:'opsz'_36]">{latest.title}</p>
            {latest.date && <p className="mt-1 font-serif text-[1.125rem] text-ivory/70">{latest.date}</p>}
            {latest.link && (
              <a
                href={latest.link}
                className="mt-6 inline-flex items-center gap-3 border border-ivory/40 px-6 py-3 font-serif text-[1.125rem] transition-colors hover:border-ivory hover:bg-ivory hover:text-navy-deep"
              >
                Turn the pages <span aria-hidden="true">↗</span>
              </a>
            )}
          </div>

          {earlier.length > 0 && (
            <div className="mt-12">
              <p className="font-sans text-[0.75rem] tracking-[0.16em] text-ivory/55 uppercase">Earlier catalogues</p>
              <ul className="mt-3 grid sm:grid-cols-2 sm:gap-x-8">
                {earlier.map((item, i) => {
                  const row = (
                    <>
                      <span className="relative block h-[4.25rem] w-[3.4rem] shrink-0 shadow-[0_6px_12px_-6px_rgba(0,0,0,.8)]">
                        <Image src={versioned(item.cover!.image!)} alt="" fill sizes="4rem" className="object-cover" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="line-clamp-1 block font-serif text-[1.125rem] leading-snug group-hover:text-gold-pale">{item.title}</span>
                        {item.date && <span className="mt-0.5 block font-sans text-[0.6875rem] tracking-[0.12em] text-ivory/50 uppercase">{item.date}</span>}
                      </span>
                      {item.link && (
                        <span aria-hidden="true" className="text-ivory/50 transition-transform group-hover:translate-x-0.5 group-hover:text-gold-pale">
                          ↗
                        </span>
                      )}
                    </>
                  );
                  return (
                    <li key={`${item.title}-${i}`} className="border-b border-ivory/12">
                      {item.link ? (
                        <a href={item.link} className="group flex items-center gap-4 py-3">
                          {row}
                        </a>
                      ) : (
                        <div className="flex items-center gap-4 py-3">{row}</div>
                      )}
                    </li>
                  );
                })}
              </ul>
              <Link
                href="/auctions/past"
                className="mt-8 inline-flex items-center gap-3 border-b border-ivory/40 pb-1 font-serif text-[1.125rem] hover:border-ivory"
              >
                All past auctions <span aria-hidden="true">→</span>
              </Link>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
