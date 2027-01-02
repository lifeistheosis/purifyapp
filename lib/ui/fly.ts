/**
 * A picture flown from one place on the screen to another, and the words beside it brought along (2.2, N49): a chant's icon
 * to the corner of its page (lib/chants/fold.ts), the small player's picture up into the full one and back down to it, the
 * full player's cover into the corner of its words (components/player/NowPlayingSheet.tsx). One picture goes with the
 * reader, and is never seen twice.
 *
 *   - It flies as a copy at the larger of its two sizes, made smaller or larger on the way, so it is sharp all the way.
 *   - The copy is two: one with the corners it leaves, one with the corners it comes to, the first passing into the second.
 *     A corner made smaller with its picture would land too sharp.
 *   - By transform and opacity alone, which the phone's compositor draws whatever the page is doing. Pictured by the browser
 *     instead (lib/ui/inPageMove.ts), a part that changes its size is drawn by the page's own thread, which is busy just
 *     then; and an iPhone before iOS 18 has no such pictures at all.
 *   - Its picture is there in its first frame where it was made ready before it was needed (holdPicture). A copy made at the
 *     tap was two to four frames late, an empty place where the picture had just stood (measured on the glass).
 *
 * Whether anything may move at all is the caller's to ask (lib/ui/glide.ts, canGlide).
 */

import { GLIDE_EASE } from "./glide";

export type Box = { left: number; top: number; width: number; height: number };
/** Where a picture stands, and its four corners there, from the top left round. */
export type Place = Box & { corners: readonly number[] };
/** Words as they stood: their box, the size of their letters, and how many lines they made. */
export type Said = { box: Box; size: number; lines: number };

/** The transform that lays what stands at `to` where it stood at `from`, from its own top left corner. */
export function setBack(from: Box, to: Box): string {
  return `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width}, ${from.height / to.height})`;
}

/** The same for words, by their letters' size alone, middle on middle: a line's box does not grow as its letters do. */
export function setWordsBack(from: Said, to: Said): string {
  const k = from.size / to.size;
  const x = from.box.left + from.box.width / 2 - (to.box.width * k) / 2 - to.box.left;
  const y = from.box.top + from.box.height / 2 - (to.box.height * k) / 2 - to.box.top;
  return `translate(${x}px, ${y}px) scale(${k})`;
}

export function boxOf(el: Element | null | undefined): Box | null {
  const r = el?.getBoundingClientRect();
  return r && r.width > 0 && r.height > 0 ? { left: r.left, top: r.top, width: r.width, height: r.height } : null;
}

export function saidOf(el: Element | null | undefined): Said | null {
  const box = boxOf(el);
  if (!el || !box) return null;
  const look = getComputedStyle(el);
  const size = parseFloat(look.fontSize) || 16;
  return { box, size, lines: Math.round(box.height / (parseFloat(look.lineHeight) || size * 1.25)) };
}

const CORNERS = ["borderTopLeftRadius", "borderTopRightRadius", "borderBottomRightRadius", "borderBottomLeftRadius"] as const;

/** Where `el` stands now, with the corners it has there: drawn smaller, as the small player is once it has drawn in, they are smaller too. */
export function placeOf(el: Element | null | undefined): Place | null {
  const box = boxOf(el);
  if (!el || !box) return null;
  const look = getComputedStyle(el);
  const half = Math.min(box.width, box.height) / 2;
  const own = (el as HTMLElement).offsetWidth || box.width;
  return {
    ...box,
    corners: CORNERS.map((c) => {
      const r = parseFloat(look[c]) || 0;
      return Math.min(look[c].includes("%") ? (r / 100) * box.width : (r * box.width) / own, half);
    }),
  };
}

/** Corners as they are written on a picture drawn `k` times as large as where they belong. */
export const cornersAt = (corners: readonly number[], k: number): string => corners.map((r) => `${Math.round(r * k * 100) / 100}px`).join(" ");

/** Whether an <img> has its picture. */
export const isHere = (img: HTMLImageElement | null | undefined): img is HTMLImageElement => Boolean(img && img.complete && img.naturalWidth > 0);

/** The picture a box shows: the last in it that has come (a small copy may lie under the large one it stands in for). */
export function pictureIn(box: Element | null | undefined): HTMLImageElement | null {
  return box ? ([...box.querySelectorAll("img")].filter(isHere).at(-1) ?? null) : null;
}

