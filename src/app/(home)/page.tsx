import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { getSales } from "@/lib/sales";
import { jsonLd, organisationData, salesData } from "@/lib/structured-data";
import { routes } from "@/lib/routes";
import { home, isPageOn, isShown } from "@/content";
import { versioned } from "@/lib/photo-version";
import { departmentPath } from "@/lib/departments";
import { BreakLines } from "@/components/ui/RichText";
import { FeaturedLots } from "@/components/sales/FeaturedLots";
import { CoversReel } from "@/components/sales/CoversReel";
import { HighlightsReel } from "@/components/sales/HighlightsReel";
import { SaleCard } from "@/components/sales/SaleCard";
import { DaysToGo } from "@/components/sales/DaysToGo";
import type { Sale } from "@/lib/sales";
import { Arrow } from "@/components/ui/Button";
import { FeatureCarousel } from "@/components/home/FeatureCarousel";
import { ObjectPhoto } from "@/components/ui/PhotoToCome";
import { PressStrip } from "@/components/news/PressStrip";
import { lotPool } from "@/lib/lot-pool";
import { SoldRibbon } from "@/components/sales/SoldRibbon";
import photoSizes from "@/content/photo-sizes.json";

const measured = photoSizes as Record<
  string,
  { width: number; height: number }
>;

/**
 * HOMEPAGE — built to the approved Direction C mockup.
 * Sections and proportions (at 1440px wide) follow the reference:
 * hero 0–1136px · upcoming auctions · navy approach band · three value points · footer.
 */
/** Which part of the opening photograph stays in view when it's trimmed to fit (set in the editor). */
const HERO_POSITION: Record<string, string> = {
  top: "object-[55%_0%]",
  upper: "object-[55%_25%]",
  center: "object-[55%_50%]",
  lower: "object-[55%_75%]",
  bottom: "object-[55%_100%]",
};

