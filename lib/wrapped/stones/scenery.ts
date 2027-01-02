// The pictures of things (Purify Wrapped, N85): a church, a bell, a ship. Each is a few outlines in the box of 360 by 440
// points, from the back to the front, in the marble each is made of (./figures.ts). No face and no figure of a saint is
// ever one of them, and no cross: an icon and a cross stand whole, over the stones (../story.ts).

import { arch, box, composed, crossAt, crossHole, lit, round, type Figure, type Rect } from "./figures";
import { PART } from "./flight";
import { finer, type Hand, type Picture } from "./pictures";
import { laying, MARBLE, sizeFor } from "./shapes";

const { pale, grey, dark } = MARBLE;

const scenery = (key: string, figures: () => Figure[], fine = 1): Picture => ({
  key,
  steps: (hand: Hand) => laying(composed(figures(), hand.family), hand.pitch * fine, hand.most),
});

/** The same outline on the other side of the middle line. */
const mirrored = (f: Figure): Figure[] => {
  // Each letter says which of its numbers go across (x), which down (y), and what an arc's flags are.
  const shape: Record<string, string> = { M: "xy", L: "xy", H: "x", V: "y", C: "xyxyxy", Q: "xyxy", Z: "", h: "w", v: "y", a: "rrrrswy" };
  const d = f.d!.replace(/([A-Za-z])([^A-Za-z]*)/g, (_, letter: string, rest: string) => {
    const kinds = shape[letter];
    const numbers = rest.match(/-?\d+(?:\.\d+)?/g) ?? [];
    return (
      letter +
      numbers
        .map((n, i) => {
          const kind = kinds[i % kinds.length];
          return kind === "x" ? r2(360 - Number(n)) : kind === "w" ? -Number(n) : kind === "s" ? 1 - Number(n) : n;
        })
        .join(" ")
    );
  });
  return [f, { ...f, d }];
};
const r2 = (v: number) => Math.round(v * 100) / 100;

/** A niche: a wall of dark marble with a round head, its edge in white. What stands in it is cut out of it. */
const niche = (edge = 13): Figure[] => [
  { d: arch(180, 436, 352, 430), tones: undefined },
  { d: arch(180, 436 - edge, 352 - edge * 2, 430 - edge * 2), tones: dark, gap: 2.4 },
];
/** A round of dark marble in a white ring. */
const medallion = (cy = 206, r = 172, edge = 15): Figure[] => [
  { d: round(180, cy, r) },
  { d: round(180, cy, r - edge), tones: dark, gap: 2.4 },
];

/** An onion dome: its middle, where it stands, its width and its height. */
function dome(x: number, y: number, w: number, h: number): string {
  const p = (dx: number, dy: number) => `${Math.round((x + dx * w) * 10) / 10} ${Math.round((y - dy * h) * 10) / 10}`;
  return `M${p(-0.36, 0)}C${p(-0.62, 0.2)} ${p(-0.52, 0.5)} ${p(-0.24, 0.66)}C${p(-0.08, 0.76)} ${p(-0.03, 0.86)} ${p(0, 1)}C${p(0.03, 0.86)} ${p(0.08, 0.76)} ${p(0.24, 0.66)}C${p(0.52, 0.5)} ${p(0.62, 0.2)} ${p(0.36, 0)}Z`;
}

