import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { NewspaperSketch } from "@/components/news/NewspaperSketch";
import { Breadcrumbs } from "@/components/ui/Editorial";
import { serifText } from "@/components/ui/type";
import { isPageOn, newsPage as c, paragraphs } from "@/content";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata: Metadata = pageMetadata("/about/news", c.seo, "Sloane Street Auctions in the press: sales, discoveries and stories from our Chelsea saleroom.");

/** Each sketch sits at its own slight angle, and straightens up when pointed at. */
const TILTS = [-2.2, 1.6, -1.1, 2.4, -1.8, 1.1, -2.6, 1.9];

/**
 * NEWS — articles about the house in the press, each drawn as a little pen
 * sketch of a newspaper with a keyword as its headline. Clicking one opens the
 * article on the publication's own site. Articles are added in the editor
 * (Pages → News); the page appears under About once there is at least one.
 */
export default function NewsPage() {
  if (!isPageOn("/about/news")) notFound();
  const articles = c.articles ?? [];

  return (
    <>
      <div className="shell pt-8">
        <Breadcrumbs items={[{ label: "About", href: "/about" }, { label: c.title }]} />
        {c.eyebrow && <p className="type-eyebrow mt-10 text-ink-soft">{c.eyebrow}</p>}
        <h1
          className={`${c.eyebrow ? "mt-4" : "mt-10"} font-serif text-[3rem] leading-[1.02] font-[350] tracking-[-0.02em] text-navy [font-variation-settings:'opsz'_72] md:text-[4.25rem] xl:text-[5rem]`}
        >
          {c.title}
        </h1>
        {c.intro && (
          <div className={`mt-5 max-w-[46rem] space-y-4 ${serifText} text-[1.3125rem] leading-[1.5] text-ink-soft`}>
            {paragraphs(c.intro).map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        )}
      </div>

      <section aria-label="Articles" className="shell pt-12 pb-20 md:pt-16 md:pb-24">
        <ul className="grid grid-cols-2 gap-x-6 gap-y-14 md:grid-cols-3 md:gap-x-10 md:gap-y-16 xl:grid-cols-4">
          {articles.map((a, i) => (
            <li key={`${a.link}-${i}`}>
              <a
                href={a.link}
                target="_blank"
                rel="noopener"
                className="group block outline-offset-8 focus-visible:outline-2 focus-visible:outline-navy"
              >
                <div
                  style={{ "--tilt": `${TILTS[i % TILTS.length]}deg` } as React.CSSProperties}
                  className="mx-auto max-w-[15rem] rotate-(--tilt) transition-[rotate,translate,filter] duration-500 ease-(--ease-gallery) [filter:drop-shadow(0_6px_10px_rgb(10_25_47/0.08))] group-hover:-translate-y-1.5 group-hover:rotate-0 group-hover:[filter:drop-shadow(0_16px_22px_rgb(10_25_47/0.16))] group-focus-visible:rotate-0 motion-reduce:transition-none"
                >
                  <NewspaperSketch publication={a.publication} keyword={a.keyword} date={a.date} />
                </div>
                <div className="mx-auto mt-6 max-w-[15rem]">
                  <p className="font-sans text-[0.75rem] tracking-[0.16em] text-ink-soft uppercase">
                    {a.publication}
                    {a.date && (
                      <>
                        <span aria-hidden="true" className="mx-1.5 text-gold">
                          ·
                        </span>
                        {a.date}
                      </>
                    )}
                  </p>
                  <h2 className={`mt-2 ${serifText} text-[1.125rem] leading-[1.35] text-ink text-pretty transition-colors group-hover:text-navy`}>
                    {a.headline}
                  </h2>
                  <p className="mt-3 inline-flex items-center gap-1.5 font-sans text-[0.75rem] tracking-[0.16em] text-ink uppercase underline decoration-ink/30 underline-offset-4 group-hover:decoration-navy">
                    Read the article
                    <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                      ↗
                    </span>
                    <span className="sr-only">(opens in a new tab)</span>
                  </p>
                </div>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
