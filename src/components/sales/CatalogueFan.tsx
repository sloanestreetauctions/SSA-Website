"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";

export type FanCatalogue = {
  image: string;
  alt: string;
  title: string;
  date?: string | null;
  link?: string | null;
};

const SIDE = 3; // catalogues fanned out on each side of the one in the centre
const STEP = 7; // degrees between neighbouring catalogues

/**
 * The fanned pile of catalogues as a carousel: the chosen catalogue stands
 * upright in the centre, raised above the rest, with its sale and date below;
 * the others fan out behind it on both sides. The arrows (or a click on a
 * catalogue at the side) turn the fan, bringing the next one to the centre;
 * clicking the one in the centre opens it.
 */
export function CatalogueFan({
  items,
  children,
}: {
  items: FanCatalogue[];
  children: ReactNode;
}) {
  const [active, setActive] = useState(0);
  const total = items.length;
  const turn = (by: number) => setActive((a) => (a + by + total) % total);

  // Each catalogue's place in the fan relative to the centre: 0 in the centre, negative to the left (newer), positive to the right (older).
  const place = (i: number) => {
    let d = i - active;
    if (d > total / 2) d -= total;
    if (d < -total / 2) d += total;
    return d;
  };
  const current = items[active];

  const button =
    "inline-flex size-12 items-center justify-center border border-ivory/35 text-ivory transition-colors hover:border-ivory";

  return (
    <div className="grid items-center gap-4 md:grid-cols-12 md:gap-8">
      <div className="md:col-span-4">
        {children}
        <div className="mt-10 flex items-center gap-4">
          <div className="flex gap-2">
            <button
              type="button"
              className={button}
              onClick={() => turn(-1)}
              aria-label="Newer catalogue"
            >
              <Chevron direction="left" />
            </button>
            <button
              type="button"
              className={button}
              onClick={() => turn(1)}
              aria-label="Older catalogue"
            >
              <Chevron direction="right" />
            </button>
          </div>
          <p
            aria-live="polite"
            className="font-sans text-[0.75rem] tracking-[0.16em] text-ivory/55 uppercase"
          >
            {active + 1} of {total}
            <span className="sr-only">: {current.title}</span>
          </p>
        </div>
      </div>

      <div className="md:col-span-8">
        <ul
          aria-label="Catalogues"
          className="relative mx-auto h-[19rem] w-full max-w-[54rem] [--k:0.8] sm:h-[29rem] sm:[--k:1] md:h-[33rem]"
        >
          {items.map((item, i) => {
            const d = place(i);
            const shown = Math.abs(d) <= SIDE;
            const centre = d === 0;
            const label = `${item.title}${item.date ? `, ${item.date}` : ""}`;
            const card = (
              <span
                className={`relative block aspect-[595/742] shadow-[0_24px_40px_-18px_rgba(0,0,0,.85),0_4px_10px_-4px_rgba(0,0,0,.5)] transition-[translate,scale] duration-700 ease-(--ease-gallery) motion-reduce:transition-none ${
                  centre
                    ? "-translate-y-[14%] scale-[1.08]"
                    : "group-hover:-translate-y-[6%]"
                }`}
              >
                <Image
                  src={item.image}
                  alt={item.alt}
                  fill
                  sizes="(min-width: 768px) 20rem, 40vw"
                  className="object-cover"
                />
                <span
                  aria-hidden="true"
                  className="absolute inset-y-0 left-0 w-[5%] bg-[linear-gradient(90deg,rgba(0,0,0,.3),transparent)]"
                />
                {!centre && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 bg-navy-deep/25 transition-opacity duration-500 group-hover:opacity-0"
                  />
                )}
              </span>
            );
            return (
              <li
                key={i}
                aria-hidden={!shown}
                className="absolute bottom-[10%] left-1/2 w-[40%] max-w-[19rem] origin-[50%_190%] transition-[transform,opacity] duration-700 ease-(--ease-gallery) motion-reduce:transition-none sm:w-[40%]"
                style={{
                  transform: `translateX(-50%) rotate(calc(${d * STEP}deg * var(--k)))`,
                  zIndex: 20 - Math.abs(d) * 2 + (d < 0 ? 1 : 0),
                  opacity: shown ? 1 : 0,
                  pointerEvents: shown ? "auto" : "none",
                }}
              >
                {centre && item.link ? (
                  <a
                    href={item.link}
                    className="group block outline-offset-4"
                    aria-label={`${label}: read the catalogue`}
                  >
                    {card}
                  </a>
                ) : (
                  <button
                    type="button"
                    tabIndex={shown ? 0 : -1}
                    onClick={() => setActive(i)}
                    className="group block w-full cursor-pointer text-left outline-offset-4"
                    aria-label={centre ? label : `Show ${label}`}
                  >
                    {card}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
        {/* the sale and date of the catalogue in the centre, below the pile */}
        <div aria-hidden="true" className="relative z-30 mt-1 text-center [text-shadow:0_1px_10px_rgba(5,19,39,.95),0_0_3px_rgba(5,19,39,.9)] md:mt-2">
          <p className="font-serif text-[1.1875rem] leading-snug md:text-[1.375rem]">
            {current.title}
          </p>
          {current.date && (
            <p className="mt-1 font-sans text-[0.6875rem] tracking-[0.14em] text-ivory/60 uppercase">
              {current.date}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function Chevron({ direction }: { direction: "left" | "right" }) {
  return (
    <svg
      aria-hidden="true"
      width="18"
      height="18"
      viewBox="0 0 18 18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
    >
      <path d={direction === "left" ? "M11 3L5 9l6 6" : "M7 3l6 6-6 6"} />
    </svg>
  );
}
