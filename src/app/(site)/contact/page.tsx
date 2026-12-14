import Image from "next/image";
import { versioned } from "@/lib/photo-version";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import type { ReactNode } from "react";
import { Suspense } from "react";
import Link from "next/link";
import {
  contactPage,
  hasPhoto,
  isPageOn,
  isShown,
  mapsDirections,
  privateSalesPage,
  settings,
  telHref,
} from "@/content";
import { Breadcrumbs } from "@/components/ui/Editorial";
import { PhotoToCome } from "@/components/ui/PhotoToCome";
import { SplitHeader, splitMedia } from "@/components/ui/SplitHeader";
import { sectionTitle, serifText } from "@/components/ui/type";
import { EnquiryChooser } from "@/components/contact/EnquiryChooser";
import { ShowroomMap } from "@/components/contact/ShowroomMap";
import { InstagramIcon } from "@/components/ui/Icons";
import { jsonLd, organisationData } from "@/lib/structured-data";

const c = contactPage;

export const metadata: Metadata = pageMetadata("/contact", c.seo);

const underline =
  "underline decoration-ink/30 underline-offset-4 hover:decoration-ink";

/** CONTACT — built to the approved Direction C mockup. */
export default function ContactPage() {
  const photo = hasPhoto(c.hero.photo);
  // Opening hours, getting here and Private Sales: under the details beside a photograph, or as a second column when there is none.
  const more = (
    <>
      <div className="mt-9 max-w-[36rem] border-t border-line pt-6">
        {c.hero.hoursTitle && (
          <h2 className="mb-2 font-serif text-[1.75rem] [font-variation-settings:'opsz'_36]">
            {c.hero.hoursTitle}
          </h2>
        )}
        <dl className={`${serifText} text-[1.5rem]`}>
          {settings.openingHours.map(({ days: day, times: time }) => (
            <div key={day} className="grid grid-cols-[1fr_auto] py-0.5">
              <dt className="text-ink-soft">{day}</dt>
              <dd className="text-ink-soft tabular-nums">{time}</dd>
            </div>
          ))}
        </dl>
      </div>

      {c.hero.gettingHere && (
        <div className="mt-8 max-w-[36rem] border-t border-line pt-6">
          {c.hero.gettingHereTitle && (
            <h2 className="mb-2 font-serif text-[1.75rem] [font-variation-settings:'opsz'_36]">
              {c.hero.gettingHereTitle}
            </h2>
          )}
          <ul
            className={`${serifText} space-y-1.5 text-[1.25rem] leading-snug text-ink-soft`}
          >
            {c.hero.gettingHere
              .split("\n")
              .map((l) => l.trim())
              .filter(Boolean)
              .map((l, i) => (
                <li key={`${l}-${i}`}>{l}</li>
              ))}
          </ul>
        </div>
      )}

      {/* The Private Sales gallery is at a different address: shown separately so nobody goes to the wrong one. */}
      {isPageOn("/private-sales") && privateSalesPage.contact.address && (
        <div className="mt-8 max-w-[36rem] border-t border-line pt-6">
          <h2 className="mb-2 font-serif text-[1.75rem] [font-variation-settings:'opsz'_36]">
            Private Sales
          </h2>
          <p
            className={`${serifText} text-[1.25rem] leading-snug text-ink-soft`}
          >
            Our Private Sales department has its own address, separate from the
            saleroom:
          </p>
          <address
            className={`mt-2 not-italic ${serifText} text-[1.25rem] leading-snug text-ink`}
          >
            {privateSalesPage.contact.address.split("\n").map((l, i) => (
              <span key={`${l}-${i}`} className="block">
                {l}
              </span>
            ))}
          </address>
          <p className={`mt-2 ${serifText} text-[1.25rem]`}>
            {privateSalesPage.contact.phone && (
              <>
                <a
                  href={telHref(privateSalesPage.contact.phone)}
                  className={`whitespace-nowrap ${underline}`}
                >
                  {privateSalesPage.contact.phone}
                </a>
                {" · "}
              </>
            )}
            <Link href="/private-sales" className={underline}>
              About Private Sales
            </Link>
          </p>
        </div>
      )}
    </>
  );
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd(organisationData())}
      />
      {photo ? (
        <SplitHeader
          breadcrumbs={
            <Breadcrumbs items={[{ label: c.hero.eyebrow || "Contact" }]} />
          }
          media={
            photo && c.hero.photo?.onWhite ? (
              // a drawing (such as the shopfront watercolour) is shown whole, on the page itself
              <div className="relative aspect-[3/2] lg:absolute lg:inset-0 lg:aspect-auto">
                <Image
                  src={versioned(c.hero.photo.image!)}
                  alt={c.hero.photo.alt ?? ""}
                  fill
                  priority
                  sizes="(min-width: 1024px) 45vw, 100vw"
                  className="object-contain"
                />
              </div>
            ) : photo ? (
              <PhotoToCome
                photo={c.hero.photo}
                priority
                className={splitMedia}
              />
            ) : (
              <div className="flex h-full flex-col lg:pt-[3.5rem]">
                {/* With no photograph, the visiting details sit on a soft stone panel beside the contact details. */}
                <div className="flex flex-1 flex-col justify-center border-t-2 border-tan bg-[#e9e2d6] px-8 py-10 md:px-12 md:py-14 [&_.border-line]:border-ink/12 [&_h2]:mb-3 [&_h2]:font-sans [&_h2]:text-[0.75rem] [&_h2]:font-[600] [&_h2]:tracking-[0.22em] [&_h2]:text-gold-ink [&_h2]:uppercase [&>div:first-child]:mt-0 [&>div:first-child]:border-t-0 [&>div:first-child]:pt-0">
                  {more}
                </div>
              </div>
            )
          }
        >
          {c.hero.eyebrow && (
            <p className="type-eyebrow mb-5 text-ink-soft">{c.hero.eyebrow}</p>
          )}
          <h1 className="max-w-[17ch] font-serif text-[3rem] leading-[1.05] font-[350] tracking-[-0.02em] text-navy [font-variation-settings:'opsz'_72] md:text-[4.25rem] xl:text-[5rem]">
            {c.hero.title}
          </h1>
          {c.hero.text && (
            <p
              className={`mt-6 max-w-[36rem] ${serifText} text-[1.3125rem] leading-[1.5] text-ink-soft`}
            >
              {c.hero.text}
            </p>
          )}

          <ul
            className={`mt-9 space-y-6 ${serifText} text-[1.5rem] leading-snug`}
          >
            <Detail icon={<IconPin />}>
              <span className="mb-1 block font-sans text-[0.8125rem] tracking-[0.14em] text-ink-soft uppercase">
                Saleroom
              </span>
              {settings.addressLines.map((l) => (
                <span key={l} className="block">
                  {l}
                </span>
              ))}
              {c.hero.mapsLinkLabel && (
                <a
                  href={mapsDirections}
                  target="_blank"
                  rel="noopener"
                  className={`mt-1 inline-block text-[1.0625rem] text-ink-soft ${underline}`}
                >
                  {c.hero.mapsLinkLabel} <span aria-hidden="true">→</span>
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              )}
            </Detail>
            <Detail icon={<IconPhone />}>
              <a href={telHref(settings.mainPhone)} className={underline}>
                {settings.mainPhone}
              </a>
              {settings.otherPhone && (
                <>
                  <br />
                  <a href={telHref(settings.otherPhone)} className={underline}>
                    {settings.otherPhone}
                  </a>
                </>
              )}
            </Detail>
            <Detail icon={<IconMail />}>
              <a
                href={`mailto:${settings.generalEmail}`}
                className={`break-all ${underline}`}
              >
                {settings.generalEmail}
              </a>
            </Detail>
            {settings.instagram && (
              <Detail icon={<InstagramIcon size={22} />}>
                <a href={settings.instagram} className={underline}>
                  Instagram
                </a>
              </Detail>
            )}
          </ul>

          {photo ? more : null}
        </SplitHeader>
      ) : (
        <ContactWithoutPhoto />
      )}

      {isShown(c.map) && <ShowroomMap />}

      {isShown(c.enquiries) && (
        <section
          id="enquiries"
          aria-label={c.enquiries.title || "Enquiries"}
          className="shell scroll-mt-8 py-20 md:py-24"
        >
          <div
            className={`grid gap-10 lg:gap-16 ${c.enquiries.title || c.enquiries.text ? "lg:grid-cols-[22rem_1fr]" : ""}`}
          >
            {(c.enquiries.title || c.enquiries.text) && (
              <div>
                {c.enquiries.title && (
                  <h2 className={sectionTitle}>{c.enquiries.title}</h2>
                )}
                {c.enquiries.text && (
                  <p
                    className={`mt-4 ${serifText} text-[1.25rem] text-ink-soft`}
                  >
                    {c.enquiries.text}
                  </p>
                )}
              </div>
            )}
            <Suspense fallback={null}>
              <EnquiryChooser />
            </Suspense>
          </div>
        </section>
      )}
    </>
  );
}

