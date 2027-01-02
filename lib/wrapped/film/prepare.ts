// Gets a film ready to be drawn (Purify Wrapped, N85), on the page, which has the letters, the icons and the app's own
// colors: its stones are laid, and everything else is drawn once, at the size it is seen. A little at a time, so that the
// screen is never held. What comes out can be handed to a worker (./reel.ts).

import { drawBadge } from "./medal";
import type { BadgeId } from "@/lib/profile/badges";
import { loadPicture } from "@/lib/share/drawVerseCard";
import type { StoneColors } from "../stones/draw";
import { CROSS, crossAt, type Rect } from "../stones/figures";
import type { Laid } from "../stones/lay";
import { laidBy, type Hand, type Picture } from "../stones/pictures";
import { placed, sheet, type Ink } from "../stones/shapes";
import type { Over } from "../story";
import { FILM, type Film, type Shot } from "./plan";
import { placedOver, ROOM, SIDE, SIGN_TOP, WORDS_TOP, type Plate, type Reel } from "./reel";
import { measured, verseSize, write, type Letters } from "./words";

/** What the page knows and the film needs. */
export type Page = {
  colors: StoneColors;
  /** The words' two inks, and the letters of the app and of its reading. */
  ink: string;
  quiet: string;
  sans: string;
  serif: string;
  /** The app is read from the right: then every line begins there. */
  right: boolean;
  /** What the film is called, at its foot. */
  sign: string;
  hand: Hand;
  /** A badge as the app draws it. */
  medal: (id: BadgeId) => SVGSVGElement | null;
};

const WIDE = FILM.w - SIDE * 2;
/** So long at a time, and then the screen has its turn. */
const SLICE_MS = 7;

async function laid(picture: Picture, hand: Hand): Promise<Laid> {
  const kept = laidBy(hand);
  const had = kept.get(picture.key);
  if (had) return had;
  const steps = picture.steps(hand);
  for (let from = performance.now(); ; ) {
    const { done, value } = steps.next();
    if (done) {
      kept.set(picture.key, value);
      return value;
    }
    if (performance.now() - from < SLICE_MS) continue;
    await new Promise((go) => setTimeout(go, 0));
    from = performance.now();
  }
}

/** A plate at a place, drawn in its own points by `draw`, as sharp as the film is. */
async function plate(at: Rect, scale: number, draw: (c: Ink) => void): Promise<Plate> {
  const c = sheet(Math.max(1, Math.round(at.w * scale)), Math.max(1, Math.round(at.h * scale)));
  c.imageSmoothingQuality = "high";
  c.scale(c.canvas.width / at.w, c.canvas.height / at.h);
  draw(c);
  return { at, of: await createImageBitmap(c.canvas, { premultiplyAlpha: "premultiply" }) };
}

function wordsOf({ head, line }: Pick<Shot, "head" | "line">, page: Page, scale: number): Promise<Plate> {
  const set = (share: number) => {
    const c = sheet(8, 8);
    const large: Letters = { size: 24 * share, weight: 600, family: page.sans, color: page.ink, line: 28 * share, track: -0.02 };
    const small: Letters = { size: 15.5 * share, weight: 400, family: page.sans, color: page.quiet, line: 22 * share };
    const first = measured(c, head, large, WIDE);
    const second = line ? measured(c, line, small, WIDE) : [];
    return { large, small, first, second, h: first.length * large.line + (second.length ? 6 + second.length * small.line : 0) + 6 };
  };
  // In a language of long words they stand smaller, and never on what the film is called.
  let share = 1;
  while (share > 0.6 && set(share).h > SIGN_TOP - WORDS_TOP - 6) share -= 0.03;
  const { large, small, first, second, h } = set(share);
  const x = page.right ? WIDE : 0;
  return plate({ x: SIDE, y: WORDS_TOP, w: WIDE, h }, scale, (ink) => {
    const next = write(ink, first, large, { x, top: 0, right: page.right });
    write(ink, second, small, { x, top: next + 6, right: page.right });
  });
}

