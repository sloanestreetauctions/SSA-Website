import { cacheLife } from "next/cache";
import { calendar } from "@/content";

/**
 * Viewing days for a sale, read from its "Viewing times" in the Auction
 * calendar: one line per day, written as "Friday 22 January | 9:30am - 6:00pm".
 * The year is worked out from the sale date (a viewing in December for a
 * January sale belongs to the year before).
 */
export type ViewingDay = { iso: string; day: string; times: string; today: boolean };
export type OnView = { title: string; saleDate: string; days: ViewingDay[]; today: ViewingDay | null };

const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];

function todayInLondon() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/London" }).format(new Date());
}

function parseDays(viewing: string, saleDate: string): Omit<ViewingDay, "today">[] {
  const saleYear = Number(saleDate.slice(0, 4));
  const saleMonth = Number(saleDate.slice(5, 7));
  const out: Omit<ViewingDay, "today">[] = [];
  for (const raw of viewing.split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    const [dayPart, ...rest] = line.split("|");
    const m = dayPart.match(/(\d{1,2})(?:st|nd|rd|th)?\s+([A-Za-z]+)/);
    if (!m) continue;
    const month = MONTHS.findIndex((name) => name.startsWith(m[2].toLowerCase().slice(0, 3))) + 1;
    if (!month) continue;
    const year = month > saleMonth ? saleYear - 1 : saleYear;
    const iso = `${year}-${String(month).padStart(2, "0")}-${String(Number(m[1])).padStart(2, "0")}`;
    out.push({
      iso,
      day: dayPart.trim(),
      times: rest.join("|").trim().replace(/\s*-\s*/g, " – ") || "",
    });
  }
  return out.sort((a, b) => a.iso.localeCompare(b.iso));
}

/**
 * The sale currently on view, if any: from its first viewing day until the
 * day of the sale itself. The day after, the normal opening hours come back.
 * Re-checked every hour, so nothing needs publishing when a viewing starts or ends.
 */
export async function getOnView(): Promise<OnView | null> {
  "use cache";
  cacheLife("hours");
  const today = todayInLondon();
  const sales = [...calendar.sales].sort((a, b) => (a.date ?? "").localeCompare(b.date ?? ""));
  for (const sale of sales) {
    if (!sale.date || !sale.viewing || sale.date < today) continue;
    const days = parseDays(sale.viewing, sale.date);
    if (!days.length || days[0].iso > today) continue;
    const marked = days.filter((d) => d.iso >= today).map((d) => ({ ...d, today: d.iso === today }));
    return { title: sale.title ?? "", saleDate: sale.date, days: marked, today: marked.find((d) => d.today) ?? null };
  }
  return null;
}
