"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * A slow, continuous glide of items, like walking past a saleroom wall.
 * Pauses while pointed at or focused, has its own pause button, and does not
 * move at all for visitors who ask their device for reduced motion (they get
 * a row to scroll instead).
 */
export function Marquee({ children, seconds, label, gap = 40 }: { children: ReactNode; seconds: number; label: string; gap?: number }) {
  const [paused, setPaused] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  // Only glide while it can be seen, so it costs nothing elsewhere on the page.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { rootMargin: "100px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={box} className="group/marquee relative">
      <div className="overflow-hidden motion-reduce:overflow-x-auto" role="region" aria-label={label}>
        <div
          className={`flex w-max [animation:marquee_var(--marquee-s)_linear_infinite] [backface-visibility:hidden] will-change-transform group-hover/marquee:[animation-play-state:paused] group-focus-within/marquee:[animation-play-state:paused] motion-reduce:animate-none ${
            paused || !onScreen ? "[animation-play-state:paused]" : ""
          }`}
          style={{ ["--marquee-s" as string]: `${seconds}s`, ["--marquee-gap" as string]: `${gap}px`, gap }}
        >
          {children}
          {/* a second copy so the glide never shows a gap; hidden from screen readers and keyboards */}
          <div aria-hidden="true" inert className="flex motion-reduce:hidden" style={{ gap }}>
            {children}
          </div>
        </div>
      </div>
      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        aria-label={paused ? "Play the moving row of results" : "Pause the moving row of results"}
        className="sr-only absolute right-4 bottom-2 size-10 items-center justify-center border border-ink/25 bg-paper text-ink focus-visible:not-sr-only focus-visible:inline-flex motion-reduce:hidden md:right-8"
      >
        {paused ? (
          <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
            <path d="M3 1.5v9l7-4.5z" />
          </svg>
        ) : (
          <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
            <rect x="2.5" y="1.5" width="2.4" height="9" />
            <rect x="7.1" y="1.5" width="2.4" height="9" />
          </svg>
        )}
      </button>
      <style>{`@keyframes marquee { from { transform: translateX(0) } to { transform: translateX(calc(-50% - var(--marquee-gap) / 2)) } }`}</style>
    </div>
  );
}
