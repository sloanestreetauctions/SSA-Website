import { SiteEnd } from "@/components/layout/SiteEnd";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { ViewTransition } from "react";
import { LiveBar } from "@/components/sales/LiveBar";
import { NoticeBar } from "@/components/layout/NoticeBar";
import { RevealOnScroll } from "@/components/layout/RevealOnScroll";

/** Homepage: the same solid navy header as every other page, with the photograph below it. */
export default function HomeLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="relative flex flex-1 flex-col">
      <NoticeBar />
      <LiveBar />
      <SiteHeader tone="light" />
      {/* Moving between pages: the page content fades softly across (see "Page transitions" in globals.css). */}
      <ViewTransition name="page" default="page">
        <main id="main" className="flex-1">
          {children}
        </main>
      </ViewTransition>
      <SiteEnd />
      <RevealOnScroll />
    </div>
  );
}
