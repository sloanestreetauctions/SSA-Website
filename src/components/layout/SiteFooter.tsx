import Link from "next/link";
import type { ReactNode } from "react";
import { auctionsPage, isPageOn, isShown, navigation, sellPage, settings, telHref, policyLinks } from "@/content";
import { SmartLink } from "@/components/ui/RichText";
import { site } from "@/lib/site";
import { InstagramIcon } from "@/components/ui/Icons";
import { LogoLockup } from "./Logo";

/** Links to a part of a page (e.g. /sell#fees-title) disappear while that part is switched off in the editor. */
function sectionIsShown(href: string) {
  if (href.includes("#fees-title")) return isShown(sellPage.fees);
  if (href.includes("#past") || href.startsWith("/auctions/past")) return isShown(auctionsPage.past);
  return true;
}

/** The navy footer, identical on every page. */
export function SiteFooter({ signup }: { signup?: ReactNode } = {}) {
  return (
    <footer className="theme-dark bg-navy-deep text-ivory">
      <div className="shell grid gap-12 pt-12 pb-10 md:pt-[2.4rem] lg:grid-cols-12 lg:gap-10">
        {/* House */}
        <div className="lg:col-span-3">
          <Link href="/" aria-label="Sloane Street Auctions — home" className="inline-block">
            <LogoLockup className="w-[12.25rem]" />
          </Link>
          <address className="mt-5 text-[0.875rem] not-italic leading-snug text-ivory/70">
            {settings.addressLines[0]}
            {/* Unseen commas keep the address readable where the line breaks are dropped (Google's snippets, screen readers). */}
            <span className="sr-only">, </span>
            <br />
            {settings.addressLines.slice(1).join(", ")}
            <span className="sr-only">. Telephone </span>
            <a href={telHref(settings.mainPhone)} className="mt-1 -mb-2.5 block w-fit pb-2.5 hover:text-ivory">
              {settings.mainPhone}
            </a>
          </address>
          {settings.instagram && (
            <a
              href={settings.instagram}
              className="mt-4 inline-flex min-h-11 items-center gap-2.5 text-[0.875rem] text-ivory/70 transition-colors hover:text-ivory"
            >
              <InstagramIcon /> Instagram
            </a>
          )}
        </div>

        {/* Navigation */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-[1fr_1.3fr_1fr] lg:col-span-6 lg:col-start-4 lg:gap-12">
          {navigation.footerColumns.map((col) => ({ ...col, links: col.links.filter((l) => isPageOn(l.href) && sectionIsShown(l.href)) })).filter((col) => col.links.length > 0).map((col) => (
            <nav key={col.heading} aria-label={col.heading}>
              <h2 className="border-b border-ivory/15 pb-2 font-serif text-[1rem] text-ivory [font-variation-settings:'opsz'_18]">
                {col.heading}
              </h2>
              <ul className="mt-3">
                {col.links.map((item) => (
                  <li key={item.href + item.label}>
                    <SmartLink
                      href={item.href}
                      className="flex min-h-12 items-center text-[0.9375rem] leading-snug text-ivory/70 transition-colors hover:text-ivory sm:block sm:min-h-0 sm:text-[0.8125rem] sm:leading-[1.6]"
                    >
                      {item.label}
                    </SmartLink>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        {/* Main action */}
        <div className="flex flex-col gap-10 lg:col-span-3 lg:col-start-10 lg:items-end">
          {navigation.footerButton && (
          <Link
            href="/valuation"
            className="inline-flex min-h-[3.75rem] self-start items-center border border-ivory/40 px-10 lg:self-auto text-[0.9375rem] font-[500] whitespace-nowrap transition-colors hover:bg-ivory hover:text-navy"
          >
            {navigation.footerButton}
          </Link>
          )}
          {signup}
        </div>
      </div>

      <div className="border-t border-ivory/10">
        <div className="shell flex flex-col gap-3 py-4 text-[0.8125rem] text-ivory/55 md:flex-row md:items-center md:justify-between">
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            <li>© {site.name}</li>
            <li>
              <a href={policyLinks.conditionsOfSale} className="hover:text-ivory">
                Conditions of Sale
              </a>
            </li>
            <li>
              <a href={policyLinks.privacy} className="hover:text-ivory">
                Privacy
              </a>
            </li>
          </ul>
          {navigation.footerNote && <p>{navigation.footerNote}</p>}
        </div>
      </div>
    </footer>
  );
}
