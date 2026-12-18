import { isoDateIn } from "@/lib/london-date";
import { cacheLife } from "next/cache";
import { calendar, easyLive } from "@/content";
import { getEasyLiveAuctions, type EasyLiveAuction } from "@/lib/easy-live-feed";

/**
 * The sales listed in the editor's Auction calendar, split into upcoming and
 * past by date. A sale counts as upcoming on its own day, and moves to Past
 * auctions the day after. The split is cached against the sales themselves, so
 * an edit in the calendar shows immediately, and re-checked every hour, so
 * nothing needs republishing when a sale or deadline date passes.
 */
export type Sale = (typeof calendar.sales)[number] & {
  /** "timed": a timed online sale held on The Saleroom. Anything else: a live auction on Easy Live. */
  kind?: string | null;
  closingDate?: string | null;
  /** True while the sale's consignment deadline is today or later. */
  consigning: boolean;
  /** True on the day of the sale itself (London time), or while Easy Live shows it as Live Now. */
  live: boolean;
  /** This sale's own Register to bid page on Easy Live, when it has a catalogue there. */
  registerLink?: string | null;
  /** Set up on Easy Live but not (yet) in the Auction calendar: shown from Easy Live alone. */
  fromEasyLive?: boolean;
};

/** Today's date in London as YYYY-MM-DD (the same form the editor saves dates in). */
function todayInLondon() {
  return isoDateIn();
}

type CalendarSale = (typeof calendar.sales)[number];

/** The sales as entered in the editor; passed in so any edit gives a fresh result straight away. */
export async function getSales() {
  // Easy Live's own Upcoming Auctions list, checked about once a minute.
  const feed = await getEasyLiveAuctions();
  return splitSales(calendar.sales, feed);
}

const auctionId = (link?: string | null) => link?.match(/\/catalogue\/([0-9a-f]{32})\//i)?.[1]?.toLowerCase() ?? null;
/** Easy Live's Register to Bid page for a catalogue address: /auction-registration/<id>/<name>/. */
const registrationFor = (catalogue: string) => {
  const u = new URL(catalogue);
  const [, id, , name] = u.pathname.split("/").filter(Boolean);
  return new URL(`/auction-registration/${id}/${name}/`, u.origin).toString();
};
const slash = (url: string) => (url.endsWith("/") ? url : `${url}/`);
const onEasyLive = (link?: string | null) => {
  if (!link || !easyLive.site) return false;
  try {
    return new URL(link).host === new URL(easyLive.site).host;
  } catch {
    return false;
  }
};

/**
 * Joins the Auction calendar with Easy Live. A calendar sale takes its Easy Live
 * catalogue, Register to bid and live bidding links from the matching Easy Live
 * auction (same catalogue, or the same day); an Easy Live auction that is not
 * in the calendar is added from Easy Live alone, so nothing set up there is missed.
 */
function withEasyLive(sales: readonly CalendarSale[], feed: readonly EasyLiveAuction[], today: string) {
  const used = new Set<string>();
  const merged = sales.map((s) => {
    const own = auctionId(s.catalogueLink);
    const el =
      feed.find((a) => !used.has(a.id) && own && a.id === own) ??
      (own || (s as { kind?: string | null }).kind === "timed" ? undefined : feed.find((a) => !used.has(a.id) && a.date && a.date === s.date));
    if (el) used.add(el.id);
    const catalogue = s.catalogueLink || (el?.catalogueReady ? el.catalogue : null) || null;
    const easyLiveCatalogue = catalogue && onEasyLive(catalogue) ? slash(catalogue) : null;
    return {
      ...s,
      catalogueLink: catalogue,
      registerLink: el?.register ?? (easyLiveCatalogue ? registrationFor(easyLiveCatalogue) : null),
      liveLink: s.liveLink || el?.bidLive || (easyLiveCatalogue ? `${easyLiveCatalogue}bid-live/` : null),
      easyLiveNow: el?.liveNow ?? false,
    };
  });
  for (const a of feed) {
    if (used.has(a.id)) continue;
    merged.push({
      title: a.title,
      kind: a.kind,
      date: a.date ?? today,
      time: a.time,
      catalogueLink: a.catalogueReady ? a.catalogue : null,
      registerLink: a.register,
      liveLink: a.bidLive,
      easyLiveNow: a.liveNow,
      fromEasyLive: true,
      featuredLots: [],
    } as unknown as (typeof merged)[number]);
  }
  return merged;
}

async function splitSales(sales: readonly CalendarSale[], feed: readonly EasyLiveAuction[]) {
  "use cache";
  cacheLife("hours");
  const today = todayInLondon();
  const sorted: Sale[] = withEasyLive(sales, feed, today)
    .sort((a, b) => (a.date ?? "").localeCompare(b.date ?? ""))
    .map(({ easyLiveNow, ...s }) => ({
      ...s,
      consigning: Boolean(s.consignmentDeadline && s.consignmentDeadline >= today),
      live: s.date === today || easyLiveNow,
    }));
  /** A timed online sale stays upcoming until bidding closes; a live auction until its day has passed. */
  const lastDay = (s: Sale) => (s.kind === "timed" && s.closingDate ? s.closingDate : (s.date ?? ""));
  return {
    upcoming: sorted.filter((s) => lastDay(s) >= today || s.live),
    /** Sales happening today that have a live bidding link. */
    liveNow: sorted.filter((s) => s.live && s.liveLink),
    past: sorted.filter((s) => lastDay(s) < today && !s.live && !s.fromEasyLive).reverse(),
    /** The upcoming sale whose consignment deadline comes soonest (still open), if any. */
    nextConsignment:
      sorted
        .filter((s) => s.consigning && (s.date ?? "") >= today)
        .sort((a, b) => (a.consignmentDeadline ?? "").localeCompare(b.consignmentDeadline ?? ""))[0] ?? null,
  };
}
