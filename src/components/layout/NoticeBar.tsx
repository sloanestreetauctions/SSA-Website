import { cacheLife } from "next/cache";
import { settings } from "@/content";
import { isoDateIn } from "@/lib/london-date";

/** Whether the notice is showing today (London), re-checked every hour so it comes and goes by itself. */
async function noticeToday(): Promise<string | null> {
  "use cache";
  cacheLife("hours");
  const n = (settings as { notice?: { text?: string | null; from?: string | null; until?: string | null } }).notice;
  const text = n?.text?.trim();
  if (!text) return null;
  const today = isoDateIn();
  if (n?.from && today < n.from) return null;
  if (n?.until && today > n.until) return null;
  return text;
}

/** A thin bar across the top of every page (Settings → Notice bar), e.g. for holiday closing. */
export async function NoticeBar() {
  const text = await noticeToday();
  if (!text) return null;
  return (
    <aside aria-label="Notice" className="border-b border-line bg-[#ebe4d8] text-navy-deep">
      <p className="shell py-2.5 text-center font-serif text-[0.9375rem] leading-snug [font-variation-settings:'opsz'_18] sm:text-[1rem]">
        {text}
      </p>
    </aside>
  );
}
