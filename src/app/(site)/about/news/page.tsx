import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PressCard } from "@/components/news/PressCard";
import { Breadcrumbs } from "@/components/ui/Editorial";
import { serifText } from "@/components/ui/type";
import { isPageOn, newsPage as c, paragraphs } from "@/content";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata: Metadata = pageMetadata("/about/news", c.seo, "Sloane Street Auctions in the press: sales, discoveries and stories from our Chelsea saleroom.");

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
              <PressCard article={a} index={i} />
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