/** The church of the last picture. Its cross is set over it, whole. */
export const CHURCH_CROSS = crossAt(180, 36, 52);
export const church = (): Picture =>
  scenery("church", () => [
    ...niche(),
    crossHole(CHURCH_CROSS, 3),
    { d: box(38, 396, 284, 12), tones: grey },
    { d: box(54, 380, 252, 13), tones: pale },
    // The aisles, and their half domes.
    { d: "M58 376V300C58 282 70 270 88 270H104V376Z", tones: pale },
    { d: "M302 376V300C302 282 290 270 272 270H256V376Z", tones: pale },
    // The walls, under three round gables.
    { d: "M102 376V252a26 26 0 0 1 52 0a26 26 0 0 1 52 0a26 26 0 0 1 52 0V376Z" },
    // The small domes on their drums.
    { d: box(103, 196, 30, 30), tones: pale },
    { d: box(227, 196, 30, 30), tones: pale },
    { d: dome(118, 194, 44, 52) },
    { d: dome(242, 194, 44, 52) },
    // The great one.
    { d: box(146, 168, 68, 56), tones: pale },
    { d: dome(180, 166, 104, 78) },
    { d: arch(163, 216, 10, 34), tones: dark },
    { d: arch(180, 216, 10, 34), tones: dark },
    { d: arch(197, 216, 10, 34), tones: dark },
    { d: arch(180, 376, 46, 92), tones: dark },
    { d: arch(180, 376, 26, 72), tones: grey },
    { d: arch(128, 330, 15, 46), tones: dark },
    { d: arch(232, 330, 15, 46), tones: dark },
    { d: arch(81, 340, 12, 34), tones: dark },
    { d: arch(279, 340, 12, 34), tones: dark },
  ]);

/** The five loaves and the two fish: the floor at Tabgha, where they were broken. */
export const loaves = (): Picture =>
  scenery("loaves", () => {
    const fish = "M58 104C92 142 94 224 66 290L90 336C76 332 66 330 58 330C50 330 40 332 26 336L50 290C22 224 24 142 58 104Z";
    return [
      { d: box(4, 40, 352, 360) },
      { d: box(18, 54, 324, 332), tones: dark, gap: 2.4 },
      ...mirrored({ d: fish }),
      ...mirrored({ d: "M34 172Q58 190 82 172", line: 6, tones: dark, gap: 0 }),
      ...mirrored({ d: "M58 196V286", line: 7, tones: grey, gap: 1 }),
      { d: round(50, 146, 4), tones: dark },
      { d: round(310, 146, 4), tones: dark },
      // The loaves, and the basket under them.
      { d: round(180, 142, 24), tones: pale },
      { d: round(148, 180, 25) },
      { d: round(212, 180, 25) },
      { d: round(126, 220, 22), tones: pale },
      { d: round(234, 220, 22), tones: pale },
      { d: "M106 236H254L238 338H122Z" },
      { d: "M114 262H246", line: 7, tones: grey, blunt: true },
      { d: "M118 288H242", line: 7, tones: grey, blunt: true },
      { d: "M122 314H238", line: 7, tones: grey, blunt: true },
    ];
  });

/** An open Bible. */
export const openBook = (): Picture =>
  scenery("book", () => {
    const line = (y: number): Figure[] => mirrored({ d: `M58 ${y}C94 ${y - 7} 130 ${y - 3} 160 ${y + 10}`, line: 6.4, tones: grey, gap: 1.4 });
    return [
      ...niche(),
      { d: "M180 158C146 136 96 132 30 144V352C96 340 146 344 180 364C214 344 264 340 330 352V144C264 132 214 136 180 158Z", tones: grey },
      ...mirrored({ d: "M176 168C144 146 98 142 42 152V338C98 328 144 332 176 352Z" }),
      ...[184, 206, 228, 250, 272, 294, 316].flatMap(line),
      { d: "M174 360H186V404L180 396L174 404Z", tones: pale },
    ];
  });

/** The fish of the first Christians, over water that goes on moving. */
export const fish = (): Picture =>
  scenery("fish", () => [
    ...medallion(),
    { d: "M40 272Q64 260 88 272T136 272T184 272T232 272T280 272T322 272", line: 8, tones: grey, part: PART.water },
    { d: "M58 298Q80 286 102 298T148 298T194 298T240 298T304 298", line: 8, tones: pale, part: PART.water },
    { d: "M88 324Q108 313 128 324T168 324T208 324T272 324", line: 8, tones: grey, part: PART.water },
    { d: "M50 190C88 126 190 118 250 176L312 128C302 166 302 214 312 252L250 204C190 262 88 254 50 190Z" },
    { d: "M118 146C132 172 132 208 118 234", line: 6, tones: dark, gap: 0 },
    { d: round(84, 180, 6), tones: dark },
    { d: "M146 166Q160 190 146 214", line: 6, tones: grey, gap: 1 },
    { d: "M174 160Q190 190 174 220", line: 6, tones: grey, gap: 1 },
    { d: "M202 166Q216 190 202 214", line: 6, tones: grey, gap: 1 },
  ]);