/** Move `el`, which stands at its new place already, there from `back`. Nothing of the movement is left on it after. */
export function bring(el: Element, back: string, ms: number): Animation {
  const run = el.animate(
    [
      { transform: back, transformOrigin: "0 0" },
      { transform: "none", transformOrigin: "0 0" },
    ],
    { duration: ms, easing: GLIDE_EASE, fill: "both" },
  );
  run.finished.then(
    () => run.cancel(),
    () => {},
  );
  return run;
}

/** What has no way to go comes in where it stands. */
export function come(el: Element, ms: number, delay = 0): Animation {
  return el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ms, delay, easing: "linear", fill: "backwards" });
}

/** The copies a flight is made of, made and decoded before they are needed. */
const held = new WeakMap<HTMLImageElement, HTMLImageElement[]>();

const copiesOf = (img: HTMLImageElement) =>
  [0, 1].map(() => {
    const one = img.cloneNode() as HTMLImageElement;
    one.removeAttribute("class");
    one.removeAttribute("id");
    one.decoding = "sync";
    return one;
  });

/** Make a picture's copies ready while nothing moves, so its flight has it in the first frame. */
export function holdPicture(img: HTMLImageElement | null | undefined): void {
  if (!isHere(img) || held.has(img)) return;
  const copies = copiesOf(img);
  held.set(img, copies);
  for (const one of copies) one.decode().catch(() => {});
}

/** How a flight passes from the corners it leaves to those it comes to, on an even clock of its own. */
const WAS: Keyframe[] = [{ opacity: 1 }, { opacity: 1, offset: 0.3 }, { opacity: 0, offset: 0.7 }, { opacity: 0 }];
const IS: Keyframe[] = [{ opacity: 0 }, { opacity: 1, offset: 0.3 }, { opacity: 1 }];

export type Flight = {
  /** Where the picture is at this moment, for one that turns back on its way. */
  at: () => Place;
  /** Ends it at once, what it hid shown again. */
  end: () => void;
};

/**
 * Fly `img` from one place to another. What stands at either end and is the same picture is given in `hides`: unseen while
 * it flies, and shown in the frame it lands. The flight itself is never read aloud and never tapped.
 */
export function flyPicture(
  img: HTMLImageElement,
  from: Place,
  to: Place,
  o: { ms: number; layer?: number; within?: HTMLElement; hides?: readonly (HTMLElement | null | undefined)[]; done?: () => void },
): Flight {
  const big = from.width >= to.width ? from : to;
  const [was, is] = held.get(img) ?? copiesOf(img);
  held.delete(img);
  const look = `position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:${getComputedStyle(img).objectPosition}`;
  was.style.cssText = `${look};border-radius:${cornersAt(from.corners, big.width / from.width)}`;
  is.style.cssText = `${look};border-radius:${cornersAt(to.corners, big.width / to.width)}`;
  const flight = document.createElement("div");
  flight.setAttribute("aria-hidden", "true");
  flight.setAttribute("inert", "");
  flight.dataset.flight = "";
  flight.append(was, is);
  Object.assign(flight.style, {
    position: "fixed",
    zIndex: String(o.layer ?? 25),
    left: `${big.left}px`,
    top: `${big.top}px`,
    width: `${big.width}px`,
    height: `${big.height}px`,
    margin: "0",
    pointerEvents: "none",
    transformOrigin: "0 0",
    visibility: "visible",
  });
  (o.within ?? document.body).appendChild(flight);
  const hides = (o.hides ?? []).filter((el): el is HTMLElement => Boolean(el));
  for (const el of hides) el.style.visibility = "hidden";

  const turn: KeyframeAnimationOptions = { duration: o.ms, easing: "linear", fill: "both" };
  was.animate(WAS, turn);
  is.animate(IS, turn);
  const run = flight.animate([{ transform: setBack(from, big) }, { transform: setBack(to, big) }], { duration: o.ms, easing: GLIDE_EASE, fill: "both" });
  let over = false;
  const land = () => {
    if (over) return;
    over = true;
    for (const el of hides) el.style.removeProperty("visibility");
    flight.remove();
    o.done?.();
  };
  run.finished.then(land, land);
  return { at: () => ({ ...(boxOf(flight) ?? to), corners: to.corners }), end: land };
}
