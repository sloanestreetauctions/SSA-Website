import { settings } from "@/content";
import { Breadcrumbs } from "@/components/ui/Editorial";
import { RichText } from "@/components/ui/RichText";
import { serifText } from "@/components/ui/type";

const link = "text-navy underline decoration-gold underline-offset-4";

/**
 * A legal page (Terms and Conditions, Privacy). The wording is shown exactly as
 * pasted into the editor; only its layout is worked out here:
 *  - lines broken in the middle of a sentence (as text copied from a PDF is) are joined up again
 *  - "A. BEFORE THE SALE" becomes a section heading, listed in the contents beside the text
 *  - "1. Description of Lots" becomes a sub-heading
 *  - "(a)", "(ii)" clauses get a hanging indent
 *  - "## " also makes a heading, "- " a bullet point, an empty line a new paragraph.
 */

type Item =
  | { kind: "section"; letter: string; title: string; id: string }
  | { kind: "heading"; text: string }
  | { kind: "sub"; number: string; text: string }
  | { kind: "clause"; marker: string; text: string }
  | { kind: "bullet"; text: string }
  | { kind: "para"; text: string }
  | { kind: "gap" };

const SECTION = /^([A-Z])\.\s+(.+)$/;
const SUB = /^(\d{1,2})\.\s+(.{2,90})$/;
const CLAUSE = /^\(([a-z]|[ivxl]+)\)\s+(.*)$/;
const BULLET = /^[-•]\s+(.*)$/;
const CAPS = /^[A-Z][A-Z0-9 ,&'’()-]{5,}$/;

const isStart = (l: string) => SECTION.test(l) || SUB.test(l) || CLAUSE.test(l) || BULLET.test(l) || l.startsWith("## ") || CAPS.test(l);
const ends = (l: string) => /[.:;?!)”"]$/.test(l);

/** Join PDF line-wraps: a line that stops mid-sentence carries on into the next, unless the next starts something new. */
function reflow(body: string): string[] {
  const raw = body.replace(/\r\n/g, "\n").split("\n");
  const out: string[] = [];
  for (const line of raw) {
    const l = line.trim();
    if (!l) {
      out.push("");
      continue;
    }
    const prev = out[out.length - 1];
    const prevIsHeading = prev !== undefined && prev !== "" && (SECTION.test(prev) || CAPS.test(prev) || prev.startsWith("## ") || (SUB.test(prev) && !ends(prev)));
    if (prev && !prevIsHeading && !isStart(l) && (!ends(prev) || /^[a-z]/.test(l))) out[out.length - 1] = `${prev} ${l}`;
    else out.push(l);
  }
  return out;
}

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

function parse(body: string): Item[] {
  const items: Item[] = [];
  for (const l of reflow(body)) {
    if (!l) {
      if (items.length && items[items.length - 1].kind !== "gap") items.push({ kind: "gap" });
      continue;
    }
    let m: RegExpMatchArray | null;
    if (l.startsWith("## ")) items.push({ kind: "heading", text: l.slice(3).trim() });
    else if ((m = l.match(SECTION)) && m[2] === m[2].toUpperCase())
      items.push({ kind: "section", letter: m[1], title: m[2], id: `${m[1].toLowerCase()}-${slug(m[2])}` });
    else if (CAPS.test(l)) items.push({ kind: "heading", text: l });
    else if ((m = l.match(SUB)) && !ends(l)) items.push({ kind: "sub", number: m[1], text: m[2] });
    else if ((m = l.match(CLAUSE))) items.push({ kind: "clause", marker: m[1], text: m[2] });
    else if ((m = l.match(BULLET))) items.push({ kind: "bullet", text: m[1] });
    else items.push({ kind: "para", text: l });
  }
  return items;
}

/** "BEFORE THE SALE" → "Before the sale", keeping short words like ARR in capitals. */
const sentence = (s: string) =>
  s
    .toLowerCase()
    .replace(/^./, (c) => c.toUpperCase())
    .replace(/\(([a-z]{2,4})\)/g, (_, w: string) => `(${w.toUpperCase()})`);

export function PolicyPage({ page }: { page: { title: string; updated: string; body: string } }) {
  const items = parse(page.body ?? "");
  const sections = items.filter((i): i is Extract<Item, { kind: "section" }> => i.kind === "section");

  return (
    <div className="shell pt-8 pb-24 md:pb-32">
      <Breadcrumbs items={[{ label: page.title }]} />
      <h1 className="mt-10 font-serif text-[2.75rem] leading-[1.05] font-[350] tracking-[-0.02em] text-navy [font-variation-settings:'opsz'_72] md:text-[3.75rem]">
        {page.title}
      </h1>
      {page.updated && <p className="type-small mt-4 text-ink-soft">Last updated {page.updated}</p>}

      {items.length === 0 ? (
        <p className={`mt-10 ${serifText} text-[1.1875rem] text-ink-soft`}>
          We are updating this page. For a copy, please email{" "}
          <a href={`mailto:${settings.generalEmail}`} className={link}>
            {settings.generalEmail}
          </a>
          .
        </p>
      ) : (
        <div className={`mt-12 grid gap-12 ${sections.length > 2 ? "lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-16" : ""}`}>
          {sections.length > 2 && (
            <nav aria-label="Contents" className="lg:sticky lg:top-8 lg:self-start">
              <p className="font-sans text-[0.75rem] font-[600] tracking-[0.2em] text-gold-ink uppercase">Contents</p>
              <ol className="mt-4 border-t border-line">
                {sections.map((s) => (
                  <li key={s.id} className="border-b border-line">
                    <a href={`#${s.id}`} className="flex gap-3 py-2.5 font-serif text-[1rem] leading-snug text-ink-soft [font-variation-settings:'opsz'_18] hover:text-navy">
                      <span className="w-4 shrink-0 text-gold-ink">{s.letter}</span>
                      <span>{sentence(s.title)}</span>
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          )}

          <div className={`max-w-[46rem] ${serifText} text-[1.125rem] leading-[1.7] text-ink`}>
            {items.map((it, i) => {
              switch (it.kind) {
                case "section":
                  return (
                    <h2
                      key={i}
                      id={it.id}
                      className="mt-14 scroll-mt-8 border-t border-navy pt-6 font-serif text-[1.75rem] leading-tight font-[380] text-navy [font-variation-settings:'opsz'_48] first:mt-0 md:text-[2rem]"
                    >
                      <span className="mr-3 text-gold-ink">{it.letter}</span>
                      {sentence(it.title)}
                    </h2>
                  );
                case "heading":
                  return (
                    <h2 key={i} className="mt-10 font-sans text-[0.8125rem] font-[600] tracking-[0.2em] text-gold-ink uppercase first:mt-0">
                      {it.text}
                    </h2>
                  );
                case "sub":
                  return (
                    <h3 key={i} className="mt-8 font-serif text-[1.3125rem] leading-snug text-navy [font-variation-settings:'opsz'_36]">
                      <span className="mr-2 text-ink-soft">{it.number}.</span>
                      {it.text}
                    </h3>
                  );
                case "clause":
                  return (
                    <p key={i} className="mt-3 grid grid-cols-[2.25rem_minmax(0,1fr)]">
                      <span className="text-ink-soft">({it.marker})</span>
                      <span>
                        <RichText text={it.text} linkClassName={link} />
                      </span>
                    </p>
                  );
                case "bullet":
                  return (
                    <p key={i} className="mt-2 grid grid-cols-[1.5rem_minmax(0,1fr)]">
                      <span aria-hidden="true" className="text-gold-ink">
                        •
                      </span>
                      <span>
                        <RichText text={it.text} linkClassName={link} />
                      </span>
                    </p>
                  );
                case "para":
                  return (
                    <p key={i} className="mt-4 first:mt-0">
                      <RichText text={it.text} linkClassName={link} />
                    </p>
                  );
                default:
                  return null;
              }
            })}
          </div>
        </div>
      )}
    </div>
  );
}
