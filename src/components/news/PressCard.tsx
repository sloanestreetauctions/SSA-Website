import { NewspaperSketch } from "./NewspaperSketch";
import { serifText } from "@/components/ui/type";

/** Each sketch sits at its own slight angle, and straightens up when pointed at. */
const TILTS = [-2.2, 1.6, -1.1, 2.4, -1.8, 1.1, -2.6, 1.9];

export type PressArticle = { keyword: string; publication: string; headline: string; date?: string | null; link: string };

/** One press article: the newspaper sketch, then publication, date and headline. Opens the article in a new tab. */
export function PressCard({ article: a, index, headingLevel = 2 }: { article: PressArticle; index: number; headingLevel?: 2 | 3 }) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return (
    <a href={a.link} target="_blank" rel="noopener" className="group block outline-offset-8 focus-visible:outline-2 focus-visible:outline-navy">
      <div
        style={{ "--tilt": `${TILTS[index % TILTS.length]}deg` } as React.CSSProperties}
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
        <Heading className={`mt-2 ${serifText} text-[1.125rem] leading-[1.35] text-pretty text-ink transition-colors group-hover:text-navy`}>{a.headline}</Heading>
        <p className="mt-3 inline-flex items-center gap-1.5 font-sans text-[0.75rem] tracking-[0.16em] text-ink uppercase underline decoration-ink/30 underline-offset-4 group-hover:decoration-navy">
          Read the article
          <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
            ↗
          </span>
          <span className="sr-only">(opens in a new tab)</span>
        </p>
      </div>
    </a>
  );
}
