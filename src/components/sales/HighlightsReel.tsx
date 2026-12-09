import { ObjectPhoto } from "@/components/ui/PhotoToCome";
import { hasPhoto, highlights } from "@/content";
import { versioned } from "@/lib/photo-version";
import { Lightbox } from "./Lightbox";
import { Reel } from "./Reel";
import { Slideshow } from "./Slideshow";

/**
 * SALE HIGHLIGHTS — the house's best results, as entered in the editor
 * (Sale highlights). Nothing here is invented: with no lots added, nothing
 * is shown at all.
 */
export function HighlightsReel({ page }: { page: "home" | "auctions" | "past" }) {
  const h = highlights;
  if (!h.show || h.items.length === 0) return null;
  if ((page === "auctions" || page === "past") && !h.showOnAuctionsPage) return null;
  if (page === "home" && h.showOnHome === false) return null;
  /** On the homepage the slideshow sits on a full-width navy band, to break up the page. */
  const dark = page === "home" && h.layout !== "row";
  const soft = dark ? "text-ivory/70" : "text-ink-soft";

  const heading = (
    <>
      {h.eyebrow && <p className={`type-eyebrow mb-4 ${dark ? "text-gold-pale" : "text-ink-soft"}`}>{h.eyebrow}</p>}
      {h.title && (
        <h2 className="font-serif text-[2.25rem] leading-tight font-[380] [font-variation-settings:'opsz'_60] md:text-[3.25rem]">
          {h.title}
        </h2>
      )}
      {h.intro && (
        <p className={`mt-3 max-w-[40rem] font-serif text-[1.25rem] leading-[1.5] ${soft} [font-variation-settings:'opsz'_18]`}>
          {h.intro}
        </p>
      )}
    </>
  );

  if (h.layout !== "row") {
    const slides = h.items.map((lot, i) => (
      <div key={`${lot.title}-${i}`} className="grid gap-8 md:grid-cols-12 md:items-center md:gap-x-12">
        <div className="md:col-span-7">
          <Lightbox
            title={[lot.maker, lot.title].filter(Boolean).join(", ")}
            images={[lot.photo, lot.photo2].flatMap((p) => (hasPhoto(p) ? [{ src: versioned(p.image), alt: p.alt ?? "", onWhite: p.onWhite }] : []))}
          >
            <PhotoPair
              /* On navy, photos are never blended (that would darken them); cut-out photos already have no white. */
              first={dark && lot.photo ? { ...lot.photo, onWhite: false } : lot.photo}
              second={dark && lot.photo2 ? { ...lot.photo2, onWhite: false } : lot.photo2}
              sizes="(min-width: 1280px) 46rem, (min-width: 768px) 58vw, 100vw"
              frameClassName="aspect-[5/4]"
              ground={dark ? "bg-navy-deep" : "bg-ivory"}
              insetWhenWhole
              priority={i === 0}
            />
          </Lightbox>
        </div>
        <div className="font-serif [font-variation-settings:'opsz'_18] md:col-span-5">
          {lot.maker && <p className={`font-sans text-[0.8125rem] tracking-[0.16em] ${soft} uppercase`}>{lot.maker}</p>}
          <h3 className="mt-3 font-serif text-[1.75rem] leading-[1.2] font-[380] text-balance [font-variation-settings:'opsz'_48] md:text-[2.25rem]">
            {lot.title}
          </h3>
          <div className="mt-6 h-px w-12 bg-gold" aria-hidden="true" />
          {lot.price && (
            <p className={`mt-6 text-[1.0625rem] ${soft}`}>
              {h.priceLabel && <span className="block font-sans text-[0.75rem] tracking-[0.18em] uppercase">{h.priceLabel}</span>}
              <span className={`mt-1 block text-[2.5rem] leading-none ${dark ? "text-tan" : "text-gold-ink"} [font-variation-settings:'opsz'_60] md:text-[3rem]`}>{lot.price}</span>
            </p>
          )}
          {lot.sale && <p className={`mt-4 text-[1.0625rem] ${soft} italic`}>{lot.sale}</p>}
          {lot.link && (
            <a
              href={lot.link}
              className={`mt-7 inline-flex items-center gap-2 border-b pb-1 font-sans text-[0.8125rem] tracking-[0.16em] uppercase transition-colors ${
                dark ? "border-ivory/40 text-ivory hover:border-gold-pale hover:text-gold-pale" : "border-ink/30 text-ink hover:border-navy hover:text-navy"
              }`}
            >
              View the lot<span className="sr-only">: {lot.title}</span>
              <span aria-hidden="true">→</span>
            </a>
          )}
        </div>
      </div>
    ));
    return (
      <section id="highlights" className={`scroll-mt-8 ${dark ? "theme-dark bg-navy-deep text-ivory" : ""}`}>
        <div className={`shell ${dark ? "py-16 md:py-24" : "py-14 md:py-[4.5rem]"}`}>
          <div className="mb-10 md:mb-12">{heading}</div>
          <Slideshow label={h.title || h.eyebrow || "Sale highlights"} slides={slides} tone={dark ? "dark" : "light"} />
        </div>
      </section>
    );
  }

  return (
    <section className="shell py-14 md:py-[4.5rem]">
      <Reel label={h.title || h.eyebrow || "Sale highlights"} heading={heading}>
        {h.items.map((lot, i) => {
          const body = (
            <>
              <PhotoPair
                first={lot.photo}
                second={lot.photo2}
                sizes="(min-width: 1280px) 22rem, (min-width: 768px) 30vw, 75vw"
                frameClassName="aspect-[4/5]"
                ground="bg-ivory"
              />
              <div className="mt-5 font-serif [font-variation-settings:'opsz'_18]">
                {lot.maker && <p className="font-sans text-[0.8125rem] tracking-[0.14em] text-ink-soft uppercase">{lot.maker}</p>}
                <h3 className="mt-1.5 font-serif text-[1.375rem] leading-snug [font-variation-settings:'opsz'_36]">{lot.title}</h3>
                {lot.price && (
                  <p className="mt-3 text-[1.0625rem] text-ink-soft">
                    {h.priceLabel && <>{h.priceLabel} </>}
                    <span className="text-[1.5rem] text-gold-ink [font-variation-settings:'opsz'_36]">{lot.price}</span>
                  </p>
                )}
                {lot.sale && <p className="mt-1 text-[1rem] text-ink-soft">{lot.sale}</p>}
              </div>
            </>
          );
          return (
            <li key={`${lot.title}-${i}`} className="w-[75vw] shrink-0 snap-start sm:w-[45vw] md:w-[calc((100%-3rem)/3)] xl:w-[calc((100%-4.5rem)/4)]">
              {lot.link ? (
                <a href={lot.link} className="group/photo group block hover:[&_h3]:text-navy">
                  {body}
                </a>
              ) : (
                body
              )}
            </li>
          );
        })}
      </Reel>
    </section>
  );
}

type Photo = Parameters<typeof ObjectPhoto>[0]["photo"];

/**
 * The lot's photograph, with its second photograph (if added) fading in on top
 * while the pointer is over it. On a white-backed photo the second one sits on
 * the same ground, so the two never show through each other.
 */
function PhotoPair({
  first,
  second,
  ground,
  ...rest
}: {
  first: Photo;
  second: Photo;
  ground: string;
  sizes: string;
  frameClassName: string;
  insetWhenWhole?: boolean;
  priority?: boolean;
}) {
  return (
    /* The ground sits behind the photo too, so a white-backed photo blends into it even while its slide fades. */
    <div className={`group/photo relative ${ground}`}>
      <ObjectPhoto photo={first} {...rest} />
      {hasPhoto(second) && (
        <div
          aria-hidden="true"
          className={`absolute inset-0 opacity-0 transition-opacity duration-700 ease-(--ease-gallery) group-hover/photo:opacity-100 motion-reduce:transition-none ${ground}`}
        >
          <ObjectPhoto photo={{ ...second, alt: "" }} {...rest} priority={false} />
        </div>
      )}
    </div>
  );
}
