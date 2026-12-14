"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";

export type FanCatalogue = { image: string; alt: string; title: string; date?: string | null; link?: string | null };

const SHOWN = 7; // catalogues in the fan at once
const SPREAD = 36; // degrees from the back catalogue to the front one

/**
 * The fanned pile of catalogues, centred beside the section's words, with
 * arrows under the words to work through the pile: "next" brings the next
 * (older) catalogue to the top and the fan shifts along, "previous" goes back.
 * Hovering over a catalogue lifts it out with its sale and date.
 */
export function CatalogueFan({ items, children }: { items: FanCatalogue[]; children: ReactNode }) {
  const [top, setTop] = useState(0);
  const total = items.length;
  // The catalogues in the fan, back (left) to front (right): the one on top comes last.
  const shown = items.map((item, index) => ({ item, index })).slice(top, top + SHOWN).reverse();
  const n = shown.length;
  const step = n > 1 ? SPREAD / (n - 1) : 0;
  const current = items[top];

  const button =
    "inline-flex size-12 items-center justify-center border border-ivory/35 text-ivory transition-colors hover:border-ivory disabled:cursor-default disabled:opacity-30 disabled:hover:border-ivory/35";

  return (
    <div className="grid items-center gap-4 md:grid-cols-12 md:gap-8">
      <div className="md:col-span-4">
        {children}
        {/* the arrows, and where you are in the pile */}
        <div className="mt-10 flex items-center gap-4">
          <div className="flex gap-2">
            <button type="button" className={button} onClick={() => setTop((t) => Math.max(0, t - 1))} disabled={top === 0} aria-label="Newer catalogue">
              <Chevron direction="left" />
            </button>
            <button type="button" className={button} onClick={() => setTop((t) => Math.min(total - 1, t + 1))} disabled={top >= total - 1} aria-label="Older catalogue">
              <Chevron direction="right" />
            </button>
          </div>
          <p aria-live="polite" className="font-sans text-[0.75rem] tracking-[0.16em] text-ivory/55 uppercase">
            {top + 1} of {total}
            <span className="sr-only">: {current.title}</span>
          </p>
        </div>
      </div>
      <ul
        aria-label="Catalogues"
        className="relative mx-auto md:col-span-8 h-[16rem] w-full max-w-[44rem] [--k:0.85] sm:h-[28rem] sm:[--k:1] md:h-[33rem]"
      >
        {shown.map(({ item, index }, p) => {
          const angle = n > 1 ? -SPREAD / 2 + p * step : 0;
          const label = `${item.title}${item.date ? `, ${item.date}` : ""}`;
          const card = (
            <span className="relative block aspect-[595/742] shadow-[0_24px_40px_-18px_rgba(0,0,0,.85),0_4px_10px_-4px_rgba(0,0,0,.5)] transition-[translate,scale,rotate] duration-500 ease-(--ease-gallery) group-hover:-translate-y-[18%] group-hover:scale-[1.06] group-hover:[rotate:var(--a)] group-focus-visible:-translate-y-[18%] group-focus-visible:scale-[1.06] group-focus-visible:[rotate:var(--a)] motion-reduce:transition-none">
              <Image src={item.image} alt={item.alt} fill sizes="(min-width: 768px) 15rem, 34vw" className="object-cover" />
              <span aria-hidden="true" className="absolute inset-y-0 left-0 w-[5%] bg-[linear-gradient(90deg,rgba(0,0,0,.3),transparent)]" />
            </span>
          );
          const caption = (
            <span className="pointer-events-none absolute inset-x-[-20%] top-full mt-2 hidden text-center opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-hover:[rotate:var(--a)] group-focus-visible:opacity-100 group-focus-visible:[rotate:var(--a)] md:block">
              <span className="block font-serif text-[1.0625rem] leading-snug">{item.title}</span>
              {item.date && <span className="mt-0.5 block font-sans text-[0.6875rem] tracking-[0.12em] text-ivory/60 uppercase">{item.date}</span>}
            </span>
          );
          return (
            <li
              key={index}
              className="absolute bottom-[14%] left-1/2 z-[var(--z)] w-[34%] max-w-[15rem] origin-[50%_190%] transition-transform duration-700 ease-(--ease-gallery) hover:z-50 focus-within:z-50 motion-reduce:transition-none sm:w-[38%]"
              style={{ transform: `translateX(-50%) rotate(calc(${angle}deg * var(--k)))`, ["--z" as string]: p + 1, ["--a" as string]: `calc(${-angle}deg * var(--k))` }}
            >
              {item.link ? (
                <a href={item.link} className="group relative block outline-none" aria-label={`${label}: read the catalogue`}>
                  {card}
                  {caption}
                </a>
              ) : (
                <span className="group relative block" aria-label={label}>
                  {card}
                  {caption}
                </span>
              )}
            </li>
          );
        })}
      </ul>

    </div>
  );
}

function Chevron({ direction }: { direction: "left" | "right" }) {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.3">
      <path d={direction === "left" ? "M11 3L5 9l6 6" : "M7 3l6 6-6 6"} />
    </svg>
  );
}