/** A lamp on its stand, lit: it gives light to everyone in the house. */
export const lamp = (): Picture =>
  scenery("lamp", () => [
    ...niche(),
    { d: box(112, 388, 136, 14), tones: pale },
    { d: "M170 300H190L196 350C200 372 214 380 226 386H134C146 380 160 372 164 350Z", tones: pale },
    { d: round(180, 322, 13) },
    { d: box(126, 288, 108, 12) },
    // Its bowl, its spout at the one side, its handle at the other.
    { d: "M262 214C286 206 304 222 300 244C297 262 276 270 258 262", line: 12, tones: grey },
    { d: "M84 214C100 214 116 218 132 224H236C254 226 268 230 268 240C262 270 226 286 184 286C140 286 110 268 98 240C94 230 86 224 78 224C72 222 76 214 84 214Z" },
    { d: round(186, 240, 13), tones: dark },
    ...lit(84, 210, 104),
  ]);

/** A candle, and the two beside it. */
export const candle = (): Picture =>
  scenery("candle", () => [
    ...niche(),
    { d: "M64 366H296C292 396 250 410 180 410C110 410 68 396 64 366Z", tones: grey },
    { d: box(56, 352, 248, 14), tones: pale },
    { d: box(92, 266, 26, 86), tones: pale },
    { d: box(242, 266, 26, 86), tones: pale },
    { d: "M160 202C166 196 194 196 200 202V352H160Z" },
    { d: "M200 214C208 218 208 244 202 250V206Z", tones: pale },
    ...lit(180, 194, 118),
    ...lit(105, 260, 56, 1),
    ...lit(255, 260, 56, 2),
  ]);

/** A scroll, unrolled to its end. */
export const scroll = (): Picture =>
  scenery("scroll", () => [
    ...medallion(206, 176),
    { d: "M92 122H268V290H92Z" },
    { d: box(64, 98, 232, 30), tones: pale },
    { d: box(64, 284, 232, 30), tones: pale },
    { d: round(58, 113, 11), tones: grey },
    { d: round(302, 113, 11), tones: grey },
    { d: round(58, 299, 11), tones: grey },
    { d: round(302, 299, 11), tones: grey },
    ...[148, 170, 192, 214, 236, 258].map((y, i): Figure => ({ d: `M112 ${y}H${i === 5 ? 190 : 248}`, line: 6.4, tones: grey, gap: 1.4, blunt: true })),
  ]);

/** May: the doors stand open. */
export const doors = (): Picture =>
  scenery("doors", () => [
    { d: arch(180, 396, 236, 374) },
    { d: arch(180, 396, 206, 358), tones: dark, gap: 2.4 },
    // The leaves, swung out to both sides, each with its panels.
    { d: "M78 396V144C66 150 44 168 30 178V424Z", tones: pale, gap: 3 },
    { d: "M282 396V144C294 150 316 168 330 178V424Z", tones: pale, gap: 3 },
    { d: "M67 262V186L43 204V272Z", tones: grey },
    { d: "M293 262V186L317 204V272Z", tones: grey },
    { d: "M67 378V284L43 294V400Z", tones: grey },
    { d: "M293 378V284L317 294V400Z", tones: grey },
    // The floor goes in, and at its end is the sanctuary's own arch.
    { d: arch(180, 262, 66, 132), tones: pale },
    { d: arch(180, 262, 44, 112) },
    ...[0, 1, 2, 3, 4, 5].map((i): Figure => {
      const a = i / 6;
      const b = (i + 1) / 6;
      const y = (u: number) => 268 + 128 * u * u;
      const half = (u: number) => 32 + 66 * u * u;
      return { d: `M${180 - half(a)} ${y(a) + 1}H${180 + half(a)}L${180 + half(b)} ${y(b) - 1}H${180 - half(b)}Z`, tones: i % 2 ? grey : undefined, grain: 0.7 + 0.5 * b };
    }),
  ]);

