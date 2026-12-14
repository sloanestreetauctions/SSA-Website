import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The editor (Keystatic, GitHub mode) moves to 127.0.0.1 for GitHub sign-in on your computer;
  // allow it to load the site's development files from there. Has no effect on the live site.
  allowedDevOrigins: ["127.0.0.1"],
  // Cache Components: pages are prerendered where possible; data functions
  // opt in to caching with "use cache" (see src/lib/catalogue/index.ts).
  cacheComponents: true,
  partialPrefetching: true,
  // Don't advertise which software runs the site.
  poweredByHeader: false,

  // Security headers on every page and file: force HTTPS, stop other sites showing this one
  // inside a frame (click-jacking), stop browsers guessing file types, share less with other
  // sites, and switch off camera, microphone and location, which the site never needs.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Strict-Transport-Security", value: "max-age=63072000" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'self'; base-uri 'self'; object-src 'none'" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
        ],
      },
    ];
  },

  // Removed pages: send any old links to the auctions page.
  async redirects() {
    return [
      { source: "/departments", destination: "/auctions", permanent: false },
      { source: "/departments/:slug", destination: "/auctions", permanent: false },
      // Catalogues, lots and search now live on the Easy Live auction site.
      { source: "/auctions/:slug((?!past$).+)", destination: "/auctions", permanent: false },
      { source: "/search", destination: "/auctions", permanent: false },

      // Addresses from the previous website, so Google results and bookmarks keep working.
      // Permanent (308), so search engines move their ranking to the new page.
      { source: "/about-us", destination: "/about", permanent: true },
      { source: "/history", destination: "/about", permanent: true },
      { source: "/meet-the-team", destination: "/about/team", permanent: true },
      { source: "/contact-us", destination: "/contact", permanent: true },
      { source: "/selling", destination: "/sell", permanent: true },
      { source: "/buying", destination: "/how-to-buy", permanent: true },
      { source: "/faq", destination: "/faqs", permanent: true },
      { source: "/collection---shipping", destination: "/how-to-buy", permanent: true },
      // No shipping policy: shipping is not offered.
      { source: "/shipping-policy", destination: "/how-to-buy", permanent: true },
      { source: "/auction-results", destination: "/auctions/past", permanent: true },
      { source: "/news", destination: "/about/news", permanent: true },
      { source: "/news/:path*", destination: "/about/news", permanent: true },
      { source: "/our-history", destination: "/about", permanent: true },
      { source: "/buyers-guide", destination: "/how-to-buy", permanent: true },
      { source: "/sellers-guide", destination: "/sell", permanent: true },
      { source: "/upcoming-auctions", destination: "/auctions", permanent: true },
      { source: "/past-auctions", destination: "/auctions/past", permanent: true },
      // /register, /login, /catalogue/… and /auction-registration/… forward to the Easy Live
      // auction site: see src/app/(easy-live)/.
    ];
  },

  images: {
    formats: ["image/avif", "image/webp"],
    // Fine art deserves near-lossless photographs: 90 rather than the default 75.
    qualities: [90],
    // Only images inside /public are optimised for now. When Easy Live
    // provides an official image host, add it to `remotePatterns` here.
    localPatterns: [
      // Editor photographs carry a ?v= fingerprint so a replaced photo is never served stale
      // (see src/lib/photo-version.ts).
      { pathname: "/images/pages/**" },
      { pathname: "/brand/**", search: "" },
    ],
  },

  turbopack: {
    // This folder is the project: stops Next.js looking for (and warning about)
    // stray package files in folders above it, e.g. the home folder.
    root: __dirname,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
