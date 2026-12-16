import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Breadcrumbs } from "@/components/ui/Editorial";
import { pageTitle, serifText } from "@/components/ui/type";
import { department, departmentLots, departmentPath, departments } from "@/lib/departments";
import { pageMetadata } from "@/lib/page-metadata";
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

  return (
    <>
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

      <section aria-labelledby="sold-title" className="shell pb-16 md:pb-24">
        <div className="mb-8 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2 border-t border-line pt-8 md:mb-10">
          <h2 id="sold-title" className="font-serif text-[1.75rem] leading-tight font-[380] [font-variation-settings:'opsz'_36] md:text-[2.25rem]">
            Sold at Sloane Street Auctions
          </h2>
          <p className="type-label text-ink-soft">{lots.length} recent results</p>
        </div>
        <ul className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 md:gap-y-14 lg:grid-cols-4">
          {lots.map((lot) => {
            const body = (
              <>
                <div
                  className="relative aspect-[4/5] overflow-hidden"
                  style={{ background: "radial-gradient(ellipse 85% 75% at 50% 42%, #efebe4 0%, #e3dccf 60%, #d6cebf 100%)" }}
                >
                  <div className="absolute inset-[12%] flex items-center justify-center [container-type:size]">
                    <div
                      className="relative transition-transform duration-[900ms] ease-(--ease-gallery) group-hover:scale-[1.05] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                      style={{
                        aspectRatio: `${lot.ratio}`,
                        width: `min(100cqw, calc(100cqh * ${lot.ratio}))`,
                        boxShadow: lot.cutout ? undefined : "0 16px 26px -12px rgba(50,38,25,.42), 0 2px 6px rgba(50,38,25,.12)",
                      }}
                    >
                      <Image
                        src={versioned(lot.image)}
                        alt={lot.alt}
                        fill
                        sizes="(min-width: 1024px) 22vw, (min-width: 768px) 30vw, 45vw"
                        className="object-contain"
                        style={lot.cutout ? { filter: "drop-shadow(0 10px 8px rgba(60,45,30,.2))" } : undefined}
                      />
                    </div>
                  </div>
                </div>
                <div className={`${serifText} mt-4`}>
                  {lot.maker && <p className="line-clamp-1 font-sans text-[0.6875rem] tracking-[0.14em] text-ink-soft uppercase md:text-[0.75rem]">{lot.maker}</p>}
                  {lot.title && <h3 className="mt-1 line-clamp-3 text-[1.0625rem] leading-snug [font-variation-settings:'opsz'_36] md:text-[1.1875rem]">{lot.title}</h3>}
                  {lot.price && (
                    <p className="mt-1.5 text-[1.125rem] text-gold-ink md:text-[1.25rem]">
                      <span className="sr-only">Sold for </span>
                      {lot.price}
                    </p>
                  )}
                  {(lot.sale || lot.year) && (
                    <p className="mt-1 line-clamp-1 font-sans text-[0.75rem] text-ink-soft">
                      {[lot.sale, lot.year && !lot.sale?.includes(lot.year) ? lot.year : null].filter(Boolean).join(", ")}
                    </p>
                  )}
                </div>
              </>
            );
            return (
              <li key={lot.image}>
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
      </section>

      <section className="theme-dark bg-navy-deep text-ivory">
        <div className="shell grid gap-8 py-14 md:grid-cols-12 md:items-center md:py-20">
          <div className="md:col-span-7">
            <p className="type-eyebrow mb-4 text-gold-pale">Selling?</p>
            <h2 className="font-serif text-[2rem] leading-[1.1] font-[360] [font-variation-settings:'opsz'_60] md:text-[2.75rem]">
              Have something like these?
            </h2>
            <p className={`${serifText} mt-4 max-w-[34rem] text-[1.125rem] leading-[1.5] text-ivory/75`}>
              Our specialists give free, no-obligation valuations. Send us a few photographs and we will be in touch.
            </p>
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
