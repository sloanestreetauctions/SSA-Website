import { hasPhoto, highlights, home, pastResults } from "@/content";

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
  /** photographed on black, so best kept out of light, open layouts */
  dark?: boolean;
  /** photographed in a setting rather than on its own */
  inSitu?: boolean;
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
  // top lots from earlier auctions
  if (pastResults.show !== false) {
    for (const lot of pastResults.items ?? []) {
      if (!hasPhoto(lot.photo)) continue;
      add({
        image: lot.photo.image,
        alt: lot.photo.alt ?? "",
        maker: lot.maker ?? null,
        title: lot.title ?? null,
        price: lot.price ?? null,
        link: lot.link ?? null,
        cutout: Boolean(lot.photo.onWhite),
        dark: Boolean(lot.darkBackdrop),
        inSitu: Boolean(lot.inSitu),
      });
    }
  }
  return out;
}

/** A steady shuffle (the same on every build), so lots from every sale and year are spread evenly. */
function shuffled<T>(list: T[], seed = 7): T[] {
  const out = [...list];
  let x = seed;
  for (let i = out.length - 1; i > 0; i--) {
    x = (x * 1103515245 + 12345) % 2147483648;
    const k = x % (i + 1);
    [out[i], out[k]] = [out[k], out[i]];
  }
  return out;
}

/** A fixed, even mix: paintings and objects alternating, drawn from every sale, starting from `start` so each page shows different lots. */
export function pickLots(count: number, start = 0): PoolLot[] {
  const pool = shuffled(lotPool());
  const things = pool.filter((l) => l.cutout);
  const pictures = pool.filter((l) => !l.cutout);
  const mixed: PoolLot[] = [];
  for (let i = 0; i < Math.max(things.length, pictures.length); i++) {
    if (pictures[i]) mixed.push(pictures[i]);
    if (things[i]) mixed.push(things[i]);
  }
  if (mixed.length === 0) return [];
  return Array.from({ length: Math.min(count, mixed.length) }, (_, i) => mixed[(start + i) % mixed.length]);
}
