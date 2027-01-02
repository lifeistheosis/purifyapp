/**
 * Discover's wall on a phone: where each door stands, and how its drawing is cut for that place
 * (components/discover/DoorWall.tsx). No React and no DOM, so it is tested in plain node.
 */

import type { PlaceKey } from "@/lib/art/art";

import { PREPAINT_ID } from "./doorOrder";

/**
 * Size is priority (N30, his words: "find a parish should technically be smaller since it's less of a priority
 * then the other buttons"). It follows the reader's own order: their first door is the great picture at the top of
 * the screen, the next stand as windows, and the last one is the smallest, beside a wide one.
 */
export type Place = "great" | "arch" | "wide" | "small";

/** Windows stand three across in whole rows, and what is left closes the wall in pairs of a wide door and a small one. */
export function placeOf(i: number, doors: number): Place {
  if (i <= 0) return "great";
  const pairs = [3, 2, 1][(doors - 1) % 3] ?? 1;
  const left = doors - i;
  if (left > pairs * 2) return "arch";
  return left % 2 === 0 ? "wide" : "small";
}

/**
 * The places of a kept order before React has run, for a page loaded whole. It runs right after the wall, which
 * `orderPrepaint` (./doorOrder.ts) has laid in that order, and reads the order off that script's own style element. The
 * wall then draws the same places itself. ES5 and no imports, as that one.
 */
export const PLACES_PREPAINT = [
  "(function(){try{",
  `var s=document.getElementById(${JSON.stringify(PREPAINT_ID)}),o=s&&s.order;if(!o||!o.length)return;`,
  "var n=o.length,p=[3,2,1][(n-1)%3],l=document.querySelectorAll('[data-door-tiles]>[data-door]'),i,at;",
  "for(i=0;i<l.length;i++){at=o.indexOf(l[i].getAttribute('data-door'));if(at<0)continue;",
  "l[i].setAttribute('data-place',at===0?'great':n-at>p*2?'arch':(n-at)%2?'small':'wide');}",
  "}catch(e){}})();",
].join("");

/** A window's height to its width; door-wall.css draws it so. */
export const ARCH = 1.33;

/** Where a window holds its subject, from its top: over the name, in the widest light. */
const HELD = 0.42;

/** The foot of a window where nothing of the drawing is left, so a drawing may end there. */
const MELTED = 0.06;

/**
 * What a drawing is of: the middle of its subject, across and down, and how near a window comes to it. A window is a
 * third as wide as the drawings were made for, so it holds one thing of each: the lamp, the book, one window of the
 * four. `great` and `low` are where the drawing is held in the great picture and in the last two doors.
 */
type Cut = { x: number; y: number; near: number; great: string; low: string };

export const CUTS: Readonly<Record<string, Cut> & Partial<Record<PlaceKey, Cut>>> = {
  saints: { x: 0.74, y: 0.47, near: 1.5, great: "88% 50%", low: "80% 50%" },
  reading: { x: 0.63, y: 0.58, near: 1.45, great: "60% 50%", low: "60% 62%" },
  history: { x: 0.475, y: 0.34, near: 1, great: "50% 16%", low: "50% 22%" },
  councils: { x: 0.5, y: 0.57, near: 1.3, great: "50% 52%", low: "50% 62%" },
  theology: { x: 0.505, y: 0.3, near: 1, great: "50% 20%", low: "50% 6%" },
  chants: { x: 0.5, y: 0.44, near: 1.45, great: "50% 46%", low: "50% 42%" },
  calendar: { x: 0.385, y: 0.42, near: 1.48, great: "50% 40%", low: "50% 42%" },
  walkthroughs: { x: 0.445, y: 0.46, near: 1.12, great: "50% 40%", low: "50% 42%" },
  shop: { x: 0.515, y: 0.46, near: 1.08, great: "50% 52%", low: "50% 46%" },
  chat: { x: 0.6, y: 0.56, near: 1.3, great: "50% 50%", low: "62% 60%" },
  start: { x: 0.5, y: 0.44, near: 1.16, great: "50% 52%", low: "50% 48%" },
  parish: { x: 0.545, y: 0.42, near: 1, great: "50% 20%", low: "54% 24%" },
};

const WHOLE: Cut = { x: 0.5, y: 0.5, near: 1, great: "50% 50%", low: "50% 50%" };

const within = (v: number, least: number, most: number) => Math.min(Math.max(v, least), most);
const round = (v: number) => Math.round(v * 1000) / 1000;

/** The cuts of a drawing, as the custom properties door-wall.css reads for the place the door stands in. */
export function cutStyle(art: { webp: string; width: number; height: number }): Record<`--${string}`, string | number> {
  const cut = CUTS[/^\/art\/([a-z]+)/.exec(art.webp)?.[1] ?? ""] ?? WHOLE;
  // The share of the drawing's width that a window shows when it shows the whole of its height.
  const seen = art.height / (ARCH * art.width);
  return {
    "--great": cut.great,
    "--low": cut.low,
    "--arch": `${round((within((cut.x - seen / 2) / (1 - seen), 0, 1)) * 100)}% 50%`,
    "--near": cut.near,
    "--up": round(within(cut.y * cut.near - HELD, 0, cut.near - 1 + MELTED)),
  };
}