function Detail({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <li className="grid grid-cols-[3rem_1fr] items-start">
      <span className="pt-0.5 text-ink-soft">{icon}</span>
      <div>{children}</div>
    </li>
  );
}

const iconProps = {
  width: 34,
  height: 34,
  viewBox: "0 0 28 28",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.2,
  "aria-hidden": true,
} as const;
function IconPin() {
  return (
    <svg {...iconProps}>
      <path d="M14 26s8-7.6 8-13.4A8 8 0 006 12.6C6 18.4 14 26 14 26z" />
      <circle cx="14" cy="12.5" r="3" />
    </svg>
  );
}
function IconPhone() {
  return (
    <svg {...iconProps}>
      <path d="M8 3.5l3.5 5-2.2 2.2c1.3 2.8 3.4 4.9 6.2 6.2l2.2-2.2 5 3.5-1.6 3.4c-.5 1-1.6 1.6-2.7 1.3C11 21 6.9 16.9 5.1 10.6c-.3-1.1.3-2.2 1.3-2.7z" />
    </svg>
  );
}
function IconMail() {
  return (
    <svg {...iconProps}>
      <rect x="3" y="6.5" width="22" height="15" />
      <path d="M3.5 7l10.5 8.5L24.5 7" />
    </svg>
  );
}