/** The cross, and what the film is called. */
function signOf(page: Page, scale: number): Promise<Plate> {
  const h = 20;
  const cross = crossAt(0, 1, 18);
  return plate({ x: SIDE, y: SIGN_TOP, w: WIDE, h }, scale, (c) => {
    c.save();
    c.translate(page.right ? WIDE - cross.w : 0, cross.y);
    c.scale(cross.w / CROSS.w, cross.h / CROSS.h);
    c.fillStyle = page.ink;
    c.fill(new Path2D(CROSS.d));
    c.restore();
    const from = cross.w + 7;
    write(c, [page.sign], { size: 13, weight: 600, family: page.sans, color: page.ink, line: h }, { x: page.right ? WIDE - from : from, top: 0, right: page.right });
  });
}

async function overOf(over: Over, page: Page, scale: number): Promise<Plate | null> {
  const at = placedOver(over.at);
  const { w, h } = at;
  if (over.kind === "icon") {
    const icon = await loadPicture(over.src);
    return icon && plate(at, scale, (c) => c.drawImage(icon.source, 0, 0, w, h));
  }
  if (over.kind === "cross")
    return plate(at, scale, (c) => {
      c.scale(w / CROSS.w, h / CROSS.h);
      c.fillStyle = page.ink;
      c.fill(new Path2D(CROSS.d));
    });
  if (over.kind === "medal") {
    const badge = await drawBadge(page.medal(over.id), Math.round(w * scale));
    return badge && plate(at, scale, (c) => c.drawImage(badge, 0, 0, w, h));
  }
  if (over.kind === "film") return null;
  const set = (share: number) => {
    const size = verseSize(over.text) * ROOM.k * share;
    const verse: Letters = { size, weight: 400, family: page.serif, color: page.ink, line: size * 1.38 };
    const from: Letters = { size: 16 * ROOM.k * share, weight: 400, family: page.sans, color: page.quiet, line: 24 * ROOM.k * share };
    const lines = measured(sheet(8, 8), over.text, verse, w);
    const gap = 14 * ROOM.k;
    return { verse, from, lines, gap, high: lines.length * verse.line + gap + from.line };
  };
  // It stands whole on its leaf.
  let share = 1;
  while (share > 0.5 && set(share).high > h) share -= 0.03;
  const { verse, from, lines, gap, high } = set(share);
  return plate(at, scale, (c) => {
    const next = write(c, lines, verse, { x: w / 2, top: (h - high) / 2, middle: true });
    write(c, [over.label], from, { x: w / 2, top: next + gap, middle: true });
  });
}

/** All of it. `scale`: the film's pixels to a point. */
export async function reelOf({ shots, ms }: Film, page: Page, scale: number): Promise<Reel> {
  const said = shots.map((s) => `${s.head} ${s.line ?? ""}`).join(" ") + page.sign;
  await Promise.all([`600 24px ${page.sans}`, `400 16px ${page.sans}`, `850 100px ${page.sans}`, `400 24px ${page.serif}`].map((font) => document.fonts.load(font, said).catch(() => [])));
  const reel: Reel = { ms, shots: [], sign: await signOf(page, scale), colors: page.colors, most: page.hand.most, grain: page.hand.pitch * ROOM.k };
  for (const { picture, way, from, ms: flies, to, sweep, over, head, line } of shots) {
    const stones = placed(await laid(picture, page.hand), ROOM.k, ROOM.x, ROOM.y);
    const plates = await Promise.all(over.map((o) => overOf(o, page, scale)));
    reel.shots.push({ laid: stones, way, from, ms: flies, to, sweep, words: await wordsOf({ head, line }, page, scale), over: plates.filter((p) => p !== null) });
  }
  return reel;
}

/** What is handed over, and not copied, when it goes to a worker. */
export const handedOver = ({ shots, sign }: Reel): Transferable[] => [sign, ...shots.flatMap((s) => [s.words, ...s.over])].map((p) => p.of);
