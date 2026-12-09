"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";

const INTERVAL = 7000;
const REDUCE = "(prefers-reduced-motion: reduce)";
const subscribeReducedMotion = (onChange: () => void) => {
  const mq = window.matchMedia(REDUCE);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
};

/**
 * One slide at a time, fading gently to the next. Advances by itself every few
 * seconds (never for visitors who ask for reduced motion), pauses while the
 * pointer or keyboard focus is on it, and always has a pause button, arrows,
 * keyboard (← →) and swipe. Slides that are not showing are hidden from screen
 * readers and keyboards; the counter says which slide is showing.
 */
export function Slideshow({
  label,
  slides,
  itemName = "lot",
  tone = "light",
}: {
  label: string;
  slides: ReactNode[];
  /** For the buttons, e.g. "Next lot". */
  itemName?: string;
  /** "dark" on a navy band. */
  tone?: "light" | "dark";
}) {
  const count = slides.length;
  const [index, setIndex] = useState(0);
  // Plays by itself unless the visitor asks for reduced motion, or has pressed pause/play.
  const reducedMotion = useSyncExternalStore(subscribeReducedMotion, () => window.matchMedia(REDUCE).matches, () => true);
  const [choice, setChoice] = useState<boolean | null>(null);
  const playing = choice ?? !reducedMotion;
  const [held, setHeld] = useState(false); // pointer over it, or focus inside it
  const touchX = useRef<number | null>(null);

  const go = useCallback((to: number) => setIndex(((to % count) + count) % count), [count]);

  const running = playing && !held && count > 1;
  useEffect(() => {
    if (!running) return;
    const t = window.setTimeout(() => go(index + 1), INTERVAL);
    return () => window.clearTimeout(t);
  }, [running, index, go]);

  const pad = (n: number) => String(n).padStart(2, "0");
  const dark = tone === "dark";
  const button = dark
    ? "inline-flex size-12 items-center justify-center border border-ivory/35 text-ivory transition-colors hover:border-gold-pale hover:text-gold-pale"
    : "inline-flex size-12 items-center justify-center border border-ink/25 text-ink transition-colors hover:border-navy hover:text-navy";

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      onMouseEnter={() => setHeld(true)}
      onMouseLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHeld(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") go(index - 1);
        if (e.key === "ArrowRight") go(index + 1);
      }}
    >
      <div
        className="grid [&>*]:col-start-1 [&>*]:row-start-1"
        onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchX.current === null) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1));
          touchX.current = null;
        }}
      >
        {slides.map((slide, i) => (
          <div
            key={i}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${count}`}
            inert={i !== index}
            className={`transition-[opacity,visibility] duration-[900ms] ease-(--ease-gallery) motion-reduce:transition-none ${
              i === index ? "visible opacity-100" : "invisible opacity-0"
            }`}
          >
            {slide}
          </div>
        ))}
      </div>

      {count > 1 && (
        <div className="mt-8 flex items-center justify-between gap-6 md:mt-10 md:grid md:grid-cols-12 md:gap-x-12">
          <div className="flex min-w-0 flex-1 items-center gap-5 md:col-span-7">
            <p className={`shrink-0 font-sans text-[0.8125rem] tracking-[0.18em] tabular-nums ${dark ? "text-ivory/60" : "text-ink-soft"}`} aria-live={running ? "off" : "polite"}>
              <span className={dark ? "text-ivory" : "text-ink"}>{pad(index + 1)}</span>
              <span className="mx-2 text-gold" aria-hidden="true">/</span>
              <span className="sr-only"> of </span>
              {pad(count)}
            </p>
            {/* Progress: a hairline that fills while each slide shows. */}
            <div className={`relative h-px flex-1 ${dark ? "bg-ivory/20" : "bg-line"}`} aria-hidden="true">
              <div
                key={`${index}-${running}`}
                className={`absolute inset-y-0 left-0 ${dark ? "bg-tan" : "bg-gold-ink"}`}
                style={
                  running
                    ? { animation: `slideshow-progress ${INTERVAL}ms linear forwards` }
                    : { width: `${((index + 1) / count) * 100}%`, transition: "width 600ms" }
                }
              />
            </div>
          </div>
          <div className="flex gap-2 md:col-span-5 md:justify-end">
            <button type="button" className={button} onClick={() => setChoice(!playing)} aria-label={playing ? "Pause the slideshow" : "Play the slideshow"}>
              {playing ? <PauseIcon /> : <PlayIcon />}
            </button>
            <button type="button" className={button} onClick={() => go(index - 1)} aria-label={`Previous ${itemName}`}>
              <Chevron direction="left" />
            </button>
            <button type="button" className={button} onClick={() => go(index + 1)} aria-label={`Next ${itemName}`}>
              <Chevron direction="right" />
            </button>
          </div>
        </div>
      )}
      <style>{`@keyframes slideshow-progress { from { width: 0 } to { width: 100% } }`}</style>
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

function PauseIcon() {
  return (
    <svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
      <rect x="3" y="2" width="2.2" height="10" />
      <rect x="8.8" y="2" width="2.2" height="10" />
    </svg>
  );
}

function PlayIcon() {
  return (
    <svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
      <path d="M4 2l8 5-8 5z" />
    </svg>
  );
}
