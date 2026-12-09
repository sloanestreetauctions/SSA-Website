import { easyLive } from "@/content";

/**
 * SEARCH LOTS — a plain search form that opens the results on the Easy Live
 * auction site. Shown once the lot search address is set in the editor
 * (Auction calendar → Easy Live links); the visitor's words are added after it.
 */
export function LotSearch() {
  if (!easyLive.lotSearch) return null;
  let url: URL;
  try {
    url = new URL(easyLive.lotSearch);
  } catch {
    return null;
  }
  const params = [...url.searchParams.entries()];
  const blank = params.findLast(([, v]) => v === "");
  const name = blank?.[0] ?? "q";
  const hidden = params.filter(([k]) => k !== name);

  return (
    <form
      role="search"
      method="get"
      action={`${url.origin}${url.pathname}`}
      className="mt-10 grid gap-x-4 gap-y-2 border border-line bg-paper px-5 py-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end md:px-7 md:py-6"
    >
      <label htmlFor="lot-search" className="font-sans text-[0.75rem] font-[600] tracking-[0.16em] text-gold-ink uppercase sm:col-span-2">
        Search lots
      </label>
      {hidden.map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v} />
      ))}
      <div className="flex min-h-14 items-center gap-3 border border-stone-deep bg-white px-4 focus-within:border-navy">
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.3" className="shrink-0 text-ink-soft">
          <circle cx="7.5" cy="7.5" r="5.5" />
          <path d="M12 12l5 5" />
        </svg>
        <input
          id="lot-search"
          type="search"
          name={name}
          required
          placeholder="Artist, maker or object"
          className="min-w-0 flex-1 bg-transparent font-serif text-[1.1875rem] text-ink outline-none placeholder:text-ink-soft/70 [font-variation-settings:'opsz'_18]"
        />
      </div>
      <button
        type="submit"
        className="inline-flex min-h-14 items-center justify-center gap-3.5 bg-navy-deep px-8 font-serif text-[1.125rem] text-ivory hover:bg-navy-soft"
      >
        Search lots <span aria-hidden="true">→</span>
      </button>
      <p className="font-serif text-[0.9375rem] text-ink-soft [font-variation-settings:'opsz'_18] sm:col-span-2">
        Searches every lot in our current and past catalogues, on our bidding site.
      </p>
    </form>
  );
}