/** June: the Fathers on their shelves. */
export const shelf = (): Picture =>
  scenery("shelf", () => {
    const rows: [number, [number, number, 0 | 1 | 2][]][] = [
      [146, [[30, 92, 0], [22, 78, 2], [34, 100, 1], [26, 86, 0], [40, 96, 2], [24, 74, 0], [34, 92, 1], [26, 84, 0], [30, 96, 2]]],
      [272, [[26, 86, 1], [38, 96, 0], [24, 76, 2], [30, 90, 0], [22, 82, 1], [42, 98, 0], [28, 80, 2], [26, 92, 0], [30, 84, 1]]],
      [398, [[36, 94, 0], [26, 80, 1], [30, 92, 2], [24, 76, 0], [34, 98, 0], [28, 86, 1], [40, 94, 2], [22, 78, 0], [26, 90, 1]]],
    ];
    const tones = [undefined, pale, grey];
    return rows.flatMap(([foot, books]): Figure[] => {
      const wide = books.reduce((s, [w]) => s + w + 3, -3);
      let x = 180 - wide / 2;
      const out: Figure[] = [{ d: box(18, foot + 2, 324, 13), tones: pale }];
      for (const [w, h, tone] of books) {
        out.push({ d: box(x, foot - h, w, h), tones: tones[tone] });
        // The band on its back.
        out.push({ d: box(x, foot - h + 16, w, 7), tones: tone === 2 ? pale : dark, gap: 0.6 });
        x += w + 3;
      }
      return out;
    });
  }, 0.96);

/** July: David's own instrument. */
export const lyre = (): Picture =>
  scenery("lyre", () => [
    ...medallion(),
    { d: "M132 306C92 268 72 192 92 132C98 112 92 98 78 92C96 74 124 88 122 120C120 176 124 234 156 274Z" },
    { d: "M228 306C268 268 288 192 268 132C262 112 268 98 282 92C264 74 236 88 238 120C240 176 236 234 204 274Z" },
    { d: "M100 128H260V146H100Z", tones: pale },
    { d: "M124 288C144 266 216 266 236 288C246 312 224 342 180 342C136 342 114 312 124 288Z" },
    { d: round(180, 308, 12), tones: dark },
    ...[146, 163, 180, 197, 214].map((x, i): Figure => ({ d: `M${x} 150V${[276, 272, 270, 272, 276][i]}`, line: 5.2, tones: pale, blunt: true, gap: 1.4, grain: 0.8 })),
  ]);

/** August: the first grapes, blessed on the Transfiguration. */
export const grapes = (): Picture =>
  scenery("grapes", () => {
    // Rows of a bunch, each a little narrower than the one over it.
    const g = [4, 5, 4, 3, 2, 1].flatMap((n, row) => Array.from({ length: n }, (_, i): [number, number] => [180 + (i - (n - 1) / 2) * 46, 156 + row * 41]));
    return [
      { d: "M180 128C180 96 172 66 150 44", line: 11, tones: grey },
      { d: "M178 84C196 52 236 34 276 42C270 52 274 60 284 66C268 72 264 82 268 94C252 90 242 96 238 108C224 96 200 90 178 84Z", tones: pale },
      { d: "M170 92C150 70 118 62 88 72C94 80 92 88 84 94C98 98 102 106 100 116C114 110 124 114 128 124C138 110 154 98 170 92Z", tones: grey },
      ...g.map(([x, y], i): Figure => ({ d: round(x, y, 21.5), tones: [undefined, pale, undefined, grey, pale][(i * 3) % 5], gap: 1.6 })),
    ];
  });

