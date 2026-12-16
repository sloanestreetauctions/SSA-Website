import { hasPhoto, highlights, home, pastResults, teamPage } from "@/content";
import archive from "@/content/department-archive.json";
import cutouts from "@/content/department-cutouts.json";

/**
 * DEPARTMENT PAGES — one page per box in “What we sell” (Homepage), at
 * /departments/<slug>. Each lists the lots the house has sold in that field:
 * every Sale highlight and Past results lot whose Department is set to it,
 * plus the department's own pictures from the homepage box. Nothing is
 * invented; tag a lot with a department in the editor and it appears.
 */
export type Department = {
  slug: string;
  name: string;
  intro: string | null;
  caption: string | null;
  room: { image: string; alt: string } | null;
  specialists: Specialist[];
};

export type Specialist = { name: string; role: string | null; note: string | null; email: string | null; photo: { image: string; alt: string } | null; button: { label: string; href: string } | null };

/** A person named on a department, with their photograph, role and email taken from Meet the Team. */
function specialist(name: string, note?: string | null): Specialist {
  const people = [teamPage.featured, ...(teamPage.members ?? [])].filter(Boolean) as { name?: string | null; role?: string | null; email?: string | null; buttonLabel?: string | null; buttonHref?: string | null; photo?: { image?: string | null; alt?: string | null } | null }[];
  const p = people.find((m) => m.name?.trim().toLowerCase() === name.trim().toLowerCase());
  return {
    name,
    role: p?.role ?? null,
    note: note?.trim() || null,
    email: p?.email ?? null,
    photo: p?.photo?.image ? { image: p.photo.image, alt: p.photo.alt ?? name } : null,
    // Their own booking button from Meet the Team (Stephen: Book a Valuation → jewellery appointments).
    button: p?.buttonLabel && p?.buttonHref ? { label: p.buttonLabel, href: p.buttonHref } : null,
  };
}

export type DepartmentLot = {
  image: string;
  alt: string;
  maker: string | null;
  title: string | null;
  price: string | null;
  sale: string | null;
  year: string | null;
  link: string | null;
  cutout: boolean;
  dark: boolean;
};

type ArchiveLot = { department: string; maker: string | null; title: string; price: string; sale: string; date: string; link: string; image: string; alt: string };

export function departmentPath(slug: string) {
  return `/departments/${slug}`;
}

export function departments(): Department[] {
  return (home.departments?.items ?? [])
    .filter((d) => d.slug)
    .map((d) => ({
      slug: d.slug as string,
      name: d.name,
      intro: d.intro?.trim() || null,
      caption: d.caption?.trim() || null,
      room: d.room?.image ? { image: d.room.image, alt: d.room.alt ?? "" } : null,
      specialists: (d.specialists ?? []).filter((x) => x.name?.trim()).map((x) => specialist(x.name, x.note)),
    }));
}

export function department(slug: string) {
  return departments().find((d) => d.slug === slug) ?? null;
}

const isCutout = (image: string, onWhite?: boolean | null) => Boolean(onWhite) || /\.(webp|png)$/i.test(image);
const tidyMaker = (m?: string | null) => (m ? m.replace(/\s*\([^)]*\d{4}[^)]*\)\s*/g, " ").trim() : null);
const yearOf = (s?: string | null) => s?.match(/\b(19|20)\d{2}\b/)?.[0] ?? null;
/** Long official sale names, shortened for captions. */
const shortSale = (sale?: string | null) =>
  sale ? sale.replace(/^The Baroness Margaret Thatcher.*$/, "The Baroness Thatcher Auction").replace(/^The Winter Fine Art, Old Masters.*$/, "The Winter Fine Art Sale") : null;
const priceValue = (p?: string | null) => Number((p ?? "").replace(/[^\d]/g, "")) || 0;

