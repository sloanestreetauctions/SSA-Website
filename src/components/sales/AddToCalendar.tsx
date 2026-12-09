import type { Sale } from "@/lib/sales";
import { googleCalendarUrl, saleEventId } from "@/lib/calendar-event";

/** Add to calendar: Google, or a file that Apple Calendar and Outlook open. */
export function AddToCalendar({ sale, variant = "button", align = "left" }: { sale: Sale; variant?: "button" | "link"; align?: "left" | "right" }) {
  const summary =
    variant === "button"
      ? "min-h-12 gap-2.5 border border-ink/25 px-5 hover:border-navy"
      : "min-h-11 gap-2 hover:text-navy";
  return (
    <details className="group/cal relative z-30">
      <summary
        className={`inline-flex cursor-pointer list-none items-center font-sans text-[0.9375rem] text-ink [&::-webkit-details-marker]:hidden ${summary}`}
      >
        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.2">
          <rect x="1.5" y="2.5" width="13" height="12" rx="1" />
          <path d="M1.5 6h13M5 1v3M11 1v3" />
        </svg>
        Add to calendar
      </summary>
      <ul
        className={`absolute z-20 mt-1 min-w-[15rem] border border-line bg-paper py-1 font-sans text-[0.9375rem] shadow-[0_12px_30px_-12px_rgba(10,15,30,0.35)] ${
          align === "right" ? "right-0" : "left-0"
        }`}
      >
        <li>
          <a href={googleCalendarUrl(sale)} target="_blank" rel="noopener" className="flex min-h-11 items-center px-4 hover:bg-stone">
            Google Calendar<span className="sr-only"> (opens in a new tab)</span>
          </a>
        </li>
        <li>
          <a href={`/calendar/${saleEventId(sale)}.ics`} className="flex min-h-11 items-center px-4 hover:bg-stone">
            Apple Calendar or Outlook
          </a>
        </li>
      </ul>
    </details>
  );
}
