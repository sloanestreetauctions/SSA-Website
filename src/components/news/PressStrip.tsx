import Link from "next/link";
import { Arrow } from "@/components/ui/Button";
import { isPageOn, newsPage } from "@/content";
import { PressCard } from "./PressCard";

/**
 * IN THE PRESS — the four latest articles from the News page, as newspaper
 * sketches, with a link to the rest. Shown on the homepage while the News page
 * is switched on and has articles.
 */
export function PressStrip() {
  const articles = (newsPage.articles ?? []).slice(0, 4);
  if (!isPageOn("/about/news") || articles.length === 0) return null;
  return (
    <section aria-labelledby="press-title" className="border-t border-line">
      <div className="shell py-14 md:py-[4.5rem]">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="type-eyebrow text-ink-soft">{newsPage.eyebrow || "In the press"}</p>
            <h2 id="press-title" className="mt-3 font-serif text-[2.25rem] leading-tight font-[380] [font-variation-settings:'opsz'_60] md:text-[3.25rem]">
              As reported in
            </h2>
          </div>
          <Link href="/about/news" className="group inline-flex shrink-0 items-center gap-3 border-b border-ink/40 pb-0.5 font-serif text-[1.25rem] [font-variation-settings:'opsz'_18] hover:border-ink">
            All the news <Arrow />
          </Link>
        </div>
        <ul className="mt-12 grid grid-cols-2 gap-x-6 gap-y-12 md:grid-cols-4 md:gap-x-10">
          {articles.map((a, i) => (
            <li key={`${a.link}-${i}`}>
              <PressCard article={a} index={i} headingLevel={3} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