/**
 * CONTACT WITHOUT A PHOTOGRAPH — the heading across the top, three cards for
 * the ways to reach the house (visit, call, email), each with one clear action,
 * and below them a ruled row for opening hours, getting here and Private Sales.
 */
function ContactWithoutPhoto() {
  const hours = settings.openingHours;
  const card =
    "group relative flex flex-col border border-ink/12 bg-paper p-7 transition-[border-color,box-shadow,translate] duration-500 ease-(--ease-gallery) before:absolute before:inset-x-0 before:top-0 before:h-[2px] before:origin-left before:scale-x-0 before:bg-tan before:transition-transform before:duration-500 hover:-translate-y-1 hover:border-ink/20 hover:shadow-[0_22px_40px_-24px_rgba(5,19,39,.35)] hover:before:scale-x-100 md:p-9";
  const label =
    "font-sans text-[0.75rem] font-[600] tracking-[0.2em] text-gold-ink uppercase";
  const action =
    "mt-auto inline-flex items-center gap-2 pt-8 font-serif text-[1.0625rem] text-navy";
  return (
    <header className="bg-[#f2ede7]">
      <div className="shell pt-8 pb-16 md:pb-24">
        <Breadcrumbs items={[{ label: c.hero.eyebrow || "Contact" }]} />
        <div className="mt-10 grid gap-6 md:mt-14 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            {c.hero.eyebrow && (
              <p className="type-eyebrow mb-5 text-ink-soft">
                {c.hero.eyebrow}
              </p>
            )}
            <h1 className="font-serif text-[3rem] leading-[1.03] font-[350] tracking-[-0.02em] text-navy [font-variation-settings:'opsz'_72] md:text-[4.5rem] xl:text-[5.25rem]">
              {c.hero.title}
            </h1>
          </div>
          {c.hero.text && (
            <p
              className={`${serifText} max-w-[28rem] text-[1.3125rem] leading-[1.5] text-ink-soft lg:col-span-4 lg:pb-3`}
            >
              {c.hero.text}
            </p>
          )}
        </div>

        <ul className="mt-12 grid gap-5 md:mt-16 md:grid-cols-3 md:gap-6">
          <li>
            <a
              href={mapsDirections}
              target="_blank"
              rel="noopener"
              className={`${card} h-full`}
            >
              <span className="text-gold-ink">
                <IconPin />
              </span>
              <span className={`${label} mt-6`}>Visit the saleroom</span>
              <span
                className={`${serifText} mt-3 text-[1.5rem] leading-snug text-ink`}
              >
                {settings.addressLines.map((l) => (
                  <span key={l} className="block">
                    {l}
                  </span>
                ))}
              </span>
              <span className={action}>
                Get directions{" "}
                <span
                  aria-hidden="true"
                  className="transition-transform group-hover:translate-x-1"
                >
                  →
                </span>
                <span className="sr-only"> (opens in a new tab)</span>
              </span>
            </a>
          </li>
          <li>
            <a href={telHref(settings.mainPhone)} className={`${card} h-full`}>
              <span className="text-gold-ink">
                <IconPhone />
              </span>
              <span className={`${label} mt-6`}>Call us</span>
              <span
                className={`${serifText} mt-3 text-[1.75rem] leading-snug text-ink tabular-nums`}
              >
                {settings.mainPhone}
              </span>
              {hours[0] && (
                <span
                  className={`${serifText} mt-2 text-[1.0625rem] text-ink-soft`}
                >
                  {hours.map((h) => `${h.days}, ${h.times}`).join(" · ")}
                </span>
              )}
              <span className={action}>
                Call now{" "}
                <span
                  aria-hidden="true"
                  className="transition-transform group-hover:translate-x-1"
                >
                  →
                </span>
              </span>
            </a>
          </li>
          <li>
            <a
              href={`mailto:${settings.generalEmail}`}
              className={`${card} h-full`}
            >
              <span className="text-gold-ink">
                <IconMail />
              </span>
              <span className={`${label} mt-6`}>Write to us</span>
              <span
                className={`${serifText} mt-3 text-[1.375rem] leading-snug break-all text-ink`}
              >
                {settings.generalEmail}
              </span>
              <span className={action}>
                Send an email{" "}
                <span
                  aria-hidden="true"
                  className="transition-transform group-hover:translate-x-1"
                >
                  →
                </span>
              </span>
            </a>
          </li>
        </ul>

        <div className="mt-14 grid gap-10 border-t border-ink/15 pt-10 md:mt-16 md:grid-cols-3 md:gap-8">
          <div>
            <h2 className={label}>{c.hero.hoursTitle || "Opening hours"}</h2>
            <dl className={`${serifText} mt-4 text-[1.1875rem]`}>
              {hours.map(({ days, times }) => (
                <div
                  key={days}
                  className="flex justify-between gap-4 border-b border-ink/10 py-1.5"
                >
                  <dt className="text-ink-soft">{days}</dt>
                  <dd className="tabular-nums text-ink">{times}</dd>
                </div>
              ))}
              <div className="flex justify-between gap-4 py-1.5">
                <dt className="text-ink-soft">Saturday – Sunday</dt>
                <dd className="text-ink-soft">Closed</dd>
              </div>
            </dl>
            {settings.instagram && (
              <a
                href={settings.instagram}
                className={`mt-6 inline-flex items-center gap-2.5 ${serifText} text-[1.0625rem] ${underline}`}
              >
                <InstagramIcon size={18} /> Follow us on Instagram
              </a>
            )}
          </div>
          {c.hero.gettingHere && (
            <div>
              <h2 className={label}>
                {c.hero.gettingHereTitle || "Getting here"}
              </h2>
              <ul
                className={`${serifText} mt-4 space-y-3 text-[1.1875rem] leading-snug text-ink-soft`}
              >
                {c.hero.gettingHere
                  .split("\n")
                  .map((l) => l.trim())
                  .filter(Boolean)
                  .map((l, i) => (
                    <li key={`${l}-${i}`}>{l}</li>
                  ))}
              </ul>
            </div>
          )}
          {isPageOn("/private-sales") && privateSalesPage.contact.address && (
            <div>
              <h2 className={label}>Private Sales</h2>
              <p
                className={`${serifText} mt-4 text-[1.1875rem] leading-snug text-ink-soft`}
              >
                A separate gallery, at
              </p>
              <address
                className={`${serifText} mt-1 text-[1.1875rem] leading-snug text-ink not-italic`}
              >
                {privateSalesPage.contact.address.split("\n").map((l, i) => (
                  <span key={`${l}-${i}`} className="block">
                    {l}
                  </span>
                ))}
              </address>
              <p className={`${serifText} mt-3 text-[1.1875rem]`}>
                {privateSalesPage.contact.phone && (
                  <>
                    <a
                      href={telHref(privateSalesPage.contact.phone)}
                      className={`whitespace-nowrap ${underline}`}
                    >
                      {privateSalesPage.contact.phone}
                    </a>
                    {" · "}
                  </>
                )}
                <Link href="/private-sales" className={underline}>
                  About Private Sales
                </Link>
              </p>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
