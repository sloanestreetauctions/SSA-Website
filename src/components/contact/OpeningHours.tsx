import { settings } from "@/content";
import { getOnView } from "@/lib/viewing";
import { serifText } from "@/components/ui/type";

/**
 * Opening hours on the Contact page. Normally the house hours from Settings;
 * while a sale is on view, its viewing times instead (from today to the sale),
 * with today picked out. They switch back on their own the day after the sale.
 */
export async function RuledHours({ label, title }: { label: string; title: string }) {
  const onView = await getOnView();
  if (onView) {
    return (
      <>
        <h2 className={label}>On view now</h2>
        <p className={`${serifText} mt-2 text-[1.0625rem] text-ink-soft`}>{onView.title}</p>
        <dl className={`${serifText} mt-3 text-[1.1875rem]`}>
          {onView.days.map((d) => (
            <div key={d.iso} className="flex justify-between gap-4 border-b border-ink/10 py-1.5 last:border-b-0">
              <dt className={d.today ? "text-ink" : "text-ink-soft"}>
                {d.today ? (
                  <>
                    <span className="mr-2 font-sans text-[0.6875rem] font-[600] tracking-[0.18em] text-gold-ink uppercase">Today</span>
                    {d.day.replace(/^\w+\s+/, "")}
                  </>
                ) : (
                  d.day
                )}
              </dt>
              <dd className={`tabular-nums ${d.today ? "text-ink" : "text-ink-soft"}`}>{d.times}</dd>
            </div>
          ))}
        </dl>
      </>
    );
  }
  const hours = settings.openingHours;
  return (
    <>
      <h2 className={label}>{title}</h2>
      <dl className={`${serifText} mt-4 text-[1.1875rem]`}>
        {hours.map(({ days, times }) => (
          <div key={days} className="flex justify-between gap-4 border-b border-ink/10 py-1.5">
            <dt className="text-ink-soft">{days}</dt>
            <dd className="tabular-nums text-ink">{times}</dd>
          </div>
        ))}
        <div className="flex justify-between gap-4 py-1.5">
          <dt className="text-ink-soft">Saturday – Sunday</dt>
          <dd className="text-ink-soft">Closed</dd>
        </div>
      </dl>
    </>
  );
}

/** One line under the phone number: today's viewing hours while on view, otherwise the usual hours. */
export async function HoursLine({ className }: { className: string }) {
  const onView = await getOnView();
  if (onView?.today) return <span className={className}>On view today, {onView.today.times}</span>;
  const hours = settings.openingHours;
  if (!hours[0]) return null;
  return <span className={className}>{hours.map((h) => `${h.days}, ${h.times}`).join(" · ")}</span>;
}

/** The plain list beside a photograph (used when Contact has a photo). */
export async function PlainHours({ title, titleClass }: { title?: string | null; titleClass: string }) {
  const onView = await getOnView();
  const rows = onView
    ? onView.days.map((d) => ({ key: d.iso, day: d.today ? `Today, ${d.day.replace(/^\w+\s+/, "")}` : d.day, times: d.times }))
    : settings.openingHours.map((h) => ({ key: h.days, day: h.days, times: h.times }));
  return (
    <>
      {(onView || title) && <h2 className={titleClass}>{onView ? `On view: ${onView.title}` : title}</h2>}
      <dl className={`${serifText} text-[1.5rem]`}>
        {rows.map((r) => (
          <div key={r.key} className="grid grid-cols-[1fr_auto] py-0.5">
            <dt className="text-ink-soft">{r.day}</dt>
            <dd className="text-ink-soft tabular-nums">{r.times}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}
