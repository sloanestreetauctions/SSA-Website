import { hasPhoto, highlights, home, pastResults } from "@/content";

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
};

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
    }));
}

export function department(slug: string) {
  return departments().find((d) => d.slug === slug) ?? null;
}

const isCutout = (image: string, onWhite?: boolean | null) => Boolean(onWhite) || /\.(webp|png)$/i.test(image);
const tidyMaker = (m?: string | null) => (m ? m.replace(/\s*\([^)]*\d{4}[^)]*\)\s*/g, " ").trim() : null);
const yearOf = (s?: string | null) => s?.match(/\b(19|20)\d{2}\b/)?.[0] ?? null;
const priceValue = (p?: string | null) => Number((p ?? "").replace(/[^\d]/g, "")) || 0;

export function departmentLots(slug: string): DepartmentLot[] {
  const seen = new Set<string>();
  const dated: { lot: DepartmentLot; when: string }[] = [];
  const add = (lot: DepartmentLot, when = "") => {
    if (seen.has(lot.image)) return;
    seen.add(lot.image);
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
    add({ image: pic.image, alt: pic.alt ?? "", maker: null, title: who || pic.alt || null, price: price || null, sale: null, year: null, link: null, cutout: isCutout(pic.image, pic.onWhite), dark: false }, "9999");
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

  // Newest first; within the same sale, the higher price first.
  return dated
    .sort((a, b) => b.when.localeCompare(a.when) || priceValue(b.lot.price) - priceValue(a.lot.price))
    .map((d) => d.lot);
}
