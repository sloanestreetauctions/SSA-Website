"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";

const INTERVAL = 7500;
const REDUCE = "(prefers-reduced-motion: reduce)";
const subscribeReducedMotion = (onChange: () => void) => {
  const mq = window.matchMedia(REDUCE);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
};

export type FeatureSlide = { label: string; picture: ReactNode; words: ReactNode };

/**
 * The homepage's opening feature: a large picture on one side and the words
 * on the other, changing every few seconds with a slow crossfade. Under the
 * words, numbered tabs name each slide; a hairline on the current tab fills
 * while it shows. Pauses while the pointer or keyboard is on it, never plays
 * by itself for visitors who ask for reduced motion, and has a pause button.
 * Swipe on phones; ← → when focused.
 */
export function FeatureCarousel({ slides, label }: { slides: FeatureSlide[]; label: string }) {
  const count = slides.length;
  const [index, setIndex] = useState(0);
  const reducedMotion = useSyncExternalStore(subscribeReducedMotion, () => window.matchMedia(REDUCE).matches, () => true);
  const [choice, setChoice] = useState<boolean | null>(null);
  const playing = choice ?? !reducedMotion;
  const [held, setHeld] = useState(false);
  const touchX = useRef<number | null>(null);

  const go = useCallback((to: number) => setIndex(((to % count) + count) % count), [count]);
  const running = playing && !held && count > 1;
  useEffect(() => {
    if (!running) return;
    const t = window.setTimeout(() => go(index + 1), INTERVAL);
    return () => window.clearTimeout(t);
  }, [running, index, go]);

  const pad = (n: number) => String(n).padStart(2, "0");
  const fade = "transition-[opacity,visibility,translate] duration-[1100ms] ease-(--ease-gallery) motion-reduce:transition-none";

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      className="relative bg-ivory"
      onMouseEnter={() => setHeld(true)}
      onMouseLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && setHeld(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") go(index - 1);
        if (e.key === "ArrowRight") go(index + 1);
      }}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 50) go(index + (dx < 0 ? 1 : -1));
        touchX.current = null;
      }}
    >
      <div className="grid lg:h-[clamp(34rem,calc(100svh-10rem),46rem)] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        {/* Pictures: stacked, the current one fades in (right on wide screens, on top on phones) */}
        <div className="relative aspect-[16/11] overflow-hidden bg-paper lg:order-2 lg:aspect-auto lg:h-full">
          {slides.map((s, i) => (
            <div key={i} aria-hidden={i !== index} className={`absolute inset-0 ${fade} ${i === index ? "visible opacity-100" : "invisible opacity-0"}`}>
              <div className={`h-full w-full bg-paper transition-transform duration-[9000ms] ease-out motion-reduce:transition-none ${i === index ? "scale-[1.03]" : "scale-100"}`}>
                {s.picture}
              </div>
            </div>
          ))}
        </div>

        {/* Words, and the tabs under them */}
        <div className="flex flex-col justify-between gap-10 px-5 pt-9 pb-8 md:px-10 lg:order-1 lg:py-12 lg:pr-14 lg:pl-[max(2.5rem,calc((100vw-88rem)/2+4rem))] xl:py-14">
          <div className="grid flex-1 items-center [&>*]:col-start-1 [&>*]:row-start-1">
            {slides.map((s, i) => (
              <div
                key={i}
                role="group"
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${count}: ${s.label}`}
                inert={i !== index}
                className={`${fade} ${i === index ? "visible translate-y-0 opacity-100 delay-150" : "invisible translate-y-3 opacity-0"}`}
              >
                {s.words}
              </div>
            ))}
          </div>

          {count > 1 && (
            <div className="flex items-end gap-4">
              <ol className="grid flex-1 grid-flow-col gap-3 [grid-auto-columns:minmax(0,1fr)]">
                {slides.map((s, i) => (
                  <li key={i}>
                    <button
                      type="button"
                      onClick={() => go(i)}
                      aria-current={i === index ? "true" : undefined}
                      aria-label={`Show slide ${i + 1}: ${s.label}`}
                      className="group block w-full pt-3 text-left"
                    >
                      <span className="relative block h-px bg-ink/15">
                        <span
                          key={i === index ? `${index}-${running}` : undefined}
                          className={`absolute inset-y-0 left-0 bg-navy ${i < index || (i === index && !running) ? "w-full" : "w-0"}`}
                          style={i === index && running ? { animation: `feature-progress ${INTERVAL}ms linear forwards` } : undefined}
                        />
                      </span>
                      <span
                        className={`mt-3 hidden font-sans text-[0.75rem] tracking-[0.1em] whitespace-nowrap uppercase transition-colors sm:block ${
                          i === index ? "text-ink" : "text-ink-soft/70 group-hover:text-ink"
                        }`}
                      >
                        <span className="text-gold-ink tabular-nums">{pad(i + 1)}</span>
                        <span className="ml-1.5">{s.label}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ol>
              <button
                type="button"
                onClick={() => setChoice(!playing)}
                aria-label={playing ? "Pause the slideshow" : "Play the slideshow"}
                className="inline-flex size-9 shrink-0 items-center justify-center border border-ink/20 text-ink transition-colors hover:border-navy hover:text-navy"
              >
                {playing ? (
                  <svg aria-hidden="true" width="11" height="11" viewBox="0 0 14 14" fill="currentColor">
                    <rect x="3" y="2" width="2.2" height="10" />
                    <rect x="8.8" y="2" width="2.2" height="10" />
                  </svg>
                ) : (
                  <svg aria-hidden="true" width="11" height="11" viewBox="0 0 14 14" fill="currentColor">
                    <path d="M4 2l8 5-8 5z" />
                  </svg>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
      <style>{`@keyframes feature-progress { from { width: 0 } to { width: 100% } }`}</style>
    </div>
  );
}
