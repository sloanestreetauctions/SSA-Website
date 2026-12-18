"use client";

import type { ReactNode } from "react";

/**
 * Opens Easy Live's live bidding window (video and bidding console) the way
 * Easy Live's own "Watch Live" button does: a large pop-up window. If the
 * browser blocks pop-ups, the link simply opens it in a new tab instead.
 */
export function LiveBidLink({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener"
      className={className}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        // Phones and small screens: a normal new tab works better than a pop-up.
        if (window.innerWidth < 900) return;
        const w = window.open(href, "ssa-live-bidding", "scrollbars=1,width=1250,height=700,resizable=yes");
        if (w) {
          e.preventDefault();
          w.focus();
        }
      }}
    >
      {children}
    </a>
  );
}
