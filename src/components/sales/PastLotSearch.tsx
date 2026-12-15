import { calendar } from "@/content";

/**
 * A search box for every lot from past sales. It hands the words straight to
 * Easy Live's own "Search Past Auctions" (the results page lives on
 * auctions.sloanestreetauctions.com), so it always covers every sale they hold.
 */
export function PastLotSearch() {
  const site = (calendar.easyLive?.site ?? "").replace(/\/$/, "");
  if (!site) return null;
  return (
    <form
      role="search"
      action={`${site}/catalogue/`}
      method="get"
      className="mt-10 max-w-[44rem] border-t border-line pt-8"
    >
      <input type="hidden" name="searchType" value="allauction" />
      <input type="hidden" name="searchOption" value="5" />
      <label htmlFor="past-search" className="type-eyebrow block text-ink-soft">
        Search past lots
      </label>
      <div className="mt-3 flex items-stretch gap-3">
        <div className="relative flex-1">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="pointer-events-none absolute top-1/2 left-0 size-5 -translate-y-1/2 text-ink-soft"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <circle cx="10.5" cy="10.5" r="6.5" />
            <path d="m15.5 15.5 5 5" strokeLinecap="round" />
          </svg>
          <input
            id="past-search"
            name="searchTerm"
            type="search"
            required
            minLength={3}
            maxLength={70}
            placeholder="An artist or an object"
            className="h-12 w-full border-0 border-b border-ink/40 bg-transparent pr-2 pl-8 font-serif text-[1.25rem] text-ink placeholder:text-ink-soft/70 focus:border-navy focus:outline-none [font-variation-settings:'opsz'_18]"
          />
        </div>
        <button
          type="submit"
          className="h-12 shrink-0 bg-navy-deep px-6 font-serif text-[1.0625rem] text-ivory transition-colors hover:bg-navy"
        >
          Search
        </button>
      </div>
      <p className="mt-3 text-[0.875rem] text-ink-soft">
        Searches every lot from our past sales, with hammer prices, on our bidding site.
      </p>
    </form>
  );
}
