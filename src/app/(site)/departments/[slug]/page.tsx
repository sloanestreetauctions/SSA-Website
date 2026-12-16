import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Breadcrumbs } from "@/components/ui/Editorial";
import { pageTitle, serifText } from "@/components/ui/type";
import { department, departmentLots, departmentPath, departments } from "@/lib/departments";
import { pageMetadata } from "@/lib/page-metadata";
import { getSales } from "@/lib/sales";
import { formatSaleDate, formatShortDate } from "@/lib/format";
import { personAnchor } from "@/content";
import { versioned } from "@/lib/photo-version";
import photoSizes from "@/content/photo-sizes.json";

const measured = photoSizes as Record<string, { width: number; height: number } | undefined>;

export function generateStaticParams() {
  return departments().map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const d = department(slug);
  if (!d) return {};
  return pageMetadata(
    departmentPath(slug),
    { title: d.name, description: d.intro },
    `${d.name} sold at Sloane Street Auctions in Chelsea, London.`,
  );
}


/** Splits lots into rows whose pictures share one height (widths follow each picture's shape), like a hung wall. */
function hangRows<T extends { ratio: number }>(lots: T[], perRow: number): T[][] {
  const rows: T[][] = [];
  let row: T[] = [];
  let sum = 0;
  for (const lot of lots) {
    const r = Math.min(Math.max(lot.ratio, 0.55), 1.7);
    if (row.length && sum + r > perRow * 1.18) {
      rows.push(row);
      row = [];
      sum = 0;
    }
    row.push(lot);
    sum += r;
  }
  if (row.length) rows.push(row);
  return rows;
}

/** The chosen look: the saleroom picture at the top and the lots hung on a stone wall. ("hero", "wall" and "grid" were the alternatives tried.) */
const VARIANT: string = "both";

const Arrow = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24" className="size-[1.1em]" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="M4 12h15m-5-5 5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/**
 * A DEPARTMENT PAGE — opened from its box in “What we sell” on the homepage.
 * The department's introduction and saleroom picture, then a gallery wall of
 * lots sold in that field (from Sale highlights, the Past results archive and
 * the box's own pictures), then an invitation to consign.
 */