/** September: larger screens. */
export const screens = (): Picture =>
  scenery("screens", () => {
    const rounded = (x: number, y: number, w: number, h: number, r: number) => `M${x + r} ${y}H${x + w - r}a${r} ${r} 0 0 1 ${r} ${r}V${y + h - r}a${r} ${r} 0 0 1 ${-r} ${r}H${x + r}a${r} ${r} 0 0 1 ${-r} ${-r}V${y + r}a${r} ${r} 0 0 1 ${r} ${-r}Z`;
    return [
      // The window on a desk.
      { d: rounded(42, 60, 276, 196, 14) },
      { d: rounded(55, 73, 250, 170, 6), tones: dark, gap: 2 },
      ...[104, 126, 148].map((y, i): Figure => ({ d: `M76 ${y}H${[206, 232, 184][i]}`, line: 6.4, tones: i ? grey : pale, blunt: true })),
      // The tablet, and the phone before it.
      { d: rounded(184, 150, 138, 212, 16), gap: 3.4 },
      { d: rounded(197, 163, 112, 186, 6), tones: dark, gap: 2 },
      ...[190, 212, 234, 256, 278].map((y, i): Figure => ({ d: `M214 ${y}H${[292, 280, 292, 270, 286][i]}`, line: 6.4, tones: i ? grey : pale, blunt: true })),
      { d: rounded(92, 226, 88, 172, 18), gap: 3.4 },
      { d: rounded(103, 237, 66, 150, 9), tones: dark, gap: 2 },
      ...[262, 284, 306, 328].map((y, i): Figure => ({ d: `M116 ${y}H${[156, 150, 156, 142][i]}`, line: 6.4, tones: i ? grey : pale, blunt: true })),
    ];
  });

/** October: the bell, and it swings. */
export const bell = (): Picture =>
  scenery("bell", () => [
    { d: arch(180, 420, 316, 404) },
    { d: arch(180, 420, 286, 388), tones: dark, gap: 2.4 },
    { d: box(40, 92, 280, 16), tones: pale },
    { d: round(180, 322, 20), tones: pale, part: PART.bell, gap: 5 },
    { d: "M168 104H192V134H168Z", tones: grey, part: PART.bell, gap: 5 },
    { d: "M180 126C222 126 236 158 238 206C240 258 254 282 278 300H82C106 282 120 258 122 206C124 158 138 126 180 126Z", part: PART.bell, gap: 7 },
    { d: "M128 196H232", line: 7, tones: grey, part: PART.bell, gap: 1, blunt: true },
    { d: "M112 262H248", line: 7, tones: grey, part: PART.bell, gap: 1, blunt: true },
  ]);

/** November: a page of one's own. */
export const quill = (): Picture =>
  scenery("quill", () => [
    ...niche(),
    { d: "M60 190H300V404H60Z" },
    ...[222, 246, 270].map((y, i): Figure => ({ d: `M84 ${y}H${[168, 150, 132][i]}`, line: 6.4, tones: grey, blunt: true, gap: 1.4 })),
    ...[330, 354, 378].map((y, i): Figure => ({ d: `M84 ${y}H${[276, 276, 200][i]}`, line: 6.4, tones: grey, blunt: true, gap: 1.4 })),
    // The feather: two sides and the shaft between them.
    { d: "M296 46C226 66 166 142 150 250C176 244 196 232 214 214L204 212C226 200 244 184 258 164L246 164C272 138 292 96 296 46Z", tones: pale, gap: 5 },
    { d: "M296 46C226 66 166 142 150 250L140 292", line: 6, gap: 2, tones: dark },
    { d: "M284 70C232 108 184 180 156 262L142 296", line: 6, gap: 1.6 },
  ]);

/** December: a small church in the falling snow, and the star over it. */
export const snow = (): Picture =>
  scenery("snow", () => [
    { d: box(4, 24, 352, 396) },
    { d: box(18, 38, 324, 368), tones: dark, gap: 2.4 },
    { d: "M18 322C76 276 128 288 180 298C234 310 286 282 342 290V406H18Z" },
    // The way to its door, trodden in the snow.
    { d: "M190 316C196 340 168 352 176 376C180 390 196 396 204 406H166C158 392 142 384 142 366C142 344 168 338 166 316Z", tones: grey },
    { d: box(138, 226, 84, 84), tones: pale },
    { d: "M128 230L180 188L232 230Z" },
    { d: box(165, 156, 30, 40), tones: pale },
    { d: dome(180, 156, 48, 56) },
    { d: arch(180, 310, 26, 52), tones: dark },
    { d: "M66 302L92 236L118 302Z", tones: grey },
    { d: "M252 302L274 246L296 302Z", tones: grey },
    // The star has the eight points it has in the icons: a square, and a square on its corner.
    { d: "M70 82H110V122H70ZM90 73.700L118.300 102L90 130.300L61.700 102Z", grain: 0.8 },
    ...[[44, 176], [66, 214], [134, 158], [146, 84], [226, 92], [254, 150], [292, 112], [318, 190], [240, 206], [40, 250], [206, 60], [168, 110], [272, 66], [128, 204], [314, 240], [138, 54], [36, 140], [318, 64], [300, 226], [250, 254]].map(
      ([x, y]): Figure => ({ d: box(x - 3.2, y - 3.2, 6.4, 6.4), part: PART.snow, gap: 0 }),
    ),
  ]);

