/**
 * A little pen sketch of a folded newspaper: the publication's name as the
 * masthead, the article's keyword as the big headline, and columns of type
 * and a hatched picture drawn as loose ink lines. Every line wobbles very
 * slightly, the same way each time for the same article (seeded from its
 * keyword), so each sketch looks hand-drawn and a little different.
 * Decorative only: the link around it carries the words for screen readers.
 */
export function NewspaperSketch({ publication, keyword, date }: { publication: string; keyword: string; date?: string | null }) {
  const rand = seeded(`${publication}|${keyword}`);
  const ink = "var(--color-navy)";

  // A slightly wobbly line from (x1, y1) to (x2, y2).
  const line = (x1: number, y1: number, x2: number, y2: number, wobble = 0.7) => {
    const mx = (x1 + x2) / 2 + (rand() - 0.5) * wobble;
    const my = (y1 + y2) / 2 + (rand() - 0.5) * wobble;
    const j = () => (rand() - 0.5) * wobble * 0.6;
    return `M${(x1 + j()).toFixed(1)} ${(y1 + j()).toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${(x2 + j()).toFixed(1)} ${(y2 + j()).toFixed(1)}`;
  };
  // A wobbly closed outline through the given corners.
  const outline = (pts: [number, number][]) => {
    const j = () => (rand() - 0.5) * 0.8;
    const start = pts[0];
    const edges = pts.map(([x1, y1], i) => {
      const [x2, y2] = pts[(i + 1) % pts.length];
      const mx = (x1 + x2) / 2 + (rand() - 0.5) * 1.4;
      const my = (y1 + y2) / 2 + (rand() - 0.5) * 1.4;
      const end = i === pts.length - 1 ? start : [x2 + j(), y2 + j()];
      return `Q${mx.toFixed(1)} ${my.toFixed(1)} ${end[0].toFixed(1)} ${end[1].toFixed(1)}`;
    });
    return `M${start[0]} ${start[1]} ${edges.join(" ")} Z`;
  };
  // Lines of "type": short strokes across a column, the last line of each paragraph shorter.
  const typeLines = (x: number, y0: number, y1: number, width: number) => {
    const out: string[] = [];
    for (let y = y0, n = 0; y <= y1; y += 6.5, n++) {
      const end = n % 5 === 4 ? width * (0.35 + rand() * 0.3) : width * (0.9 + rand() * 0.1);
      out.push(line(x, y, x + end, y + (rand() - 0.5) * 0.6, 0.5));
    }
    return out.join(" ");
  };
  // Cross-hatching for the photograph.
  const hatch = (x: number, y: number, w: number, h: number) => {
    const out: string[] = [];
    for (let d = -h; d < w; d += 4.2) {
      const x1 = Math.max(x, x + d), y1 = d < 0 ? y - d : y;
      const x2 = Math.min(x + w, x + d + h), y2 = d + h > w ? y + (w - d) : y + h;
      out.push(line(x1, y1, x2, y2, 0.6));
    }
    return out.join(" ");
  };

  const mastheadSize = publication.length <= 12 ? 15 : publication.length <= 18 ? 12.5 : 10.5;
  // Long keywords ("Margaret Thatcher") go on two lines rather than being squeezed.
  const lines = splitKeyword(keyword);
  const longest = Math.max(...lines.map((l) => l.length));
  const keywordSize = lines.length > 1 ? (longest <= 8 ? 22 : 19) : longest <= 6 ? 34 : longest <= 9 ? 28 : longest <= 12 ? 23 : 19;
  const fitKeyword = longest * keywordSize * 0.52 > 170;
  const fitMasthead = publication.length * mastheadSize * 0.55 > 172;

  return (
    <svg viewBox="0 0 200 250" className="block h-auto w-full overflow-visible" aria-hidden="true" focusable="false">
      {/* The sheet underneath, peeking out */}
      <path d={outline([[12, 10], [194, 6], [197, 244], [15, 247]])} fill="var(--color-stone)" stroke={ink} strokeOpacity="0.35" strokeWidth="1" />
      {/* The front page */}
      <path d={outline([[6, 4], [190, 4], [190, 242], [6, 242]])} fill="var(--color-paper)" stroke={ink} strokeWidth="1.15" strokeLinejoin="round" />
      {/* The fold across the middle */}
      <path d={line(8, 124, 188, 124, 1)} stroke={ink} strokeOpacity="0.14" strokeWidth="1" strokeDasharray="3 3" fill="none" />

      {/* Masthead */}
      <text
        x="98"
        y="29"
        textAnchor="middle"
        className="font-serif"
        fontSize={mastheadSize}
        fill={ink}
        letterSpacing="0.4"
        {...(fitMasthead ? { textLength: 172, lengthAdjust: "spacingAndGlyphs" } : {})}
      >
        {publication}
      </text>
      <path d={`${line(14, 36, 182, 36)} ${line(14, 39, 182, 39, 0.5)}`} stroke={ink} strokeWidth="0.8" fill="none" />
      <text x="15" y="47.5" fontSize="5.6" fill={ink} fillOpacity="0.7" letterSpacing="0.9" className="font-sans">
        LONDON
      </text>
      {date && (
        <text x="181" y="47.5" fontSize="5.6" fill={ink} fillOpacity="0.7" letterSpacing="0.6" textAnchor="end" className="font-sans">
          {date.toUpperCase()}
        </text>
      )}
      <path d={line(14, 51, 182, 51)} stroke={ink} strokeWidth="0.6" fill="none" />

      {/* The headline: the article's keyword */}
      {lines.map((text, i) => (
        <text
          key={i}
          x="98"
          y={lines.length > 1 ? 69 + i * 20 : keywordSize >= 28 ? 85 : 81}
          textAnchor="middle"
          className="font-serif"
          fontSize={keywordSize}
          fontWeight="500"
          fill={ink}
          {...(fitKeyword && text.length === longest ? { textLength: 170, lengthAdjust: "spacingAndGlyphs" } : {})}
        >
          {text}
        </text>
      ))}
      <path d={line(14, 96, 182, 96)} stroke={ink} strokeWidth="0.5" strokeOpacity="0.7" fill="none" />

      {/* Picture, with its caption, and the columns of type */}
      <path d={outline([[15, 104], [103, 104], [103, 160], [15, 160]])} fill="none" stroke={ink} strokeWidth="0.9" />
      <path d={hatch(17, 106, 84, 52)} stroke={ink} strokeOpacity="0.28" strokeWidth="0.6" fill="none" />
      <g stroke={ink} strokeWidth="0.75" strokeLinecap="round" fill="none">
        <path d={typeLines(15, 168, 168, 70)} strokeOpacity="0.55" />
        <path d={typeLines(15, 179, 233, 88)} strokeOpacity="0.32" />
        <path d={typeLines(111, 106, 233, 71)} strokeOpacity="0.32" />
      </g>
      <path d={line(107, 104, 107, 234, 0.8)} stroke={ink} strokeOpacity="0.25" strokeWidth="0.6" fill="none" />
    </svg>
  );
}

/** One line for short keywords; two balanced lines for long ones of several words. */
function splitKeyword(keyword: string): string[] {
  const words = keyword.trim().split(/\s+/);
  if (keyword.length <= 13 || words.length < 2) return [keyword];
  let best = [keyword];
  let bestDiff = Infinity;
  for (let i = 1; i < words.length; i++) {
    const a = words.slice(0, i).join(" "), b = words.slice(i).join(" ");
    const diff = Math.abs(a.length - b.length);
    if (diff < bestDiff) [best, bestDiff] = [[a, b], diff];
  }
  return best;
}

/** A small repeatable random-number generator, so a sketch is drawn the same way every time. */
function seeded(text: string) {
  let h = 1779033703 ^ text.length;
  for (let i = 0; i < text.length; i++) {
    h = Math.imul(h ^ text.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
