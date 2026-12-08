"use client";

import { useRef, useState, type ReactNode } from "react";

export type LightboxImage = { src: string; alt: string; onWhite?: boolean | null };

/**
 * Wraps a lot's photograph in a button that opens it full screen. In the
 * enlarged view a click (or Enter) zooms in to the spot clicked and the image
 * follows the pointer; click again to zoom out. Arrows step between the lot's
 * photographs; Esc, the close button or a click outside the photo closes it.
 */
export function Lightbox({ images, title, children }: { images: LightboxImage[]; title: string; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [current, setCurrent] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [origin, setOrigin] = useState("50% 50%");

  const open = () => {
    setCurrent(0);
    setZoomed(false);
    dialog.current?.showModal();
  };
  const close = () => dialog.current?.close();
  const show = (i: number) => {
    setZoomed(false);
    setCurrent((i + images.length) % images.length);
  };
  const aim = (e: React.MouseEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
  };

  const image = images[current];
  const control =
    "inline-flex size-12 items-center justify-center border border-ivory/30 text-ivory transition-colors hover:border-gold-pale hover:text-gold-pale";

  return (
    <>
      <button type="button" onClick={open} className="group/zoom relative block w-full cursor-zoom-in text-left" aria-label={`Enlarge the photograph of ${title}`}>
        {children}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-4 bottom-4 inline-flex size-10 items-center justify-center bg-ivory/90 text-ink opacity-0 transition-opacity duration-300 group-hover/zoom:opacity-100 group-focus-visible/zoom:opacity-100"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3">
            <circle cx="7" cy="7" r="5" />
            <path d="M11 11l4 4M7 4.5v5M4.5 7h5" />
          </svg>
        </span>
      </button>

      <dialog
        ref={dialog}
        aria-label={title}
        onClick={(e) => e.target === e.currentTarget && close()}
        onClose={() => setZoomed(false)}
        onKeyDown={(e) => {
          // Keep the arrow keys for the photographs here, not the slideshow behind.
          if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
          e.stopPropagation();
          if (images.length > 1) show(current + (e.key === "ArrowLeft" ? -1 : 1));
        }}
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-night p-0 text-ivory backdrop:bg-night open:flex open:flex-col"
      >
        <div className="shell flex items-center justify-between gap-4 py-4">
          <p className="min-w-0 truncate font-serif text-[1.125rem] [font-variation-settings:'opsz'_18]">{title}</p>
          <div className="flex shrink-0 items-center gap-2">
            {images.length > 1 && (
              <span className="mr-2 font-sans text-[0.8125rem] tracking-[0.18em] text-ivory/70 tabular-nums">
                {current + 1} / {images.length}
              </span>
            )}
            <button type="button" className={control} onClick={close} aria-label="Close">
              <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.3">
                <path d="M2 2l12 12M14 2L2 14" />
              </svg>
            </button>
          </div>
        </div>

        <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden px-4 pb-6 md:px-20" onClick={(e) => e.target === e.currentTarget && close()}>
          {image && (
            <button
              type="button"
              onClick={(e) => {
                aim(e);
                setZoomed((z) => !z);
              }}
              onMouseMove={(e) => zoomed && aim(e)}
              aria-label={zoomed ? "Zoom out" : "Zoom in"}
              className={`relative flex h-full max-h-full w-full items-center justify-center overflow-hidden ${zoomed ? "cursor-zoom-out" : "cursor-zoom-in"}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- the full-size original, shown as is */}
              <img
                key={image.src}
                src={image.src}
                alt={image.alt}
                style={{ transformOrigin: origin }}
                className={`max-h-full max-w-full object-contain transition-transform duration-500 ease-(--ease-gallery) motion-reduce:transition-none ${
                  zoomed ? "scale-[2.4]" : "scale-100"
                } ${image.onWhite ? "bg-white" : ""}`}
              />
            </button>
          )}
          {images.length > 1 && (
            <>
              <button type="button" className={`${control} absolute top-1/2 left-4 -translate-y-1/2 bg-night/60`} onClick={() => show(current - 1)} aria-label="Previous photograph">
                <Chevron d="M11 3L5 9l6 6" />
              </button>
              <button type="button" className={`${control} absolute top-1/2 right-4 -translate-y-1/2 bg-night/60`} onClick={() => show(current + 1)} aria-label="Next photograph">
                <Chevron d="M7 3l6 6-6 6" />
              </button>
            </>
          )}
        </div>
        <p className="pb-5 text-center font-sans text-[0.75rem] tracking-[0.16em] text-ivory/60 uppercase">
          {zoomed ? "Move to look around · click to zoom out" : "Click the photograph to zoom in"}
        </p>
      </dialog>
    </>
  );
}

function Chevron({ d }: { d: string }) {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.3">
      <path d={d} />
    </svg>
  );
}
