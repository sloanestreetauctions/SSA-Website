import { ObjectPhoto } from "@/components/ui/PhotoToCome";
import { Arrow } from "@/components/ui/Button";
import { calendar, easyLive, hasPhoto } from "@/content";
import { formatSaleDate, formatShortDate, saleDateParts } from "@/lib/format";
import type { Sale } from "@/lib/sales";
import { AddToCalendar } from "./AddToCalendar";
import { LiveBidLink } from "./LiveBidLink";

/**
 * UPCOMING AUCTIONS — the next sale large, then every later sale as one tidy
 * row each (date, name, consign-by, add to calendar, viewing times that open
 * on demand), so a long calendar stays short and even on phones.
 */

const lines = (text?: string | null) =>
  (text ?? "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

/** "Friday 22 January | 9:30am - 6:00pm" → ["Friday 22 January", "9:30am – 6:00pm"] */
const splitLine = (line: string) => {
  const [when, ...rest] = line.split("|").map((p) => p.trim());
  return { when, hours: rest.join(" ").replace(/\s-\s/g, " – ") };
};

const weekday = (date: string) => formatSaleDate(date).split(" ")[0].replace(",", "");
const consignBy = (sale: Sale) =>
  sale.consigning && sale.consignmentDeadline ? `${weekday(sale.consignmentDeadline)} ${formatShortDate(sale.consignmentDeadline)}` : null;

function ViewingTimes({ sale, wide = false }: { sale: Sale; wide?: boolean }) {
  const viewing = lines(sale.viewing);
  if (viewing.length === 0) return null;
  return (
    <ul className={`grid gap-x-8 gap-y-1.5 font-sans text-[0.9375rem] text-ink tabular-nums ${wide ? "sm:grid-cols-2 lg:grid-cols-3" : "sm:grid-cols-2"}`}>
      {viewing.map((line, i) => {
        const { when, hours } = splitLine(line);
        return (
          <li key={`${line}-${i}`}>
            <span className="text-ink">{when}</span>
            {hours && <span className="text-ink-soft"> · {hours}</span>}
          </li>
        );
      })}
    </ul>
  );
}

const Chevron = ({ className = "" }: { className?: string }) => (
  <svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" className={className}>
    <path d="M3 6l5 5 5-5" />
  </svg>
);

export function NextSale({ sale, priority = false }: { sale: Sale; priority?: boolean }) {
  const d = sale.date ? saleDateParts(sale.date) : null;
  const viewing = lines(sale.viewing);
  const viewingFrom = viewing.length ? splitLine(viewing[0]).when : null;
  const consign = consignBy(sale);
  const link = sale.catalogueLink;
  const facts = [
    consign && { label: calendar.deadlines?.label || "Consign by", value: consign },
    viewingFrom && { label: "Viewing from", value: viewingFrom },
    { label: "Catalogue", value: link ? null : "Coming soon" },
  ].filter(Boolean) as { label: string; value: string | null }[];

  return (
    <article className="mt-10 grid border border-line bg-paper md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      {hasPhoto(sale.photo) ? (
        <ObjectPhoto photo={sale.photo} priority={priority} sizes="(min-width: 768px) 40vw, 100vw" frameClassName="aspect-[1.25] md:aspect-auto md:h-full" insetWhenWhole />
      ) : (
        <div aria-hidden="true" className="theme-dark flex min-h-[15rem] flex-col items-center justify-center bg-navy-deep text-ivory md:min-h-[27.5rem]">
          {d && (
            <>
              <span className="font-serif text-[6.5rem] leading-none font-[300] text-tan [font-variation-settings:'opsz'_72] md:text-[9.5rem]">{d.day}</span>
              <span className="mt-3 font-sans text-[0.9375rem] tracking-[0.24em] text-ivory/75 uppercase">
                {d.month} {d.year}
              </span>
            </>
          )}
        </div>
      )}
      <div className="flex flex-col gap-4 px-6 py-8 md:px-12 md:py-11">
        <p className="font-sans text-[0.75rem] font-[600] tracking-[0.18em] text-gold-ink uppercase">Next auction</p>
        {sale.date && (
          <p className="font-sans text-[0.875rem] tracking-[0.12em] text-ink-soft uppercase tabular-nums">
            {weekday(sale.date)} {d?.day} {d?.month} {d?.year}
            {sale.time && <> · {sale.time}</>} · Live · Chelsea
          </p>
        )}
        <h2 className="font-serif text-[2.25rem] leading-[1.08] font-[380] text-navy [font-variation-settings:'opsz'_72] md:text-[3rem]">
          {link ? <a href={link}>{sale.title}</a> : sale.title}
        </h2>
        {sale.description && <p className="font-serif text-[1.25rem] leading-normal text-ink-soft [font-variation-settings:'opsz'_18]">{sale.description}</p>}

        <dl className="mt-1 grid border-y border-line sm:grid-cols-3">
          {facts.map((f, i) => (
            <div key={f.label} className={`py-4 ${i > 0 ? "border-t border-line sm:border-t-0 sm:border-l sm:pl-4" : ""} sm:pr-4`}>
              <dt className="font-sans text-[0.6875rem] tracking-[0.16em] text-ink-soft uppercase">{f.label}</dt>
              <dd className="mt-1.5 font-serif text-[1.1875rem] [font-variation-settings:'opsz'_18]">
                {f.value ?? (
                  <a href={link!} className="group inline-flex items-center gap-2 underline decoration-ink/40 underline-offset-4 hover:decoration-ink">
                    View catalogue <Arrow />
                  </a>
                )}
                {f.value === "Coming soon" && <span className="sr-only"> (catalogue)</span>}
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-2 flex flex-wrap items-center gap-x-6 gap-y-3.5">
          {sale.live && sale.liveLink && (
            <LiveBidLink
              href={sale.liveLink}
              className="group inline-flex min-h-14 items-center gap-3.5 bg-[#c8a8b1] px-8 font-serif text-[1.125rem] text-navy-deep hover:bg-[#bd99a3]"
            >
              <span aria-hidden="true" className="size-2 rounded-full bg-[#9e1b2f] motion-safe:animate-pulse" />
              {calendar.live?.buttonLabel || "Watch and bid live"} <Arrow />
            </LiveBidLink>
          )}
          {(sale.registerLink || easyLive.register) && (
            <a
              href={(sale.registerLink || easyLive.register)!}
              className="group inline-flex min-h-14 items-center gap-3.5 bg-navy-deep px-8 font-serif text-[1.125rem] text-ivory hover:bg-navy-soft"
            >
              Register to bid <Arrow />
            </a>
          )}
          {sale.date && <AddToCalendar sale={sale} />}
        </div>

        {viewing.length > 0 && (
          <details className="group/viewing mt-1 border-t border-line pt-2">
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 font-sans text-[0.875rem] tracking-[0.12em] text-ink uppercase hover:text-navy [&::-webkit-details-marker]:hidden">
              {calendar.viewingLabel || "Viewing times"}
              <Chevron className="transition-transform group-open/viewing:rotate-180 motion-reduce:transition-none" />
            </summary>
            <div className="pt-2 pb-1">
              <ViewingTimes sale={sale} />
            </div>
          </details>
        )}
      </div>
    </article>
  );
}

export function LaterSales({ sales }: { sales: Sale[] }) {
  if (sales.length === 0) return null;
  const years = [...new Set(sales.map((s) => (s.date ?? "").slice(0, 4)))];
  const heading = years.length === 1 ? `Later in ${years[0]}` : "Later sales";
  const times = [...new Set(sales.map((s) => s.time).filter(Boolean))];

  return (
    <section aria-labelledby="later-title" className="mt-16 md:mt-[4.5rem]">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <h2 id="later-title" className="font-serif text-[2.25rem] leading-tight font-[380] [font-variation-settings:'opsz'_60] md:text-[2.75rem]">
          {heading}
        </h2>
        <p className="font-serif text-[1.0625rem] text-ink-soft [font-variation-settings:'opsz'_18]">
          All sales are live, in our Chelsea saleroom{times.length === 1 ? `, at ${times[0]}` : ""}.
        </p>
      </div>

      <ul className="mt-6 border-t border-navy">
        {sales.map((sale, i) => {
          const d = sale.date ? saleDateParts(sale.date) : null;
          const consign = consignBy(sale);
          const link = sale.catalogueLink;
          const hasViewing = lines(sale.viewing).length > 0;
          return (
            <li key={`${sale.title}-${sale.date}-${i}`} className="group/row border-b border-line">
              {/* Opens the viewing times underneath the row, without any script. */}
              {hasViewing && <input type="checkbox" id={`viewing-${i}`} className="peer sr-only" aria-controls={`viewing-panel-${i}`} />}
                <div className="grid grid-cols-[4.5rem_minmax(0,1fr)] items-center gap-x-5 gap-y-3 py-5 md:grid-cols-[7.5rem_minmax(0,1fr)_13rem_auto] md:gap-x-6 md:py-[1.375rem]">
                  <p className="flex flex-col md:flex-row md:items-baseline md:gap-2.5">
                    <span className="w-[3.25rem] font-serif text-[2.5rem] leading-none font-[300] text-navy tabular-nums [font-variation-settings:'opsz'_72] md:text-right md:text-[2.75rem]">
                      {d?.day}
                    </span>
                    <span className="mt-1 font-sans text-[0.75rem] tracking-[0.16em] text-ink-soft uppercase md:mt-0">{d?.month}</span>
                  </p>
                  <div>
                    <h3 className="font-serif text-[1.375rem] leading-[1.2] [font-variation-settings:'opsz'_36] md:text-[1.5rem]">
                      {link ? (
                        <a href={link} className="hover:text-navy">
                          {sale.title}
                        </a>
                      ) : (
                        sale.title
                      )}
                    </h3>
                    <p className="mt-1.5 font-sans text-[0.8125rem] tracking-[0.1em] text-ink-soft uppercase">
                      {sale.date && weekday(sale.date)}
                      {sale.time && <> · {sale.time}</>} · Live · Chelsea
                    </p>
                    {consign && (
                      <p className="mt-2 font-sans text-[0.9375rem] text-ink md:hidden">
                        {calendar.deadlines?.label || "Consign by"} {consign}
                      </p>
                    )}
                  </div>
                  <p className="hidden font-serif text-[1.125rem] [font-variation-settings:'opsz'_18] md:block">
                    {consign && (
                      <>
                        <span className="block font-sans text-[0.6875rem] tracking-[0.16em] text-ink-soft uppercase">{calendar.deadlines?.label || "Consign by"}</span>
                        {consign}
                      </>
                    )}
                  </p>
                  <div className="col-span-2 flex flex-wrap items-center gap-x-6 gap-y-1 md:col-span-1 md:justify-end">
                    {sale.live && sale.liveLink && (
                      <LiveBidLink
                        href={sale.liveLink}
                        className="inline-flex min-h-11 items-center gap-2 bg-[#c8a8b1] px-4 font-sans text-[0.9375rem] text-navy-deep hover:bg-[#bd99a3]"
                      >
                        <span aria-hidden="true" className="size-1.5 rounded-full bg-[#9e1b2f] motion-safe:animate-pulse" />
                        {calendar.live?.buttonLabel || "Watch and bid live"}
                      </LiveBidLink>
                    )}
                    {sale.registerLink && (
                      <a href={sale.registerLink} className="inline-flex min-h-11 items-center font-sans text-[0.9375rem] text-ink underline decoration-ink/30 underline-offset-4 hover:text-navy hover:decoration-navy">
                        Register to bid
                      </a>
                    )}
                    {sale.date && <AddToCalendar sale={sale} variant="link" align="right" />}
                    {hasViewing && (
                      <label
                        htmlFor={`viewing-${i}`}
                        className="inline-flex min-h-11 cursor-pointer items-center gap-2 font-sans text-[0.9375rem] text-ink select-none hover:text-navy group-has-[input:focus-visible]/row:outline-2 group-has-[input:focus-visible]/row:outline-offset-2 group-has-[input:focus-visible]/row:outline-navy"
                      >
                        {calendar.viewingLabel || "Viewing times"}
                        <Chevron className="transition-transform group-has-[input:checked]/row:rotate-180 motion-reduce:transition-none" />
                      </label>
                    )}
                  </div>
                </div>
                {hasViewing && (
                  <div id={`viewing-panel-${i}`} className="mb-6 hidden border border-line bg-paper px-5 py-4 group-has-[input:checked]/row:block md:ml-[9rem] md:px-6">
                    <ViewingTimes sale={sale} wide />
                  </div>
                )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
