import Image from "next/image";
import photoSizes from "@/content/photo-sizes.json";
import { pickLots, type PoolLot } from "@/lib/lot-pool";
import { versioned } from "@/lib/photo-version";
import { Marquee } from "./Marquee";

const measured = photoSizes as Record<string, { width: number; height: number } | undefined>;

/**
 * SOLD AT SLOANE STREET — a salon hang that drifts slowly across the page:
 * large pictures beside pairs of small ones, objects standing at their own
 * scale, each hung at a different height, so it reads like a crowded saleroom
 * wall rather than a row of thumbnails. The maker and hammer price appear when
 * a lot is pointed at. Drawn from Sale highlights, What we sell and the Past
 * results archive.
 */

const WALL = 360; // height of the wall, in px, on wider screens
const GAP = 16;

type Placed = { lot: PoolLot; w: number; h: number };

function place(lot: PoolLot, h: number, maxW = 340): Placed {
  const size = measured[lot.image] ?? { width: 4, height: 3 };
  let w = (h * size.width) / size.height;
  if (w > maxW) {
    h = (h * maxW) / w;
    w = maxW;
  }
  return { lot, w: Math.round(w), h: Math.round(h) };
}

/** Columns in a repeating but irregular rhythm: big, stacked pair, object, medium hung high, stacked pair, big hung low… */
function hang(lots: PoolLot[]) {
  const pattern = ["big", "pair", "object", "mid-high", "pair", "object", "big-low", "mid-low"] as const;
  const cols: { kind: string; items: Placed[]; offset: number }[] = [];
  const pics = lots.filter((l) => !l.cutout);
  const things = lots.filter((l) => l.cutout);
  let p = 0;
  let t = 0;
  for (let i = 0; p < pics.length || t < things.length; i++) {
    const kind = pattern[i % pattern.length];
    if (kind === "object") {
      const lot = things[t++] ?? pics[p++];
      if (!lot) break;
      const h = [170, 220, 140, 200][i % 4];
      cols.push({ kind, items: [place(lot, h, 230)], offset: WALL - h }); // stands on the floor of the wall
      continue;
    }
    if (kind === "pair") {
      const a = pics[p++];
      const b = pics[p++] ?? things[t++];
      if (!a) break;
      const items = [place(a, 150, 220)];
      if (b) items.push(place(b, 150, 220));
      cols.push({ kind, items, offset: i % 3 === 0 ? 0 : 22 });
      continue;
    }
    const lot = pics[p++] ?? things[t++];
    if (!lot) break;
    const h = kind === "big" ? WALL - 10 : kind === "big-low" ? WALL - 40 : 230;
    const offset = kind === "mid-high" ? 8 : kind === "mid-low" ? WALL - 230 - 6 : kind === "big-low" ? 40 : 0;
    cols.push({ kind, items: [place(lot, h)], offset });
  }
  return cols;
}

function Lot({ p }: { p: Placed }) {
  const { lot, w, h } = p;
  const label = [lot.maker || lot.title, lot.price].filter(Boolean).join(" · ");
  const inner = (
    <>
      <span
        className="relative block transition-transform duration-500 ease-(--ease-gallery) group-hover/lot:-translate-y-1 motion-reduce:transition-none"
        style={{ width: w, height: h, boxShadow: lot.cutout ? undefined : "0 14px 22px -10px rgba(60,45,30,.38), 0 2px 5px rgba(60,45,30,.12)" }}
      >
        <Image
          src={versioned(lot.image)}
          alt={lot.alt || label}
          fill
          sizes={`${Math.ceil(w * 1.5)}px`}
          className="object-cover object-bottom"
          style={lot.cutout ? { filter: "drop-shadow(0 8px 7px rgba(60,45,30,.22))" } : undefined}
        />
      </span>
      {label && (
        <span className="pointer-events-none absolute top-full left-0 z-10 mt-2 w-max max-w-[17rem] bg-paper/95 px-3 py-1.5 font-serif text-[0.9375rem] leading-snug text-ink opacity-0 shadow-[0_6px_18px_-8px_rgba(20,20,30,.35)] transition-opacity duration-300 group-hover/lot:opacity-100 group-focus-visible/lot:opacity-100 [font-variation-settings:'opsz'_18]">
          {lot.maker && lot.title ? (
            <>
              <span className="block font-sans text-[0.6875rem] tracking-[0.14em] text-ink-soft uppercase">{lot.maker}</span>
              <span className="line-clamp-1 block">{lot.title}</span>
            </>
          ) : (
            <span className="line-clamp-1 block">{lot.maker || lot.title}</span>
          )}
          {lot.price && <span className="block text-gold-ink">{lot.price}</span>}
        </span>
      )}
    </>
  );
  return lot.link ? (
    <a href={lot.link} className="group/lot relative block">
      {inner}
    </a>
  ) : (
    <span className="group/lot relative block">{inner}</span>
  );
}

export function SoldRibbon({ count = 30, start = 60, title = "Sold at Sloane Street" }: { count?: number; start?: number; title?: string }) {
  const lots = pickLots(count + 8, start).filter((l) => !l.dark).slice(0, count);
  if (lots.length < 6) return null;
  const cols = hang(lots);

  const wall = cols.map((col, i) => (
    <div key={i} className="relative flex shrink-0 flex-col justify-start" style={{ height: WALL + 70, paddingTop: col.offset, gap: GAP }}>
      {col.items.map((p, k) => (
        <Lot key={`${p.lot.image}-${k}`} p={p} />
      ))}
    </div>
  ));

  return (
    <section
      aria-labelledby="sold-ribbon-title"
      className="overflow-hidden pt-14 pb-16 md:pt-20 md:pb-20"
      style={{ background: "radial-gradient(ellipse 70% 90% at 50% 55%, #ece6db 0%, #e2dacb 55%, #d6ccba 100%)" }}
    >
      <div className="shell mb-10 flex flex-wrap items-end justify-between gap-x-8 gap-y-2 md:mb-12">
        <div>
          <p className="type-eyebrow mb-3 text-ink-soft">From our past auctions</p>
          <h2 id="sold-ribbon-title" className="font-serif text-[2.25rem] leading-tight font-[380] [font-variation-settings:'opsz'_60] md:text-[3rem]">
            {title}
          </h2>
        </div>
        <a href="/auctions/past" className="group inline-flex min-h-11 items-center gap-3 border-b border-ink/40 font-serif text-[1.1875rem] hover:border-ink">
          Past auctions <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
        </a>
      </div>
      <div className="origin-top-left max-md:[zoom:0.68]">
        <Marquee gap={26} seconds={lots.length * 4.5} label="Lots sold at our past auctions, moving slowly; point at one to see its maker and price">
          {wall}
        </Marquee>
      </div>
    </section>
  );
}