export default async function DepartmentPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const d = department(slug);
  // Old addresses from the previous website (/departments/<something else>) still land somewhere useful.
  if (!d) redirect("/auctions");
  const lots = departmentLots(slug).map((lot) => {
    const size = measured[lot.image];
    return { ...lot, ratio: size ? size.width / size.height : 1 };
  });
  const others = departments().filter((o) => o.slug !== slug);
  const { nextConsignment: nextSale } = await getSales();
  const priceOf = (p: string | null) => Number((p ?? "").replace(/[^\d]/g, "")) || 0;
  const byPrice = [...lots].sort((a, b) => priceOf(b.price) - priceOf(a.price));
  const top = byPrice[0];
  const runnersUp = byPrice.slice(1, 4);
  const featured = new Set([top, ...runnersUp].filter(Boolean).map((l) => l.image));
  const years = lots.map((l) => l.year).filter(Boolean).sort();
  const firstYear = years[0] ?? null;
  // The rest, one chapter per year, newest first.
  const chapters = new Map<string, typeof lots>();
  for (const lot of lots) {
    if (featured.has(lot.image)) continue;
    const key = lot.year ?? "More results";
    chapters.set(key, [...(chapters.get(key) ?? []), lot]);
  }
  const allChapters = [...chapters.entries()].sort(([a], [b]) => (a === "More results" ? 1 : b === "More results" ? -1 : b.localeCompare(a)));
  // The two most recent years are open; earlier years fold away behind a button.
  const chapterList = allChapters.slice(0, 2);
  const earlier = allChapters.slice(2);
  const earlierCount = earlier.reduce((n, [, g]) => n + g.length, 0);

  return (
    <>
      {(VARIANT === "hero" || VARIANT === "both") && d.room ? (
        <>
          <div className="relative h-[50vh] min-h-[20rem] w-full overflow-hidden bg-navy-deep md:h-[70vh] md:max-h-[44rem]">
            <Image src={versioned(d.room.image)} alt={d.room.alt} fill priority sizes="100vw" className="object-cover" />
            <span aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(to_top,rgba(5,19,39,.88)_0%,rgba(5,19,39,.45)_35%,transparent_65%)]" />
            <div className="shell absolute inset-x-0 bottom-0 pb-10 text-ivory md:pb-14">
              <p className="type-eyebrow mb-4 text-gold-pale">Our specialists</p>
              <h1 className="font-serif text-[2.75rem] leading-[1.02] font-[340] [font-variation-settings:'opsz'_72] md:text-[5rem]">{d.name}</h1>
            </div>
          </div>
          <div className="shell pt-6">
            <Breadcrumbs items={[{ label: "What we sell", href: "/#departments-title" }, { label: d.name }]} />
            <div className="mt-8 grid gap-10 pb-6 md:grid-cols-12 md:items-end md:gap-8">
              {d.intro && (
                <p className={`${serifText} text-[1.375rem] leading-[1.5] text-ink-soft md:col-span-7 md:text-[1.5rem]`}>{d.intro}</p>
              )}
              <dl className="grid grid-cols-3 gap-4 border-t border-line pt-5 md:col-span-4 md:col-start-9 md:border-t-0 md:border-l md:pt-0 md:pl-8">
                {[
                  ["Results shown", String(lots.length)],
                  ["Top price", top?.price ?? ""],
                  ["Selling since", firstYear ?? ""],
                ].map(([label, value]) => (
                  <div key={label}>
                    <dt className="type-label text-ink-soft">{label}</dt>
                    <dd className="mt-2 font-serif text-[1.5rem] leading-none font-[360] text-navy-deep [font-variation-settings:'opsz'_36] md:text-[1.75rem]">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </>
      ) : (
      <div className="shell pt-8">
        <Breadcrumbs items={[{ label: "What we sell", href: "/#departments-title" }, { label: d.name }]} />
        <div className="mt-8 grid gap-6 pb-10 md:grid-cols-12 md:items-end md:pb-14">
          <div className="md:col-span-7">
            <p className="type-eyebrow mb-4 text-ink-soft">Our specialists</p>
            <h1 className={pageTitle}>{d.name}</h1>
          </div>
          {d.intro && (
            <p className={`${serifText} text-[1.25rem] leading-[1.5] text-ink-soft md:col-span-5`}>{d.intro}</p>
          )}
        </div>
      </div>

      )}
      {top && (
        <section aria-labelledby="best-title" className="shell pt-10 pb-16 md:pt-14 md:pb-24">
          <h2 id="best-title" className="type-eyebrow mb-8 text-ink-soft md:mb-10">Our best results</h2>
          <div className="grid gap-10 md:grid-cols-12 md:items-center md:gap-12">
            <div className="md:col-span-7">
              <div className="flex items-center justify-center bg-[#e6dfd3] px-8 py-10 md:min-h-[34rem] md:px-14 md:py-14">
                <div className="w-full" style={{ maxWidth: `min(100%, ${Math.round(30 * Math.min(Math.max(top.ratio, 0.55), 2.2))}rem)` }}>
                  <HungLot lot={top} bare />
                </div>
              </div>
            </div>
            <div className="md:col-span-5">
              <p className="type-label text-gold-ink">Top price in this department</p>
              {top.maker && <p className="mt-5 font-sans text-[0.8125rem] tracking-[0.14em] text-ink-soft uppercase">{top.maker}</p>}
              {top.title && <h3 className="mt-2 font-serif text-[2rem] leading-[1.12] font-[360] [font-variation-settings:'opsz'_60] md:text-[2.5rem]">{top.title}</h3>}
              <p className="mt-6 font-serif text-[2.5rem] leading-none font-[340] text-gold-ink [font-variation-settings:'opsz'_72] md:text-[3.25rem]">
                <span className="sr-only">Sold for </span>
                {top.price}
              </p>
              {(top.sale || top.year) && <p className="mt-3 text-[0.9375rem] text-ink-soft">{[top.sale, top.year && !top.sale?.includes(top.year) ? top.year : null].filter(Boolean).join(", ")}</p>}
              {top.link && (
                <a href={top.link} className="mt-8 inline-flex items-center gap-3 border-b border-ink/30 pb-1 font-serif text-[1.0625rem] hover:border-ink">
                  See the lot <Arrow />
                </a>
              )}
            </div>
          </div>
          {runnersUp.length > 0 && (
            <ul className="mt-14 grid grid-cols-2 gap-x-6 gap-y-10 md:mt-20 md:grid-cols-3 md:gap-x-10">
              {runnersUp.map((lot) => (
                <li key={lot.image} className="last:max-md:hidden">
                  <FramedLot lot={lot} />
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {d.specialists.length > 0 && (
        <section aria-labelledby="specialists-title" className="shell pb-16 md:pb-24">
          <div className="grid gap-10 border-t border-line pt-12 md:grid-cols-12 md:gap-8 md:pt-16">
            <div className="md:col-span-4">
              <p className="type-eyebrow mb-4 text-ink-soft">{d.specialists.length === 1 ? "Your specialist" : "Your specialists"}</p>
              <h2 id="specialists-title" className="font-serif text-[2rem] leading-[1.1] font-[360] [font-variation-settings:'opsz'_60] md:text-[2.5rem]">
                {d.specialists.length === 1 ? "Talk to the person who knows" : "Talk to the people who know"}
              </h2>
            </div>
            <ul className={`grid gap-8 sm:grid-cols-2 md:col-span-8 md:col-start-5 ${d.specialists.length >= 3 ? "lg:grid-cols-3" : ""}`}>
              {d.specialists.map((p) => (
                <li key={p.name} className="flex gap-5 sm:flex-col sm:gap-0">
                  <Link href={`/about/team#${personAnchor(p.name)}`} className="group block shrink-0">
                    <div className="relative aspect-[4/5] w-28 overflow-hidden bg-stone sm:w-full sm:max-w-[16rem]">
                      {p.photo && (
                        <Image
                          src={versioned(p.photo.image)}
                          alt={p.photo.alt}
                          fill
                          sizes="(min-width: 640px) 16rem, 7rem"
                          className="object-cover transition-transform duration-[900ms] ease-(--ease-gallery) group-hover:scale-[1.03] motion-reduce:transition-none"
                        />
                      )}
                    </div>
                  </Link>
                  <div className="sm:mt-5">
                    <h3 className="font-serif text-[1.375rem] leading-tight font-[380] [font-variation-settings:'opsz'_36]">{p.name}</h3>
                    {p.role && <p className="mt-1 text-[0.875rem] leading-snug text-ink-soft">{p.role.split("|")[0].trim()}</p>}
                    {p.note && <p className="mt-2 font-serif text-[1rem] text-gold-ink italic">{p.note}</p>}
                    <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
                      {p.button && (
                        <Link
                          href={p.button.href}
                          className="inline-flex min-h-12 items-center gap-3 bg-navy-deep px-6 font-serif text-[1.0625rem] text-ivory transition-colors [font-variation-settings:'opsz'_18] hover:bg-navy"
                        >
                          {p.button.label} <Arrow />
                        </Link>
                      )}
                      <a
                        href={`mailto:${p.email ?? "info@sloanestreetauctions.com"}?subject=${encodeURIComponent(`Valuation enquiry: ${d.name}`)}`}
                        className="inline-flex items-center gap-2 border-b border-ink/30 pb-0.5 text-[0.9375rem] hover:border-ink"
                      >
                        Email {p.name.split(" ")[0]}
                      </a>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section aria-labelledby="sold-title" className="bg-[#e6dfd3] py-16 md:py-24">
        <div className="shell">
          <div className="mb-8 flex flex-wrap items-baseline justify-end gap-x-8 gap-y-2 md:mb-10">
            <h2 id="sold-title" className="sr-only">
              Results by year
            </h2>
            <nav aria-label="Jump to a year" className="flex flex-wrap gap-x-5 gap-y-2">
              {chapterList.map(([year]) => (
                <a key={year} href={`#year-${year.replace(/\W+/g, "-")}`} className="type-label text-ink-soft hover:text-navy">
                  {year}
                </a>
              ))}
              {earlier.length > 0 && (
                <a href="#earlier-years" className="type-label text-ink-soft hover:text-navy">
                  Earlier
                </a>
              )}
            </nav>
          </div>
          {chapterList.map(([year, group]) => (
            <Chapter key={year} year={year} group={group} />
          ))}
          {earlier.length > 0 && (
            <details id="earlier-years" className="group/earlier scroll-mt-28 border-t border-[#cfc4b2]">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-10 [&::-webkit-details-marker]:hidden">
                <span>
                  <span className="block font-serif text-[1.75rem] leading-tight font-[360] text-navy-deep [font-variation-settings:'opsz'_48] md:text-[2.25rem]">
                    {earlier[earlier.length - 1][0] === "More results" ? `${earlier[0][0]} and earlier` : `${earlier[earlier.length - 1][0]}–${earlier[0][0]}`}
                  </span>
                  <span className="type-label mt-2 block text-ink-soft">{earlierCount} more results</span>
                </span>
                <span className="inline-flex min-h-12 items-center gap-3 border border-navy-deep/30 px-6 font-serif text-[1.0625rem] text-navy-deep transition-colors group-open/earlier:hidden hover:bg-navy-deep hover:text-ivory">
                  Show earlier years
                </span>
                <span className="hidden min-h-12 items-center gap-3 px-6 font-serif text-[1.0625rem] text-ink-soft group-open/earlier:inline-flex">Hide</span>
              </summary>
              {earlier.map(([year, group]) => (
                <Chapter key={year} year={year} group={group} />
              ))}
            </details>
          )}
        </div>
      </section>

      <section className="theme-dark bg-navy-deep text-ivory">
        <div className="shell grid gap-8 py-14 md:grid-cols-12 md:items-center md:py-20">
          <div className="md:col-span-7">
            <p className="type-eyebrow mb-4 text-gold-pale">{nextSale ? "Now consigning" : "Selling?"}</p>
            <h2 className="font-serif text-[2rem] leading-[1.1] font-[360] [font-variation-settings:'opsz'_60] md:text-[2.75rem]">
              {nextSale ? nextSale.title : "Have something like these?"}
            </h2>
            {nextSale?.date && nextSale.consignmentDeadline ? (
              <dl className="mt-6 flex flex-wrap gap-x-10 gap-y-4">
                <div>
                  <dt className="type-label text-ivory/60">Sale</dt>
                  <dd className="mt-1 font-serif text-[1.25rem]">{formatSaleDate(nextSale.date)}</dd>
                </div>
                <div>
                  <dt className="type-label text-ivory/60">Consign by</dt>
                  <dd className="mt-1 font-serif text-[1.25rem] text-gold-pale">{formatShortDate(nextSale.consignmentDeadline, nextSale.consignmentDeadline.slice(0, 4) !== nextSale.date.slice(0, 4))}</dd>
                </div>
              </dl>
            ) : (
              <p className={`${serifText} mt-4 max-w-[34rem] text-[1.125rem] leading-[1.5] text-ivory/75`}>
                Our specialists give free, no-obligation valuations. Send us a few photographs and we will be in touch.
              </p>
            )}
          </div>
          <div className="flex flex-col gap-4 md:col-span-4 md:col-start-9 md:items-end">
            <Link
              href="/valuation"
              className="group inline-flex min-h-14 items-center gap-4 bg-ivory px-8 font-serif text-[1.125rem] text-navy-deep transition-colors [font-variation-settings:'opsz'_18] hover:bg-gold-pale"
            >
              Request a free valuation <Arrow />
            </Link>
            <Link href="/auctions" className="inline-flex items-center gap-3 border-b border-ivory/40 pb-1 font-serif text-[1.0625rem] hover:border-ivory">
              See our upcoming auctions <Arrow />
            </Link>
          </div>
        </div>
      </section>

      <nav aria-labelledby="other-departments" className="shell py-12 md:py-16">
        <h2 id="other-departments" className="type-eyebrow mb-5 text-ink-soft">
          Our other departments
        </h2>
        <ul className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
          {others.map((o) => (
            <li key={o.slug} className="border-b border-line">
              <Link
                href={departmentPath(o.slug)}
                className="group flex min-h-14 items-center justify-between gap-4 py-3 font-serif text-[1.1875rem] [font-variation-settings:'opsz'_36] hover:text-navy"
              >
                {o.name}
                <span className="text-ink-soft transition-transform duration-300 group-hover:translate-x-1 group-hover:text-navy">
                  <Arrow />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}

type ShownLot = ReturnType<typeof departmentLots>[number] & { ratio: number };

/** One lot on the wall: the picture at its true shape with a soft shadow (none for cut-out objects), caption beneath. */
function HungLot({ lot, bare = false }: { lot: ShownLot; bare?: boolean }) {
  // True shape (only extreme shapes are trimmed), so a long sword stays whole and simply hangs lower.
  const r = Math.min(Math.max(lot.ratio, 0.55), 4);
  const body = (
    <>
      <div
        className="relative w-full transition-transform duration-[900ms] ease-(--ease-gallery) group-hover:-translate-y-1 motion-reduce:transition-none"
        style={{
          aspectRatio: `${r}`,
          boxShadow: lot.cutout ? undefined : "0 18px 30px -14px rgba(50,38,25,.45), 0 2px 6px rgba(50,38,25,.14)",
        }}
      >
        <Image
          src={versioned(lot.image)}
          alt={lot.alt}
          fill
          sizes="(min-width: 1024px) 30vw, (min-width: 768px) 40vw, 45vw"
          className={lot.cutout ? "object-contain" : "object-cover"}
          style={lot.cutout ? { filter: "drop-shadow(0 10px 8px rgba(60,45,30,.2))" } : undefined}
        />
      </div>
      {!bare && <div className={`${serifText} mt-4`}>
        {lot.maker && <p className="line-clamp-1 font-sans text-[0.6875rem] tracking-[0.14em] text-ink-soft uppercase">{lot.maker}</p>}
        {lot.title && <h3 className="mt-1 line-clamp-2 text-[1.0625rem] leading-snug [font-variation-settings:'opsz'_36]">{lot.title}</h3>}
        <p className="mt-1 flex flex-wrap items-baseline gap-x-3 text-[0.8125rem] text-ink-soft">
          {lot.price && (
            <span className="font-serif text-[1.125rem] text-gold-ink">
              <span className="sr-only">Sold for </span>
              {lot.price}
            </span>
          )}
          {(lot.sale || lot.year) && <span className="line-clamp-1 font-sans text-[0.75rem]">{lot.year && !lot.sale?.includes(lot.year) ? `${lot.sale ? `${lot.sale}, ` : ""}${lot.year}` : lot.sale}</span>}
        </p>
      </div>}
    </>
  );
  return lot.link ? (
    <a href={lot.link} className="group block">
      {body}
    </a>
  ) : (
    <div className="group">{body}</div>
  );
}

/** A runner-up result: the picture centred in a stone mount of one shape, so three sit level, with a fuller caption. */
function FramedLot({ lot }: { lot: ShownLot }) {
  const body = (
    <>
      <div className="relative aspect-[4/5] bg-[#e6dfd3]">
        <div className="absolute inset-[13%] flex items-center justify-center [container-type:size]">
          <div
            className="relative transition-transform duration-[900ms] ease-(--ease-gallery) group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
            style={{
              aspectRatio: `${lot.ratio}`,
              width: `min(100cqw, calc(100cqh * ${lot.ratio}))`,
              boxShadow: lot.cutout ? undefined : "0 18px 30px -14px rgba(50,38,25,.45), 0 2px 6px rgba(50,38,25,.14)",
            }}
          >
            <Image
              src={versioned(lot.image)}
              alt={lot.alt}
              fill
              sizes="(min-width: 768px) 30vw, 45vw"
              className="object-contain"
              style={lot.cutout ? { filter: "drop-shadow(0 10px 8px rgba(60,45,30,.2))" } : undefined}
            />
          </div>
        </div>
      </div>
      <div className={`${serifText} mt-5`}>
        {lot.maker && <p className="line-clamp-1 font-sans text-[0.6875rem] tracking-[0.14em] text-ink-soft uppercase md:text-[0.75rem]">{lot.maker}</p>}
        {lot.title && <h3 className="mt-1.5 line-clamp-2 text-[1.125rem] leading-snug [font-variation-settings:'opsz'_36] md:text-[1.3125rem]">{lot.title}</h3>}
        {lot.price && (
          <p className="mt-2 text-[1.375rem] text-gold-ink md:text-[1.625rem]">
            <span className="sr-only">Sold for </span>
            {lot.price}
          </p>
        )}
        {(lot.sale || lot.year) && <p className="mt-1 line-clamp-1 font-sans text-[0.75rem] text-ink-soft">{[lot.sale, lot.year && !lot.sale?.includes(lot.year) ? lot.year : null].filter(Boolean).join(", ")}</p>}
      </div>
    </>
  );
  return lot.link ? (
    <a href={lot.link} className="group block">
      {body}
    </a>
  ) : (
    <div className="group">{body}</div>
  );
}

/** One year of results on the stone wall: the year large on the left, the lots hung to its right. */
function Chapter({ year, group }: { year: string; group: ShownLot[] }) {
  return (
            <div id={`year-${year.replace(/\W+/g, "-")}`} className="scroll-mt-28 border-t border-[#cfc4b2] py-12 md:grid md:grid-cols-12 md:gap-8 md:py-16">
      <div className="mb-8 md:col-span-2 md:mb-0">
        <div className="md:sticky md:top-32">
          <h3 className="font-serif text-[2.75rem] leading-none font-[300] text-navy-deep [font-variation-settings:'opsz'_72] md:text-[3.5rem]">{year}</h3>
          <p className="type-label mt-3 text-ink-soft">{group.length} {group.length === 1 ? "lot" : "lots"}</p>
        </div>
      </div>
      <div className="md:col-span-10">
        <ul className="grid grid-cols-2 gap-x-4 gap-y-10 md:hidden">
          {group.map((lot) => (
            <li key={lot.image}><HungLot lot={lot} /></li>
          ))}
        </ul>
        <div className="hidden flex-col gap-14 md:flex">
          {hangRows(group, 3).map((row, r) => {
            const used = row.reduce((a, l) => a + Math.min(Math.max(l.ratio, 0.55), 1.7), 0);
            return (
              <ul key={r} className="flex items-end gap-10 lg:gap-12">
                {row.map((lot) => (
                  <li key={lot.image} className="min-w-0" style={{ flex: `${Math.min(Math.max(lot.ratio, 0.55), 1.7)} 1 0%` }}>
                    <HungLot lot={lot} />
                  </li>
                ))}
                {used < 2.2 && <li aria-hidden="true" style={{ flex: `${3 - used} 1 0%` }} />}
              </ul>
            );
          })}
        </div>
      </div>
    </div>
  );
}
