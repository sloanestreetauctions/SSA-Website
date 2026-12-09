"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Sections further down a page rise gently into place as they scroll into
 * view. Only sections below the fold at load are affected (nothing on screen
 * ever disappears), nothing happens for visitors who ask for reduced motion,
 * and without JavaScript every section is simply shown. Styles: globals.css
 * ("Reveal on scroll").
 */
export function RevealOnScroll() {
  const pathname = usePathname();
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    const sections = [...document.querySelectorAll<HTMLElement>("#main section")].filter(
      (el) => !el.parentElement?.closest("section") && el.getBoundingClientRect().top > window.innerHeight * 0.9,
    );
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.setAttribute("data-revealed", "");
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    const clear = (bg: string) => bg === "transparent" || /rgba\(.*,\s*0\)$/.test(bg);
    /** The colour showing behind an element: the nearest one painted on it or around it. */
    const groundOf = (el: HTMLElement | null) => {
      for (let node = el; node; node = node.parentElement) {
        const bg = getComputedStyle(node).backgroundColor;
        if (!clear(bg)) return bg;
      }
      return null;
    };
    const painted: HTMLElement[] = [];
    for (const el of sections) {
      // While a section fades in, white-backed photos in it can't blend into the page behind and flash white.
      // A see-through section is given the page's own colour to blend into instead; it looks exactly the same.
      const behind = clear(getComputedStyle(el).backgroundColor) ? groundOf(el.parentElement) : null;
      if (behind) {
        el.style.backgroundColor = behind;
        painted.push(el);
      }
      el.setAttribute("data-reveal", "");
      observer.observe(el);
    }
    return () => {
      observer.disconnect();
      for (const el of painted) el.style.backgroundColor = "";
      for (const el of sections) {
        el.removeAttribute("data-reveal");
        el.removeAttribute("data-revealed");
      }
    };
  }, [pathname]);
  return null;
}
