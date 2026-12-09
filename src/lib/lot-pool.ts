import { hasPhoto, highlights, home } from "@/content";

/**
 * Every recent lot the site already has a picture and a price for: the sale
 * highlights first, then the pictures in “What we sell”. Nothing is invented;
 * add a lot in either place and it can appear wherever lots are shown.
 */
export type PoolLot = {
  image: string;
  alt: string;
  maker: string | null;
  title: string | null;
  price: string | null;
  link: string | null;
  cutout: boolean;
};

export function lotPool(): PoolLot[] {
  const seen = new Set<string>();
  const out: PoolLot[] = [];
  const add = (lot: PoolLot) => {
    if (seen.has(lot.image)) return;
    seen.add(lot.image);
    out.push(lot);
  };

  for (const lot of highlights.items ?? []) {
    if (!hasPhoto(lot.photo)) continue;
    add({
      image: lot.photo.image,
      alt: lot.photo.alt ?? "",
      maker: lot.maker ?? null,
      title: lot.title ?? null,
      price: lot.price ?? null,
      link: lot.link ?? null,
      cutout: Boolean(lot.photo.onWhite) || /\.(webp|png)$/i.test(lot.photo.image),
    });
  }

  for (const dept of home.departments?.items ?? []) {
    const pics = [
      [dept.picture, dept.label],
      [dept.picture2, dept.label2],
      [dept.picture3, dept.label3],
    ] as const;
    for (const [pic, label] of pics) {
      if (!hasPhoto(pic)) continue;
      const [who, price] = (label ?? "").split("·").map((s) => s.trim());
      add({
        image: pic.image,
        alt: pic.alt ?? "",
        maker: null,
        title: who || dept.name || null,
        price: price || null,
        link: null,
        cutout: Boolean(pic.onWhite) || /\.(webp|png)$/i.test(pic.image),
      });
    }
  }
  return out;
}

/** A fixed, even mix: paintings and objects interleaved, starting from `start`, so each page shows different lots. */
export function pickLots(count: number, start = 0): PoolLot[] {
  const pool = lotPool();
  const things = pool.filter((l) => l.cutout);
  const pictures = pool.filter((l) => !l.cutout);
  const mixed: PoolLot[] = [];
  for (let i = 0; mixed.length < pool.length; i++) {
    if (pictures[i]) mixed.push(pictures[i]);
    if (things[i]) mixed.push(things[i]);
    if (!pictures[i] && !things[i]) break;
  }
  if (mixed.length === 0) return [];
  return Array.from({ length: Math.min(count, mixed.length) }, (_, i) => mixed[(start + i) % mixed.length]);
}