/** Where it goes: a ship on a living sea. */
export const ship = (): Picture =>
  scenery("ship", () => [
    { d: box(0, 30, 360, 380), tones: dark, gap: 2.4 },
    { d: "M178 60V298", line: 9, tones: pale, part: PART.ship, gap: 5, blunt: true },
    { d: "M190 76C262 104 282 176 270 252C244 244 214 242 190 246Z", part: PART.ship, gap: 6 },
    { d: "M166 104C120 136 98 190 96 250C120 244 144 244 166 248Z", tones: pale, part: PART.ship, gap: 6 },
    { d: "M44 276C80 292 130 298 180 298C232 298 282 290 320 268C312 312 284 344 250 348H112C78 344 54 318 44 276Z", part: PART.ship, gap: 6 },
    { d: "M62 306C100 316 140 320 180 320C226 320 270 314 304 302", line: 7, tones: grey, part: PART.ship, gap: 1 },
    { d: "M0 344Q22 330 44 344T88 344T132 344T176 344T220 344T264 344T308 344T360 344V368H0Z", tones: pale, part: PART.water, gap: 3 },
    { d: "M0 366Q22 354 44 366T88 366T132 366T176 366T220 366T264 366T308 366T360 366V410H0Z", tones: grey, part: PART.water, gap: 1 },
  ]);

/** Purify's own mark, whole, in a round of marble whose rows follow it. */
export const MARK_CROSS = crossAt(180, 92, 228);
export const mark = (): Picture => scenery("mark", () => [...medallion(206, 176, 16), crossHole(MARK_CROSS, 5)]);

/**
 * A wall with a place in it for an icon as it is, never cut. `shape` is its width against its height, and it is no wider
 * than `widest`, so a small one stays sharp: then there is more of the wall round it.
 */
export function iconPlace(shape: number, widest = 244): Rect {
  const h = Math.min(330, Math.min(244, widest) / shape);
  return { x: 180 - (h * shape) / 2, y: 218 - h / 2, w: h * shape, h };
}
export const iconWall = (shape: number, widest?: number): Picture => {
  const at = iconPlace(shape, widest);
  const star = (x: number, y: number): Figure => ({ d: `${box(x - 9, y - 9, 18, 18)}M${x} ${y - 13}L${x + 13} ${y}L${x} ${y + 13}L${x - 13} ${y}Z`, tones: pale, grain: 0.8 });
  const [x0, y0, x1, y1] = [Math.max(4, at.x - 46), Math.max(4, at.y - 46), Math.min(356, at.x + at.w + 46), Math.min(436, at.y + at.h + 46)];
  return scenery(`icon-${shape.toFixed(3)}-${Math.round(at.w)}`, () => [
    { d: box(x0, y0, x1 - x0, y1 - y0) },
    { d: box(x0 + 13, y0 + 13, x1 - x0 - 26, y1 - y0 - 26), tones: dark, gap: 2.4 },
    star(x0 + 29, y0 + 29),
    star(x1 - 29, y0 + 29),
    star(x0 + 29, y1 - 29),
    star(x1 - 29, y1 - 29),
    { d: box(at.x - 9, at.y - 9, at.w + 18, at.h + 18), gap: 2 },
    { ...{ d: box(at.x, at.y, at.w, at.h) }, hole: true, gap: 1.5 },
  ]);
};

/**
 * A wall round their film, which is as tall against its width as a phone. It is given all the room there is, whatever the
 * box of the other pictures is (../play.ts, Beat.framed), so its stones are finer.
 */