export function departmentLots(slug: string): DepartmentLot[] {
  const seen = new Set<string>();
  const dated: { lot: DepartmentLot; when: string }[] = [];
  const lotId = (link?: string | null) => link?.match(/lot\/([0-9a-f]{32})/i)?.[1]?.toLowerCase() ?? null;
  const add = (lot: DepartmentLot, when = "") => {
    const id = lotId(lot.link);
    if (seen.has(lot.image) || (id && seen.has(id))) return;
    seen.add(lot.image);
    if (id) seen.add(id);
    // A background-removed version made for these pages, if there is one (the original stays as it is elsewhere).
    const cut = (cutouts as Record<string, string>)[lot.image];
    if (cut) {
      lot.image = cut;
      lot.cutout = true;
    }
    lot.sale = shortSale(lot.sale);
    dated.push({ lot, when });
  };

  // The box's own pictures on the homepage come first: they are the department's signature results.
  const box = (home.departments?.items ?? []).find((d) => d.slug === slug);
  for (const [pic, label] of [
    [box?.picture, box?.label],
    [box?.picture2, box?.label2],
    [box?.picture3, box?.label3],
  ] as const) {
    if (!hasPhoto(pic)) continue;
    const [who, price] = (label ?? "").split("·").map((s) => s.trim());
    // Find the same lot in the sold archive (a word of the label and the same price) for its sale, year and link.
    const words = (who ?? "").toLowerCase().split(/[^\p{L}\d]+/u).filter((w) => w.length >= 4);
    const sources: ArchiveLot[] = [
      ...(archive as { items: ArchiveLot[] }).items,
      ...[...(highlights.items ?? []), ...(pastResults.items ?? [])].map((l) => ({
        department: l.department ?? "", maker: l.maker ?? null, title: l.title ?? "", price: l.price ?? "",
        sale: l.sale ?? "", date: ("date" in l && typeof l.date === "string" ? l.date : null) ?? yearOf(l.sale) ?? "", link: l.link ?? "", image: "", alt: "",
      })),
    ];
    const match = sources.find((a) => a.price === price && words.some((w) => `${a.maker ?? ""} ${a.title}`.toLowerCase().includes(w)));
    add(
      { image: pic.image, alt: pic.alt ?? "", maker: match ? tidyMaker(match.maker) : null, title: match ? match.title : who || pic.alt || null, price: price || null, sale: match?.sale ?? null, year: yearOf(match?.date), link: match?.link ?? null, cutout: isCutout(pic.image, pic.onWhite), dark: false },
      match?.date ?? "9999",
    );
  }

  for (const lot of highlights.items ?? []) {
    if (lot.department !== slug || !hasPhoto(lot.photo)) continue;
    add(
      { image: lot.photo.image, alt: lot.photo.alt ?? "", maker: tidyMaker(lot.maker), title: lot.title ?? null, price: lot.price ?? null, sale: lot.sale?.replace(/,?\s*(January|February|March|April|May|June|July|August|September|October|November|December)?\s*(19|20)\d{2}$/, "") || null, year: yearOf(lot.sale), link: lot.link ?? null, cutout: isCutout(lot.photo.image, lot.photo.onWhite), dark: false },
      yearOf(lot.sale) ?? "",
    );
  }

  for (const lot of pastResults.items ?? []) {
    if (lot.department !== slug || !hasPhoto(lot.photo)) continue;
    add(
      { image: lot.photo.image, alt: lot.photo.alt ?? "", maker: tidyMaker(lot.maker), title: lot.title ?? null, price: lot.price ?? null, sale: lot.sale ?? null, year: yearOf(lot.date), link: lot.link ?? null, cutout: isCutout(lot.photo.image, lot.photo.onWhite), dark: Boolean(lot.darkBackdrop) },
      lot.date ?? "",
    );
  }

  // Then everything else the house has sold in this field, gathered from every past
  // sale on Easy Live (src/content/department-archive.json), skipping lots already shown.
  // The homepage box pictures carry no link, so match them by a word of their label and the
  // same price. Every department's boxes count, so a lot pictured on one box is not repeated.
  const boxLabels = (home.departments?.items ?? [])
    .flatMap((d) => [d.label, d.label2, d.label3])
    .map((l) => (l ?? "").split("·").map((x) => x.trim()))
    .filter(([who, price]) => who && price)
    .map(([who, price]) => ({ words: who.toLowerCase().split(/[^\p{L}\d]+/u).filter((w) => w.length >= 4), price }));
  const linked = new Set(dated.map((d) => d.lot.link?.match(/lot\/([0-9a-f]{32})/i)?.[1]?.toLowerCase()).filter(Boolean));
  for (const lot of (archive as { items: ArchiveLot[] }).items) {
    if (lot.department !== slug) continue;
    const id = lot.link.match(/lot\/([0-9a-f]{32})/i)?.[1]?.toLowerCase();
    if (id && linked.has(id)) continue;
    const text = `${lot.maker ?? ""} ${lot.title}`.toLowerCase();
    if (boxLabels.some((b) => b.price === lot.price && b.words.some((w) => text.includes(w)))) continue;
    add({ image: lot.image, alt: lot.alt, maker: tidyMaker(lot.maker), title: lot.title, price: lot.price, sale: lot.sale, year: yearOf(lot.date), link: lot.link, cutout: isCutout(lot.image), dark: false }, lot.date);
  }

  // Newest first; within the same sale, the higher price first.
  return dated
    .sort((a, b) => b.when.localeCompare(a.when) || priceValue(b.lot.price) - priceValue(a.lot.price))
    .map((d) => d.lot);
}