/** The homepage keeps the site's own title and description; this only names its canonical address. */
export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function HomePage() {
  const upcoming = (await getSales()).upcoming.slice(0, 3);
  const { hero, upcoming: upcomingText, approach, values } = home;
  const sellOn = isPageOn("/sell");
  const illustration =
    hero.style === "illustration" && hero.illustration?.image
      ? hero.illustration.image
      : null;

  return (
    <>
      {/* Information for Google: the house, its hours and the upcoming sales (not shown on the page) */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd([
          organisationData(),
          ...salesData(upcoming),
        ])}
      />
      {/* ================================================================ HERO */}
      {hero.style === "features" && (hero.features ?? []).length > 0 ? (
        <FeatureHero
          hero={hero}
          nextSale={upcoming.find((s) => s.kind !== "timed") ?? upcoming[0]}
        />
      ) : illustration ? (
        <IllustrationHero
          hero={hero}
          image={illustration}
          sellOn={sellOn}
          nextSale={upcoming.find((s) => s.kind !== "timed") ?? upcoming[0]}
        />
      ) : (
        <section
          aria-labelledby="hero-title"
          className={`theme-dark relative isolate flex min-h-[85svh] flex-col justify-end overflow-hidden bg-[#1e1b15] text-ivory lg:min-h-[max(32rem,min(46vw,calc(100svh-8.5rem)))] ${hero.showWords ? "lg:justify-center" : "lg:justify-end"}`}
        >
          {/* The room photograph, filling the opening edge to edge. Where its shape
              differs from the screen's it is trimmed; the editor's "Which part of
              the photograph to keep" chooses what stays in view. */}
          {hero.photo.image && (
            <div className="absolute inset-0 -z-20">
              <Image
                quality={90}
                src={versioned(hero.photo.image)}
                alt={hero.photo.alt ?? ""}
                fill
                preload
                sizes="100vw"
                className={`object-cover ${HERO_POSITION[hero.photoPosition ?? "center"] ?? HERO_POSITION.center}`}
              />
            </div>
          )}
          {hero.showWords ? (
            <>
              {/* Shade behind the words only, so the headline stays legible over the room */}
              <div
                aria-hidden="true"
                className="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 via-black/55 to-black/25 lg:bg-gradient-to-r lg:from-black/75 lg:via-black/35 lg:via-45% lg:to-transparent lg:to-70%"
              />
            </>
          ) : (
            <>
              {/* Photograph only: a gentle shade at the bottom for the buttons */}
              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 -z-10 h-[38%] bg-gradient-to-t from-black/60 to-transparent"
              />
            </>
          )}

          {hero.showWords ? (
            <div className="relative px-5 pt-24 pb-12 md:px-10 lg:ml-[7.7%] lg:w-[38%] lg:max-w-[34.5rem] lg:px-0 lg:py-14">
              <h1
                id="hero-title"
                className="font-serif text-[3rem] leading-[0.98] font-[350] tracking-[-0.02em] [font-variation-settings:'opsz'_72] md:text-[4.25rem] xl:text-[4.875rem] xl:leading-[0.935] 2xl:text-[5.5rem]"
              >
                {hero.title}
              </h1>
              {hero.text && (
                <p className="mt-6 max-w-[27rem] font-serif text-[1.375rem] leading-[1.4] text-ivory/90 [font-variation-settings:'opsz'_18] xl:mt-[2.4rem] xl:text-[1.6rem]">
                  {hero.text}
                </p>
              )}
              <div className="mt-9 flex flex-col items-start gap-5 xl:mt-[2.6rem] 2xl:mt-[3.4rem]">
                {hero.buttonLabel && (
                  <Link
                    href={routes.auctions}
                    className="group inline-flex min-h-16 items-center gap-4 border border-ivory/70 px-10 font-serif text-[1.1875rem] text-ivory transition-colors [font-variation-settings:'opsz'_18] hover:border-ivory hover:bg-ivory hover:text-navy"
                  >
                    {hero.buttonLabel} <Arrow />
                  </Link>
                )}
                {hero.linkLabel && sellOn && (
                  <Link
                    href="/sell"
                    className="group inline-flex min-h-11 items-center gap-4 border-b border-ivory/50 font-serif text-[1.375rem] text-ivory [font-variation-settings:'opsz'_18] hover:border-ivory"
                  >
                    {hero.linkLabel} <Arrow />
                  </Link>
                )}
              </div>
            </div>
          ) : (
            <div className="shell relative pt-24 pb-12 md:pb-14 lg:mt-auto lg:pb-[3.5vw]">
              {/* The headline is still the page's main heading for Google and screen readers. */}
              <h1 id="hero-title" className="sr-only">
                {hero.title}
              </h1>
              <HeroButtons
                buttonLabel={hero.buttonLabel}
                linkLabel={sellOn ? hero.linkLabel : ""}
                valuationLabel={hero.valuationLabel ?? ""}
              />
            </div>
          )}
        </section>
      )}

      {/* ======================================================= NUMBERS BAND */}
      <ProofBand />

      {/* =================================================== UPCOMING AUCTIONS */}
      {isShown(upcomingText) && (
        <section
          aria-labelledby="upcoming-title"
          className="shell pt-14 pb-9 md:pt-[3.6rem]"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-6">
            {upcomingText.title && (
              <h2
                id="upcoming-title"
                className="font-serif text-[2.25rem] leading-tight font-[380] [font-variation-settings:'opsz'_60] md:text-[3.25rem]"
              >
                {upcomingText.title}
              </h2>
            )}
            {upcomingText.viewAllLabel && (
              <Link
                href={routes.auctions}
                className="group inline-flex shrink-0 items-center gap-3 border-b border-ink/40 pb-0.5 font-serif [font-variation-settings:'opsz'_18] text-[1.25rem] hover:border-ink"
              >
                {upcomingText.viewAllLabel} <Arrow />
              </Link>
            )}
          </div>

          {upcoming.length > 0 ? (
            <ul className="mt-9 grid gap-4 md:mt-[2.3rem] md:grid-cols-3">
              {upcoming.map((sale, i) => (
                <li key={`${sale.title}-${sale.date}-${i}`} className="h-full">
                  <SaleCard sale={sale} />
                </li>
              ))}
            </ul>
          ) : (
            upcomingText.noUpcoming && (
              <p className="mt-6 max-w-[40rem] font-serif text-[1.3125rem] leading-[1.5] text-ink-soft [font-variation-settings:'opsz'_18]">
                {upcomingText.noUpcoming}
              </p>
            )
          )}
        </section>
      )}

      {/* ====================================================== WHAT WE SELL (mosaic) */}
      <Departments />

      {/* ================================================== GALLERY WALL (moving, stone) */}
      <SoldRibbon />

      {/* ========================================== SPOTLIGHT (full-width painting) */}
      <Spotlight s={home.spotlight} />

      {/* ======================================================= FEATURED LOTS */}
      <FeaturedLots sales={upcoming} page="home" />

      {/* ===================================================== SALE HIGHLIGHTS (navy) */}
      <HighlightsReel page="home" />

      {/* ======================================================= IN THE PRESS */}
      <PressStrip />

      {/* ========================================== SECOND SPOTLIGHT (full-width painting) */}
      <Spotlight s={home.spotlight2} align="right" />

      {/* ===================================== PAST CATALOGUE COVERS (navy band) */}
      <CoversReel page="home" />

      {/* ======================================================= NAVY BAND */}
      {isShown(approach) && (
        <section
          aria-labelledby={approach.title ? "approach-title" : undefined}
          aria-label={approach.title ? undefined : "Our approach"}
          className="theme-dark bg-navy text-ivory"
        >
          <div className="shell grid gap-10 py-16 md:grid-cols-12 md:items-center md:py-[3.9rem]">
            <div className="md:col-span-6">
              {approach.eyebrow && (
                <p className="type-eyebrow text-[0.875rem] text-ivory/80">
                  {approach.eyebrow}
                </p>
              )}
              {approach.title && (
                <h2
                  id="approach-title"
                  className="mt-5 font-serif text-[2.5rem] leading-[1.12] font-[350] [font-variation-settings:'opsz'_72] md:text-[3.4rem]"
                >
                  <BreakLines text={approach.title} />
                </h2>
              )}
            </div>
            <div className="md:col-span-5 md:col-start-8">
              {approach.text && (
                <p className="font-serif text-[1.375rem] leading-[1.5] text-ivory/85 [font-variation-settings:'opsz'_18]">
                  {approach.text}
                </p>
              )}
              {approach.linkLabel && sellOn && (
                <Link
                  href="/sell"
                  className="group mt-4 inline-flex min-h-11 items-center gap-3 border-b border-ivory/40 font-serif [font-variation-settings:'opsz'_18] text-[1.3125rem] hover:border-ivory"
                >
                  {approach.linkLabel} <Arrow />
                </Link>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ===================================================== VALUE POINTS
          Each point restates terms published on the current website. */}
      {home.valuesShow !== false && values.length > 0 && (
        <section aria-label="Why sell with us">
          <ul
            className={`shell grid gap-10 py-14 md:gap-8 md:py-[4.2rem] ${values.length === 1 ? "" : values.length === 2 ? "md:grid-cols-2" : "md:grid-cols-3"}`}
          >
            {values.map((v) => (
              <ValuePoint
                key={v.title}
                icon={icons[v.icon]}
                title={v.title}
                body={v.body}
              />
            ))}
          </ul>
        </section>
      )}

      {/* ================================== PRIVATE SALES (last, before the footer) */}
      <PrivateSalesPanel />
    </>
  );
}

/* ---------------------------------------------------------------- helpers */

type Hero = typeof home.hero;

/**
 * FEATURE SLIDESHOW — the opening when "Feature slideshow" is chosen: each
 * slide is a large picture with a headline, text and buttons beside it
 * (Homepage → Opening → the slides). One slide can carry the next auction and
 * its countdown, taken from the Auction calendar.
 */
function FeatureHero({ hero, nextSale }: { hero: Hero; nextSale?: Sale }) {
  const features = hero.features ?? [];
  const slides = features.map((f, i) => {
    const nextLine = f.showNextSale && nextSale?.date ? nextSale : null;
    return {
      label: f.label,
      picture: f.picture?.image ? (
        <ObjectPhoto
          photo={f.picture}
          priority={i === 0}
          sizes="(min-width: 1024px) 58vw, 100vw"
          frameClassName="h-full w-full"
          insetWhenWhole
        />
      ) : (
        <div className="h-full w-full bg-navy-deep" />
      ),
      words: (
        <div className="max-w-[34rem]">
          {f.eyebrow && (
            <p className="font-sans text-[0.75rem] font-[600] tracking-[0.2em] text-gold-ink uppercase">
              {f.eyebrow}
            </p>
          )}
          <h2 className="mt-4 font-serif text-[2.5rem] leading-[1.04] font-[350] tracking-[-0.015em] text-balance text-navy [font-variation-settings:'opsz'_72] md:text-[3.25rem] xl:text-[3.75rem]">
            {f.title}
          </h2>
          {f.text && (
            <p className="mt-5 font-serif text-[1.1875rem] leading-[1.5] text-ink-soft [font-variation-settings:'opsz'_18] md:text-[1.3125rem]">
              {f.text}
            </p>
          )}
          {nextLine && (
            <p className="mt-5 flex flex-wrap items-baseline gap-x-2 font-serif text-[1.125rem] text-ink [font-variation-settings:'opsz'_18]">
              <span className="font-sans text-[0.75rem] font-[600] tracking-[0.18em] text-gold-ink uppercase">
                {hero.nextSaleLabel || "Next auction"}
              </span>
              <span>
                {new Intl.DateTimeFormat("en-GB", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                  timeZone: "Europe/London",
                }).format(new Date(`${nextLine.date}T12:00:00Z`))}
                {nextLine.time && <>, {nextLine.time}</>}
              </span>
              <DaysToGo date={nextLine.date!} />
            </p>
          )}
          {(f.buttonLabel || f.linkLabel) && (
            <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
              {f.buttonLabel && f.buttonLink && (
                <SmartLink
                  href={f.buttonLink}
                  className="group inline-flex min-h-14 items-center gap-4 bg-navy-deep px-8 font-serif text-[1.125rem] text-ivory transition-colors [font-variation-settings:'opsz'_18] hover:bg-navy-soft"
                >
                  {f.buttonLabel} <Arrow />
                </SmartLink>
              )}
              {f.linkLabel && f.linkHref && (
                <SmartLink
                  href={f.linkHref}
                  className="group inline-flex min-h-11 items-center gap-3 border-b border-ink/40 font-serif text-[1.125rem] text-ink [font-variation-settings:'opsz'_18] hover:border-ink"
                >
                  {f.linkLabel} <Arrow />
                </SmartLink>
              )}
            </div>
          )}
        </div>
      ),
    };
  });
  return (
    <section aria-labelledby="hero-title" className="border-b border-line">
      <h1 id="hero-title" className="sr-only">
        {hero.title}
      </h1>
      <FeatureCarousel slides={slides} label="Featured" />
    </section>
  );
}

/**
 * LAST SALE BAND — a navy band straight after the opening: the last sale's
 * total and its top lots, with a link to the highlights (Homepage → Last sale band).
 */
/**
 * PRIVATE SALES — one object photographed on a soft studio backdrop, filling
 * the left half, beside a short
 * introduction and a single button. Edited under Homepage → Private Sales panel.
 */
function PrivateSalesPanel() {
  const p = home.privateSales;
  if (!p || !isShown(p) || !p.title) return null;
  const link = p.buttonLink || "/private-sales";
  return (
    <section
      aria-labelledby="private-sales-title"
      className="shell pt-16 pb-16 md:pt-24 md:pb-24"
    >
      <div className="grid overflow-hidden md:grid-cols-2">
        <Link
          href={link}
          tabIndex={-1}
          aria-hidden="true"
          className="group relative block aspect-[4/3.4] overflow-hidden bg-stone md:aspect-auto md:min-h-[34rem]"
        >
          {p.picture?.image && (
            <Image
              src={versioned(p.picture.image)}
              alt={p.picture.alt ?? ""}
              fill
              sizes="(min-width: 1440px) 42rem, (min-width: 768px) 50vw, 100vw"
              className="object-cover object-center transition-transform duration-[900ms] ease-(--ease-gallery) group-hover:scale-[1.025] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
            />
          )}
        </Link>
        <div className="flex flex-col justify-center bg-paper px-7 py-12 md:px-[clamp(2.5rem,6vw,6rem)] md:py-16">
          <h2
            id="private-sales-title"
            className="font-serif text-[2.5rem] leading-[1.08] font-[360] [font-variation-settings:'opsz'_72] md:text-[3.5rem]"
          >
            {p.title}
          </h2>
          {p.text && (
            <p className="mt-5 max-w-[34rem] font-serif text-[1.25rem] leading-[1.55] text-ink-soft [font-variation-settings:'opsz'_18]">
              {p.text}
            </p>
          )}
          {p.buttonLabel && (
            <Link
              href={link}
              className="group mt-9 inline-flex min-h-14 w-fit items-center gap-3.5 border border-ink/40 px-9 font-serif text-[1.125rem] text-ink transition-colors hover:border-navy hover:bg-navy-deep hover:text-ivory"
            >
              {p.buttonLabel} <Arrow />
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}

/**
 * SPOTLIGHT — one great painting across the full width of the page, easing
 * gently into focus as it passes (where the browser supports scroll-linked
 * motion, and never for visitors who prefer reduced motion), with a navy
 * caption card. Edited under Homepage → Spotlight.
 */
function Spotlight({
  s,
  align = "left",
}: {
  s: typeof home.spotlight;
  align?: "left" | "right";
}) {
  if (!s || !isShown(s) || !s.picture?.image) return null;
  return (
    <section
      aria-label={[s.maker, s.title].filter(Boolean).join(", ") || "Spotlight"}
      className="relative isolate overflow-clip bg-navy-deep"
    >
      <div className="relative h-[min(78vh,46rem)] min-h-[26rem] w-full">
        <Image
          src={versioned(s.picture.image)}
          alt={s.picture.alt ?? ""}
          fill
          sizes="100vw"
          quality={85}
          className="spotlight-picture object-cover"
        />
        {/* a soft darkening toward the corner where the caption sits, so it always reads */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(to_top_right,rgba(5,19,39,.55)_0%,rgba(5,19,39,.15)_38%,transparent_60%)]"
        />
      </div>
      <div className="absolute inset-x-0 bottom-0">
        <div
          className={`shell flex pb-8 md:pb-12 ${align === "right" ? "justify-end" : ""}`}
        >
          <div className="theme-dark w-fit max-w-[30rem] bg-navy-deep/95 px-7 py-6 text-ivory shadow-[0_20px_40px_-20px_rgba(0,0,0,.6)] md:px-9 md:py-8">
            {s.eyebrow && (
              <p className="font-sans text-[0.75rem] font-[600] tracking-[0.22em] text-gold-pale uppercase">
                {s.eyebrow}
              </p>
            )}
            {s.maker && (
              <p className="mt-4 font-sans text-[0.8125rem] tracking-[0.14em] text-ivory/70 uppercase">
                {s.maker}
              </p>
            )}
            {s.title && (
              <h2 className="mt-1.5 font-serif text-[1.75rem] leading-[1.15] font-[380] [font-variation-settings:'opsz'_48] md:text-[2.25rem]">
                {s.title}
              </h2>
            )}
            {s.price && (
              <p className="mt-3 font-serif text-[1.375rem] text-tan [font-variation-settings:'opsz'_36]">
                {s.price}
              </p>
            )}
            {s.link && s.linkLabel && (
              <SmartLink
                href={s.link}
                className="group mt-5 inline-flex min-h-11 items-center gap-3 border-b border-ivory/40 font-serif text-[1.125rem] text-ivory [font-variation-settings:'opsz'_18] hover:border-ivory"
              >
                {s.linkLabel} <Arrow />
              </SmartLink>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

/** The picture of a top lot, found by its name among the site's lots (Sale highlights, What we sell, Past results). */
function findLot(name: string) {
  const words = name
    .toLowerCase()
    .split(/[\s,’']+/)
    .filter((w) => w.length > 3);
  return (
    lotPool().find((l) => {
      const hay = `${l.maker ?? ""} ${l.title ?? ""}`.toLowerCase();
      return (
        words.filter((w) => hay.includes(w)).length >= Math.min(2, words.length)
      );
    }) ?? null
  );
}

/** A top lot, large: shown whole on a softly lit navy ground, with its name and hammer price beneath. */
/** Width ÷ height of a photograph, as measured when the site is built. */
function lotRatio(image?: string | null) {
  const s = image ? measured[image] : undefined;
  return s ? s.width / s.height : 1;
}

function TopLot({
  name,
  price,
  picture,
}: {
  name: string;
  price: string;
  picture?: { image?: string | null; alt?: string | null } | null;
}) {
  const lot = picture?.image ? null : findLot(name);
  const ratio = lotRatio(picture?.image);
  return (
    <figure className="group">
      <div
        className={`relative overflow-hidden ${picture?.image ? "" : "aspect-square"}`}
        style={
          picture?.image
            ? { aspectRatio: `${ratio}` }
            : {
                background:
                  "radial-gradient(ellipse 80% 75% at 50% 45%, #253663 0%, #15214a 62%, #0d1633 100%)",
              }
        }
      >
        {picture?.image ? (
          /* the lot photographed in the saleroom */
          <Image
            src={versioned(picture.image)}
            alt={picture.alt || name}
            fill
            sizes="(min-width: 1024px) 22vw, 45vw"
            className="object-cover transition-transform duration-[900ms] ease-(--ease-gallery) group-hover:scale-[1.04] motion-reduce:transition-none"
          />
        ) : (
          lot && (
            <div className="absolute inset-[12%] transition-transform duration-[900ms] ease-(--ease-gallery) group-hover:scale-[1.05] motion-reduce:transition-none">
              <Image
                src={versioned(lot.image)}
                alt={lot.alt || name}
                fill
                sizes="(min-width: 1024px) 22vw, 45vw"
                className="object-contain"
                style={{ filter: "drop-shadow(0 12px 14px rgba(0,0,0,.45))" }}
              />
            </div>
          )
        )}
      </div>
      <figcaption className="mt-4">
        <span className="block font-serif text-[1.0625rem] leading-snug text-ivory/85 [font-variation-settings:'opsz'_18]">
          {name}
        </span>
        <span className="mt-1 block font-serif text-[1.375rem] text-tan tabular-nums [font-variation-settings:'opsz'_36]">
          {price}
        </span>
      </figcaption>
    </figure>
  );
}

function ProofBand() {
  const p = home.proof;
  if (!p || !isShown(p) || !p.total) return null;
  const lots = p.lots ?? [];
  return (
    <section
      aria-labelledby="last-sale-title"
      className="theme-dark bg-navy-deep text-ivory"
    >
      <div className="shell py-14 md:py-[4.5rem]">
        {/* the headline: sale on the left, its total on the right */}
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6 border-b border-ivory/15 pb-9 md:pb-11">
          <div>
            {p.eyebrow && (
              <p className="font-sans text-[0.75rem] font-[600] tracking-[0.22em] text-gold-pale uppercase">
                {p.eyebrow}
              </p>
            )}
            {p.saleName && (
              <h2
                id="last-sale-title"
                className="mt-4 font-serif text-[2rem] leading-tight font-[380] [font-variation-settings:'opsz'_48] md:text-[2.5rem]"
              >
                {p.saleName}
              </h2>
            )}
            {p.saleDate && (
              <p className="mt-1 font-serif text-[1.125rem] text-ivory/65 [font-variation-settings:'opsz'_18]">
                {p.saleDate}
              </p>
            )}
          </div>
          <div className="md:text-right">
            <p className="font-serif text-[3.5rem] leading-none font-[300] tracking-[-0.02em] text-tan [font-variation-settings:'opsz'_72] md:text-[4.5rem] xl:text-[5rem]">
              {p.total}
            </p>
            {p.totalLabel && (
              <p className="mt-3 font-serif text-[1.125rem] text-ivory/75 italic [font-variation-settings:'opsz'_18]">
                {p.totalLabel}
              </p>
            )}
          </div>
        </div>
        {lots.length > 0 && (
          <>
            <div className="mt-9 flex flex-wrap items-baseline justify-between gap-4 md:mt-11">
              {p.lotsLabel && (
                <p className="font-sans text-[0.75rem] font-[600] tracking-[0.22em] text-gold-pale uppercase">
                  {p.lotsLabel}
                </p>
              )}
              {p.linkLabel && p.link && (
                <SmartLink
                  href={p.link}
                  className="group inline-flex min-h-11 items-center gap-3 border-b border-ivory/40 font-serif text-[1.1875rem] text-ivory [font-variation-settings:'opsz'_18] hover:border-ivory"
                >
                  {p.linkLabel} <Arrow />
                </SmartLink>
              )}
            </div>
            <ol className="mt-5 flex flex-col gap-8 md:flex-row md:items-start md:gap-6">
              {lots.map((l, i) => (
                /* each lot gets width in proportion to its photograph's shape, so the row is one even height */
                <li
                  key={i}
                  className="md:min-w-0"
                  style={{
                    flex: `${l.picture?.image ? lotRatio(l.picture.image) : 1} 1 0%`,
                  }}
                >
                  <TopLot name={l.name} price={l.price} picture={l.picture} />
                </li>
              ))}
            </ol>
          </>
        )}
      </div>
    </section>
  );
}

/**
 * WHAT WE SELL — the house's departments as a grid of pictures, each with a
 * recent result, so a visitor sees the range at a glance (Homepage → What we sell).
 * Pictures sit on a soft stone ground, as if hung in the saleroom.
 */
type DepartmentItem = NonNullable<
  NonNullable<typeof home.departments>["items"]
>[number];

/**
 * What we sell as a mosaic: each department shown by one large picture from
 * the catalogue photography (a close-up detail of a painting, or an object lit
 * on a brand-colour ground) in mixed sizes, finished with a navy tile inviting
 * a valuation.
 */
function RoomMosaic({
  items,
  link,
  buttonLabel,
}: {
  items: DepartmentItem[];
  link: string;
  buttonLabel?: string | null;
}) {
  // Three rows of two. In each row the photographs share one height and keep their own
  // shapes (nothing cropped), so their widths follow; the rows differ in height. A navy
  // valuation strip runs the full width underneath.
  const rows = [
    [0, 5],
    [4, 3],
    [2, 1],
  ];
  const ratio = (i: number) => {
    if (i < 0) return 2.1;
    const s = measured[items[i]?.room?.image ?? ""];
    return s ? s.width / s.height : 1.2;
  };
  return (
    <div className="mt-10 flex flex-col gap-4 md:mt-12 md:gap-5">
      {rows.map((row, r) => (
        <ul key={r} className="flex flex-col gap-4 md:flex-row md:gap-5">
          {row.map((i) => {
            const style = {
              flex: `${ratio(i)} 1 0%`,
              aspectRatio: `${ratio(i)}`,
            };
            if (i < 0)
              return (
                <li
                  key="valuation"
                  className="min-h-[16rem] md:min-h-0"
                  style={{ flex: style.flex }}
                >
                  <Link
                    href={link}
                    className="theme-dark group flex h-full flex-col justify-between bg-navy-deep p-7 text-ivory hover:bg-navy-soft md:p-9"
                  >
                    <span className="font-sans text-[0.75rem] font-[600] tracking-[0.22em] text-gold-pale uppercase">
                      Selling?
                    </span>
                    <span>
                      <span className="block font-serif text-[1.75rem] leading-[1.1] font-[360] [font-variation-settings:'opsz'_60] md:text-[2rem]">
                        Have something like these?
                      </span>
                      <span className="mt-6 inline-flex items-center gap-3 border-b border-ivory/40 pb-1 font-serif text-[1.1875rem] group-hover:border-ivory">
                        {buttonLabel || "Request a valuation"} <Arrow />
                      </span>
                    </span>
                  </Link>
                </li>
              );
            const it = items[i];
            if (!it?.room?.image) return null;
            return (
              <li key={i} className="md:min-w-0" style={style}>
                <Link
                  href={it.slug ? departmentPath(it.slug) : link}
                  className="group relative block h-full overflow-hidden bg-navy-deep"
                  aria-label={it.slug ? `${it.name}: see what we have sold` : `${it.name}: request a valuation`}
                >
                  <Image
                    src={versioned(it.room.image)}
                    alt={it.room.alt ?? ""}
                    fill
                    sizes="(min-width: 768px) 45vw, 100vw"
                    className="object-cover transition-transform duration-[1200ms] ease-(--ease-gallery) group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 bg-[linear-gradient(to_top,rgba(5,19,39,.92)_0%,rgba(5,19,39,.7)_22%,rgba(5,19,39,.25)_42%,transparent_58%)]"
                  />
                  <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 text-ivory [text-shadow:0_1px_6px_rgba(5,19,39,.6)] md:p-6">
                    <span>
                      <span className="block font-serif text-[1.3125rem] leading-tight [font-variation-settings:'opsz'_36] md:text-[1.5rem]">
                        {it.name}
                      </span>
                      {it.roomLabel && (
                        <span className="mt-1.5 block font-sans text-[0.75rem] tracking-[0.12em] text-gold-pale uppercase">
                          {it.roomLabel}
                        </span>
                      )}
                    </span>
                    <span
                      aria-hidden="true"
                      className="mb-1 shrink-0 transition-transform duration-300 group-hover:translate-x-1"
                    >
                      <Arrow />
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      ))}
      <Link
        href={link}
        className="theme-dark group flex flex-col gap-5 bg-navy-deep px-7 py-8 text-ivory hover:bg-navy-soft md:flex-row md:items-center md:justify-between md:px-10 md:py-9"
      >
        <span>
          <span className="block font-sans text-[0.75rem] font-[600] tracking-[0.22em] text-gold-pale uppercase">
            Selling?
          </span>
          <span className="mt-3 block font-serif text-[1.75rem] leading-[1.1] font-[360] [font-variation-settings:'opsz'_60] md:text-[2.125rem]">
            Have something like these?
          </span>
        </span>
        <span className="inline-flex shrink-0 items-center gap-3 self-start border-b border-ivory/40 pb-1 font-serif text-[1.1875rem] group-hover:border-ivory md:self-auto">
          {buttonLabel || "Request a valuation"} <Arrow />
        </span>
      </Link>
    </div>
  );
}

function Departments() {
  const d = home.departments;
  const items = (d?.items ?? []).filter((it) => it.picture?.image);
  if (!d || !isShown(d) || items.length === 0) return null;
  return (
    <section
      aria-labelledby="departments-title"
      className="shell py-14 md:py-[4.5rem]"
    >
      <div className="grid gap-6 md:grid-cols-12 md:items-end">
        <div className="md:col-span-6">
          {d.eyebrow && (
            <p className="type-eyebrow text-ink-soft">{d.eyebrow}</p>
          )}
          {d.title && (
            <h2
              id="departments-title"
              className="mt-3 font-serif text-[2.25rem] leading-tight font-[380] [font-variation-settings:'opsz'_60] md:text-[3.25rem]"
            >
              {d.title}
            </h2>
          )}
        </div>
        <div className="md:col-span-5 md:col-start-8">
          {d.text && (
            <p className="font-serif text-[1.1875rem] leading-[1.5] text-ink-soft [font-variation-settings:'opsz'_18]">
              {d.text}
            </p>
          )}
        </div>
      </div>
      {items.every((it) => it.room?.image) && items.length === 6 ? (
        <RoomMosaic
          items={items}
          link={d.buttonLink || "/valuation"}
          buttonLabel={d.buttonLabel}
        />
      ) : (
        <ul className="mt-10 grid gap-x-5 gap-y-10 sm:grid-cols-2 md:mt-12 md:grid-cols-3 md:gap-x-8 md:gap-y-12">
          {items.map((it, i) => (
            <li key={i}>
              <Link
                href={it.slug ? departmentPath(it.slug) : d.buttonLink || "/valuation"}
                className="group block"
                aria-label={it.slug ? `${it.name}: see what we have sold` : `${it.name}: request a valuation`}
              >
                <Collage
                  pictures={[
                    { photo: it.picture, label: it.label },
                    { photo: it.picture2, label: it.label2 },
                    { photo: it.picture3, label: it.label3 },
                  ]}
                />
                <div className="mt-4 flex items-baseline justify-between gap-4">
                  <h3 className="font-serif text-[1.25rem] leading-snug transition-colors [font-variation-settings:'opsz'_36] group-hover:text-navy md:text-[1.5rem]">
                    {it.name}
                  </h3>
                  <span
                    aria-hidden="true"
                    className="shrink-0 text-ink-soft transition-[translate,color] duration-300 group-hover:translate-x-1 group-hover:text-navy"
                  >
                    <Arrow />
                  </span>
                </div>
                {it.caption && (
                  <p className="mt-1 font-sans text-[0.75rem] tracking-[0.14em] text-ink-soft uppercase">
                    {it.caption}
                  </p>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
      {d.buttonLabel &&
        d.buttonLink &&
        !(items.every((it) => it.room?.image) && items.length === 6) && (
          <div className="mt-12 flex justify-center">
            <SmartLink
              href={d.buttonLink}
              className="group inline-flex min-h-14 items-center gap-4 bg-navy-deep px-9 font-serif text-[1.125rem] text-ivory transition-colors [font-variation-settings:'opsz'_18] hover:bg-navy-soft"
            >
              {d.buttonLabel} <Arrow />
            </SmartLink>
          </div>
        )}
    </section>
  );
}

/**
 * A department's pictures: the main lot large on the left and up to two more
 * stacked beside it, each on the soft stone ground. Pointing at a picture
 * zooms it gently and slides up its lot and price; on touch screens the
 * labels stay in view.
 */
type CollagePicture = {
  photo: Parameters<typeof ObjectPhoto>[0]["photo"];
  label?: string | null;
};
function Collage({ pictures }: { pictures: CollagePicture[] }) {
  const shown = pictures.filter((p) => p.photo?.image);
  if (shown.length === 0) return null;
  const [main, ...rest] = shown;
  const cell = (
    p: CollagePicture,
    sizes: string,
    extra = "",
    small = false,
  ) => (
    <div className={`group/cell relative overflow-hidden bg-stone/55 ${extra}`}>
      <div className="h-full w-full transition-transform duration-[900ms] ease-(--ease-gallery) group-hover/cell:scale-[1.06] motion-reduce:transition-none">
        <ObjectPhoto
          photo={p.photo}
          sizes={sizes}
          frameClassName="h-full w-full"
          insetWhenWhole
        />
      </div>
      {p.label && (
        <span
          className={`pointer-events-none absolute inset-x-0 bottom-0 translate-y-0 bg-gradient-to-t from-navy-deep/85 to-navy-deep/0 px-3 pt-6 pb-2.5 font-sans text-[0.6875rem] leading-snug tracking-[0.08em] text-ivory transition-[opacity,translate] duration-500 ease-(--ease-gallery) [@media(hover:hover)]:translate-y-2 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover/cell:translate-y-0 [@media(hover:hover)]:group-hover/cell:opacity-100 ${small ? "[@media(hover:none)]:hidden" : ""}`}
        >
          {p.label}
        </span>
      )}
    </div>
  );
  if (rest.length === 0)
    return (
      <div className="aspect-[4/3]">
        {cell(main, "(min-width: 768px) 30vw, 100vw", "h-full")}
      </div>
    );
  return (
    <div className="grid aspect-[4/3] grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] grid-rows-2 gap-1.5">
      {cell(main, "(min-width: 768px) 20vw, 60vw", "row-span-2")}
      {rest.map((p, i) => (
        <div key={i} className={rest.length === 1 ? "row-span-2" : ""}>
          {cell(p, "(min-width: 768px) 12vw, 35vw", "h-full", true)}
        </div>
      ))}
    </div>
  );
}

/** A link to a page on this site, or (in a new tab) to another website. */
function SmartLink({
  href,
  className,
  children,
}: {
  href: string;
  className: string;
  children: ReactNode;
}) {
  return href.startsWith("/") || href.startsWith("#") ? (
    <Link href={href} className={className}>
      {children}
    </Link>
  ) : (
    <a href={href} className={className} target="_blank" rel="noopener">
      {children}
    </a>
  );
}

/** The two centred buttons used when the opening shows the photograph only (headline switched off). */
function HeroButtons({
  buttonLabel,
  linkLabel,
  valuationLabel = "",
  className = "",
  tone = "dark",
}: {
  buttonLabel: string;
  linkLabel: string;
  valuationLabel?: string;
  className?: string;
  /** "dark" over the photograph; "light" on white under the illustration. */
  tone?: "dark" | "light";
}) {
  if (!buttonLabel && !linkLabel && !valuationLabel) return null;
  const outline =
    tone === "dark"
      ? "border border-ivory/80 text-ivory hover:border-ivory hover:bg-ivory hover:text-navy"
      : "border border-ink/30 text-ink hover:border-navy";
  const base =
    "group inline-flex min-h-16 items-center justify-center gap-4 px-9 font-serif text-[1.1875rem] transition-colors [font-variation-settings:'opsz'_18] xl:min-h-[4.25rem] xl:px-11 xl:text-[1.3125rem]";
  return (
    /* Side by side from tablet width, all the same width, so the row sits exactly in the middle. */
    <div
      className={`flex flex-col gap-3 sm:mx-auto sm:grid sm:w-fit sm:auto-cols-fr sm:grid-flow-col sm:gap-4 ${className}`}
    >
      {buttonLabel && (
        <Link
          href={routes.auctions}
          className={`${base} ${tone === "dark" ? "bg-ivory text-navy hover:bg-stone" : "bg-navy-deep text-ivory hover:bg-navy-soft"}`}
        >
          {buttonLabel} <Arrow />
        </Link>
      )}
      {linkLabel && (
        <Link
          href="/sell"
          className={`${base} ${tone === "dark" ? "border border-ivory/80 text-ivory hover:border-ivory hover:bg-ivory hover:text-navy" : "border border-ink/30 text-ink hover:border-navy"}`}
        >
          {linkLabel} <Arrow />
        </Link>
      )}
      {valuationLabel && (
        <Link href="/valuation" className={`${base} ${outline}`}>
          {valuationLabel} <Arrow />
        </Link>
      )}
    </div>
  );
}

/**
 * Opening with an illustration: the picture shown whole (never
 * cropped, at any screen size), its white blended into the page so it never
 * sits in a white box, with the headline and buttons underneath.
 * On laptops it is sized so the headline and buttons are visible without scrolling.
 */
function IllustrationHero({
  hero,
  image,
  sellOn,
  nextSale,
}: {
  hero: typeof home.hero;
  image: string;
  sellOn: boolean;
  nextSale?: Sale;
}) {
  const size = measured[image] ?? { width: 2172, height: 724 };
  const day = nextSale?.date
    ? new Intl.DateTimeFormat("en-GB", {
        weekday: "long",
        day: "numeric",
        month: "long",
        timeZone: "Europe/London",
      }).format(new Date(`${nextSale.date}T12:00:00Z`))
    : null;
  const label = hero.nextSaleLabel || "Next auction";
  return (
    <section aria-labelledby="hero-title">
      <div className="shell flex flex-col items-center pt-12 text-center md:pt-16">
        <h1 id="hero-title" className="sr-only">
          {hero.title}
        </h1>
        {nextSale && day ? (
          <>
            <p className="font-sans text-[0.75rem] font-[600] tracking-[0.24em] text-gold-ink uppercase md:text-[0.8125rem]">
              {label}
            </p>
            <Link
              href={routes.auctions}
              className="mt-4 font-serif text-[2.75rem] leading-[1.02] font-[350] tracking-[-0.02em] text-navy text-balance [font-variation-settings:'opsz'_72] hover:text-navy-soft md:text-[4.25rem] xl:text-[5rem]"
            >
              {nextSale.title}
            </Link>
            <p className="mt-4 flex flex-wrap items-baseline justify-center gap-x-2.5 font-serif text-[1.25rem] text-ink-soft [font-variation-settings:'opsz'_18] md:text-[1.5rem]">
              <span>{day}</span>
              <DaysToGo
                date={nextSale.date!}
                className="text-navy"
                dotClassName="text-gold"
              />
            </p>
          </>
        ) : (
          <p className="font-serif text-[2.75rem] leading-[1.02] font-[350] tracking-[-0.02em] text-navy [font-variation-settings:'opsz'_72] md:text-[4.25rem]">
            {hero.title}
          </p>
        )}
      </div>
      {/* The shopfront underneath, a signature rather than the headline: shown whole, its white blended into the page. */}
      {/* On phones the shopfront comes straight after the date and the buttons sit under it; from tablets up the buttons come first. */}
      <div className="flex flex-col">
        <div className="shell order-2 md:order-1">
          <HeroButtons
            buttonLabel={hero.buttonLabel}
            linkLabel={sellOn ? hero.linkLabel : ""}
            valuationLabel={hero.valuationLabel ?? ""}
            tone="light"
            className="mt-2 mb-10 w-full md:mt-10 md:mb-0"
          />
        </div>
        <div className="order-1 mx-auto mt-6 w-full max-w-[78rem] px-2 pb-6 md:order-2 md:mt-8 md:w-[78%] md:px-0 md:pb-10">
          <Image
            quality={90}
            src={versioned(image)}
            alt={hero.illustration?.alt ?? ""}
            width={size.width}
            height={size.height}
            preload
            sizes="(min-width: 1640px) 78rem, (min-width: 768px) 78vw, 100vw"
            className="block h-auto w-full"
          />
        </div>
      </div>
    </section>
  );
}

function ValuePoint({
  icon,
  title,
  body,
}: {
  icon: ReactNode;
  title: string;
  body: string;
}) {
  return (
    <li className={icon ? "grid grid-cols-[3.5rem_1fr] gap-5" : ""}>
      {icon && <span className="text-gold-ink">{icon}</span>}
      <div>
        <h3 className="font-serif text-[1.625rem] leading-snug [font-variation-settings:'opsz'_36]">
          {title}
        </h3>
        {body && (
          <p className="mt-2 font-serif text-[1.1875rem] leading-snug text-ink-soft [font-variation-settings:'opsz'_18]">
            {body}
          </p>
        )}
      </div>
    </li>
  );
}

const icons: Record<string, ReactNode> = {
  valuation: <IconValuation />,
  terms: <IconTerms />,
  reach: <IconReach />,
  none: null,
};

/* Fine line icons, drawn to match the 1.2px weight of the typography. */
const iconProps = {
  width: 48,
  height: 48,
  viewBox: "0 0 40 40",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.2,
  "aria-hidden": true,
} as const;

function IconValuation() {
  return (
    <svg {...iconProps}>
      <circle cx="17" cy="17" r="9" />
      <path d="M23.5 23.5L33 33M13 17h8M17 13v8" />
    </svg>
  );
}
function IconTerms() {
  return (
    <svg {...iconProps}>
      <path d="M10 5h15l6 6v24H10z" />
      <path d="M25 5v6h6M14 18h12M14 23h12M14 28h7" />
    </svg>
  );
}
function IconReach() {
  return (
    <svg {...iconProps}>
      <circle cx="20" cy="20" r="14" />
      <path d="M6 20h28M20 6c4.5 4 6.5 9 6.5 14s-2 10-6.5 14c-4.5-4-6.5-9-6.5-14S15.5 10 20 6z" />
    </svg>
  );
}
