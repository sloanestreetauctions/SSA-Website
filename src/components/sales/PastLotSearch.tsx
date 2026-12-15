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
    <form role="search" action={`${site}/catalogue/`} method="get" className="w-full sm:w-[22rem]">
      <input type="hidden" name="searchType" value="allauction" />
      <input type="hidden" name="searchOption" value="5" />
      <label htmlFor="past-search" className="sr-only">
        Search every lot from our past sales
      </label>
      <div className="flex h-11 items-center border-b border-ink/35 focus-within:border-navy">
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="size-[1.125rem] shrink-0 text-ink-soft"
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
          placeholder="Search past lots"
          className="h-full w-full min-w-0 flex-1 border-0 bg-transparent px-3 font-serif text-[1.0625rem] text-ink placeholder:text-ink-soft/75 focus:outline-none [font-variation-settings:'opsz'_18]"
        />
        <button
          type="submit"
          className="inline-flex h-full shrink-0 items-center gap-1.5 pl-2 font-sans text-[0.8125rem] font-[500] tracking-[0.04em] text-navy hover:text-navy-soft"
        >
          Search <span aria-hidden="true">→</span>
        </button>
      </div>
    </form>
  );
}