export const FILM_PLACE: Rect = { x: 90, y: 34, w: 180, h: 320 };
export const FILM_FRAME: Rect = { x: 60, y: 4, w: 240, h: 380 };
export const filmWall = (): Picture => {
  const { x, y, w, h } = FILM_PLACE;
  const round = (by: number) => box(x - by, y - by, w + by * 2, h + by * 2);
  return scenery("film", () => [{ d: round(30) }, { d: round(21), tones: dark, gap: 2.2 }, { d: round(9), gap: 2.2 }, { d: round(0), hole: true, gap: 1.5 }], 0.74);
};

/** A leaf of a calendar, with its day. */
export const dayLeaf = (day: number): Picture => ({
  key: `day-${day}`,
  steps: (hand) => {
    const size = sizeFor(String(day), { family: hand.family }, 196, 172);
    return laying(
      composed(
        [
          { d: box(44, 66, 272, 322) },
          { d: box(57, 79, 246, 54), tones: pale, gap: 2.2 },
          { d: box(57, 137, 246, 238), tones: dark, gap: 2.2 },
          ...[112, 248].map((x): Figure => ({ d: `M${x} 50V100`, line: 15, gap: 3.4 })),
          { letters: { text: String(day), cx: 180, base: 256 + size * 0.35, size }, grain: finer(size, hand), gap: 3.4 },
        ],
        hand.family,
      ),
      hand.pitch,
      hand.most,
    );
  },
});

/** One badge, as large as the round of the first year before it, and in the same ring (./pictures.ts, firstYear). */
export const BADGE_PLACE: Rect = { x: 36, y: 60, w: 288, h: 288 };
export const badgeRing = (): Picture =>
  scenery("badge", () => [{ d: round(180, 204, 176) }, { d: round(180, 204, 156), tones: dark, gap: 2.4 }, { d: round(180, 204, 144), hole: true, gap: 4 }]);

/** Rounds of marble with room in each for a badge, up to six of them. */
const ROUNDELS: Record<number, readonly [x: number, y: number, r: number][]> = {
  1: [[180, 210, 140]],
  2: [[92, 210, 84], [268, 210, 84]],
  3: [[180, 120, 84], [92, 292, 84], [268, 292, 84]],
  4: [[92, 122, 84], [268, 122, 84], [92, 298, 84], [268, 298, 84]],
  5: [[98, 84, 70], [262, 84, 70], [180, 212, 70], [98, 340, 70], [262, 340, 70]],
  6: [[98, 74, 70], [262, 74, 70], [98, 220, 70], [262, 220, 70], [98, 366, 70], [262, 366, 70]],
};
const medalOf = (r: number) => r * 0.62;
export const roundelPlaces = (n: number): Rect[] => ROUNDELS[n].map(([x, y, r]) => ({ x: x - medalOf(r), y: y - medalOf(r), w: medalOf(r) * 2, h: medalOf(r) * 2 }));
export const roundels = (n: number): Picture =>
  scenery(`roundels-${n}`, () =>
    ROUNDELS[n].flatMap(([x, y, r]): Figure[] => [
      { d: round(x, y, r) },
      { d: round(x, y, r - 11), tones: dark, gap: 2.2 },
      { d: round(x, y, medalOf(r)), hole: true, gap: 4 },
    ]),
  );

/** A leaf with room for a verse: the words stand in it, in the reading letters. */
export const VERSE_PLACE: Rect = { x: 42, y: 62, w: 276, h: 296 };
export const verseLeaf = (): Picture =>
  scenery("leaf", () => {
    // A wave runs round it, as round the floors of the old churches.
    const wave = (n: number, x: number, y: number, dx: number, dy: number): Figure[] =>
      Array.from({ length: n }, (_, i) => ({ d: round(x + dx * i, y + dy * i, 7.4), tones: i % 2 ? pale : undefined, gap: 1.6, grain: 0.84 }));
    return [
      { d: box(4, 14, 352, 392) },
      { d: box(15, 25, 330, 370), tones: dark, gap: 2 },
      ...wave(15, 29, 39, 21.55, 0),
      ...wave(15, 29, 381, 21.55, 0),
      ...wave(15, 29, 61.400, 0, 21.300),
      ...wave(15, 331, 61.400, 0, 21.300),
      { d: box(38, 48, 284, 324), hole: true, gap: 4 },
    ];
  });
