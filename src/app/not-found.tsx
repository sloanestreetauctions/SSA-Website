import type { Metadata } from "next";
import { SiteEnd } from "@/components/layout/SiteEnd";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { LiveBar } from "@/components/sales/LiveBar";
import { NoticeBar } from "@/components/layout/NoticeBar";
import { NotFoundContent } from "@/components/ui/NotFoundContent";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

/** Addresses that don't exist anywhere on the site: the full page, with header and footer. */
export default function NotFound() {
  return (
    <>
      <NoticeBar />
      <LiveBar />
      <SiteHeader tone="light" />
      <main id="main" className="flex flex-1 flex-col">
        <NotFoundContent />
      </main>
      <SiteEnd />
    </>
  );
}
