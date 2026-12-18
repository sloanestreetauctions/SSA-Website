import { cacheLife } from "next/cache";
import { easyLive } from "@/content";

/**
 * The auctions listed on the Easy Live auction site's own Upcoming Auctions
 * page (auctions.sloanestreetauctions.com/auctions/), read the way a visitor
 * sees it. Whatever is set up in Easy Live — a new sale, a test sale, a sale
 * going live — shows on this website within about a minute, with Easy Live's
 * own buttons: Register to bid, Watch / bid live and View catalogue.
 *
 * If Easy Live cannot be reached the list is simply empty and the website
 * carries on with the Auction calendar alone.
 */
export type EasyLiveAuction = {
  /** The auction's id in Easy Live addresses (first part after /catalogue/). */
  id: string;
  title: string;
  /** YYYY-MM-DD and HH:MM, London time. */
  date: string | null;
  time: string | null;
  /** "live" (a live auction) or "timed". */
  kind: "live" | "timed";
  /** Easy Live shows "Live Now" on it. */
  liveNow: boolean;
  catalogue: string;
  /** False while Easy Live shows "Coming Soon" instead of the catalogue. */
  catalogueReady: boolean;
  register: string;
  /** The live bidding window (Easy Live opens it as a pop-up). */
  bidLive: string;
  image: string | null;
};

const decode = (s: string) =>
  s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&nbsp;/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();

const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];

/** "Fri 18th December 2026 from 9:59am" → ["2026-12-18", "09:59"] (used when the page has no machine-readable date). */
function dateFromText(text: string): [string | null, string | null] {
  const d = text.match(/\b(\d{1,2})(?:st|nd|rd|th)?\s+(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{4})/i);
  if (!d) return [null, null];
  const date = `${d[3]}-${String(MONTHS.indexOf(d[2].toLowerCase()) + 1).padStart(2, "0")}-${d[1].padStart(2, "0")}`;
  const t = text.slice(d.index! + d[0].length).match(/from\s+(\d{1,2})(?::(\d{2}))?\s*(am|pm)/i);
  if (!t) return [date, null];
  let h = Number(t[1]) % 12;
  if (t[3].toLowerCase() === "pm") h += 12;
  return [date, `${String(h).padStart(2, "0")}:${t[2] ?? "00"}`];
}

/** Reads one Easy Live listing page into auctions (exported for testing). */
export function parseEasyLiveList(html: string, site: string): EasyLiveAuction[] {
  const start = html.indexOf('class="auction-list"', html.indexOf('class="auction-list title-wrapper"') + 1);
  if (start < 0) return [];
  const body = html.slice(start);
  const blocks = body.split(/<div class="auc[0-9a-f]{8,}[^"]*">/i).slice(1);
  const abs = (path: string) => new URL(decode(path), site).toString();
  const out: EasyLiveAuction[] = [];
  for (const block of blocks) {
    const cat = block.match(/href="(\/catalogue\/([0-9a-f]{32})\/[0-9a-f]{32}\/[^"/]+\/)"/i);
    if (!cat) continue;
    const id = cat[2].toLowerCase();
    const catalogue = abs(cat[1]);
    const ld = block.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/i)?.[1] ?? "";
    const name = ld.match(/"name":\s*"([^"]*)"/)?.[1];
    const h4 = block.match(/<h4 class="auction-title">\s*<a[^>]*>([\s\S]*?)<\/a>/i)?.[1];
    const title = decode(name ?? h4 ?? "").replace(/<[^>]+>/g, "");
    const startDate = decode(ld.match(/"startDate":\s*"([^"]*)"/)?.[1] ?? "");
    let [date, time]: (string | null)[] = startDate ? [startDate.slice(0, 10), startDate.slice(11, 16) || null] : [null, null];
    if (!date) [date, time] = dateFromText(decode(block.replace(/<[^>]+>/g, " ")));
    // Easy Live's own "Register to Bid" button (e.g. /auction-registration/<id>/<name>/).
    const register =
      block.match(/<a[^>]*href="([^"]+)"[^>]*>\s*Register to Bid\s*<\/a>/i)?.[1] ??
      block.match(/href="(\/auction-registration\/[^"]+)"/i)?.[1] ??
      block.match(/href="(\/catalogue\/[^"]*\/register\/)"/i)?.[1];
    const slug = cat[1].split("/").filter(Boolean).pop();
    const catalogueReady = !/>\s*Coming Soon\s*</i.test(block);
    const live = block.match(/showBiddingConsole\('([^']+)'\)/i)?.[1];
    const image = block.match(/<img[^>]*src="(https:\/\/content\.easyliveauction\.com\/[^"]+)"/i)?.[1] ?? null;
    out.push({
      id,
      title,
      date: /^\d{4}-\d{2}-\d{2}$/.test(date ?? "") ? date : null,
      time,
      kind: /aucTypeT/.test(block.slice(0, 200)) ? "timed" : "live",
      liveNow: /Live(&nbsp;|\s)Now/i.test(block),
      catalogue,
      catalogueReady,
      register: register ? abs(register) : abs(`/auction-registration/${id}/${slug}/`),
      bidLive: live ? abs(live) : `${catalogue}bid-live/`,
      image,
    });
  }
  return out;
}

export async function getEasyLiveAuctions(): Promise<EasyLiveAuction[]> {
  if (!easyLive.site) return [];
  return readUpcoming(easyLive.site);
}

async function readUpcoming(site: string): Promise<EasyLiveAuction[]> {
  "use cache";
  // Checked about once a minute, so a new or newly live sale on Easy Live appears here quickly.
  cacheLife({ stale: 30, revalidate: 60, expire: 900 });
  try {
    // EASY_LIVE_LIST_URL only for testing against a saved copy of the page; normally unset.
    const res = await fetch(process.env.EASY_LIVE_LIST_URL || new URL("/auctions/", site), {
      headers: { "user-agent": "SloaneStreetAuctionsWebsite/1.0 (+https://www.sloanestreetauctions.com)" },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return [];
    return parseEasyLiveList(await res.text(), site);
  } catch {
    return [];
  }
}
