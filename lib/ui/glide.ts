/**
 * A small change inside a page, glided by transform alone (2.0; his note of
 * 2026-11-29 on a chapter walk's "Put it in order": "this is a little bit
 * laggy when the things move").
 *
 * movePage (lib/ui/inPageMove.ts) pictures the whole screen for each change,
 * as a page switch does, and blends the two pictures. For a list that changes
 * by one row, that picture is nearly all the cost: on the live site at 1680
 * by 960, each tap of Job's order held 8 to 11 frames over 25ms, the worst 50
 * to 100ms, and with the move off none (scratch measure, 2026-11-29). Here
 * the same look is made with no picture: each part that changes place is set
 * back where it stood and glides to its new place by its transform, which the
 * compositor moves on its own; a part that opens is let down by its clip; and
 * a part that leaves folds away as a copy where it stood. All on the house
 * curve in the base duration, so it reads as movePage does, and a tap during
 * the glide is a tap (a picture over the page takes it).
 *
 * A part that closes to a smaller size and stays (a fold shut back to its
 * title, components/bible/ChapterScreen.tsx) folds up to it the same way: a
 * copy of what it showed, where it stood, cut at the height it keeps, its
 * foot rising to meet that height as what follows glides up under it. Only
 * the outermost of parts that close inside one another folds; the rest are
 * in its copy. A clip keeps the rounding of the part it clips.
 *
 * Nothing that glides is a layout shift to the browser: each part changes
 * place once, in the frame of the change, set back by its transform in that
 * same frame, and a transform is no shift (measured in Chromium, 2026-12-05:
 * no layout-shift entry for the change or the glide). So a change that would
 * push a chapter down 234px is read by the gate's jump rule as no jump at all
 * (scripts/gate/frames.mjs), and by a reader as the chapter making room.
 *
 * Still under reduced motion: the change is made at once, as movePage makes it.
 */

import { flushSync } from "react-dom";

/** --duration-base and --ease-house (app/globals.css). */
export const GLIDE_MS = 320;
export const GLIDE_EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

export type GlideParts = {
  /** What may change place, read before the change: each glides from where it stood. */
  moves: readonly (Element | null | undefined)[];
  /** What may open or empty in place, read before and after: let down as it grows, folded away as a copy as it empties. */
  opens?: () => readonly (Element | null | undefined)[];
  /** What the change takes away (the moment tapped): folded away from its head, as a copy where it stood. */
  leaves?: Element | null;
};

/** Whether a change may glide: motion is on and the browser animates elements. */
export function canGlide(): boolean {
  if (typeof document === "undefined" || typeof Element === "undefined") return false;
  if (typeof Element.prototype.animate !== "function") return false;
  return document.documentElement.dataset.motion !== "reduce";
}

const timing = { duration: GLIDE_MS, easing: GLIDE_EASE } as const;

/** The name a part's own clip wears, so a change that comes during it can end it. */
const CLIP_ID = "glide-clip";

/** A part's rounding at its foot, in pixels (0 when square or not in pixels). */
function footRadius(el: Element): number {
  if (typeof getComputedStyle !== "function") return 0;
  const r = getComputedStyle(el).borderBottomLeftRadius ?? "";
  return r.endsWith("px") ? Math.max(0, parseFloat(r) || 0) : 0;
}

/** A copy of a part, laid where it stands, for the length of its folding away. Never read aloud, never tapped. */
function copyOf(el: Element): HTMLElement {
  const r = el.getBoundingClientRect();
  const copy = el.cloneNode(true) as HTMLElement;
  copy.removeAttribute("id");
  for (const named of copy.querySelectorAll("[id]")) named.removeAttribute("id");
  copy.setAttribute("aria-hidden", "true");
  copy.setAttribute("inert", "");
  Object.assign(copy.style, {
    position: "absolute",
    top: `${r.top + window.scrollY}px`,
    left: `${r.left + window.scrollX}px`,
    width: `${r.width}px`,
    height: `${r.height}px`,
    margin: "0",
    boxSizing: "border-box",
    pointerEvents: "none",
  });
  return copy;
}

function foldAway(copy: HTMLElement, from: "head" | "foot"): void {
  document.body.appendChild(copy);
  const gone = from === "head" ? "inset(100% 0 0 0)" : "inset(0 0 100% 0)";
  const fold = copy.animate([{ clipPath: "inset(0 0 0 0)", opacity: 1 }, { clipPath: gone, opacity: 0 }], timing);
  const remove = () => copy.remove();
  fold.finished.then(remove, remove);
}

/**
 * A copy of a part that closed to `keep` pixels and stays: cut at that height,
 * so only what goes is shown over the part, its foot rising to meet it. Its
 * foot keeps the part's rounding; its head, where the part still stands, is
 * square.
 */
function foldUp(copy: HTMLElement, keep: number, gone: number, radius: number): void {
  document.body.appendChild(copy);
  const round = radius ? ` round 0 0 ${radius}px ${radius}px` : "";
  const fold = copy.animate([{ clipPath: `inset(${keep}px 0 0 0${round})` }, { clipPath: `inset(${keep}px 0 ${gone}px 0${round})` }], timing);
  const remove = () => copy.remove();
  fold.finished.then(remove, remove);
}

/** Make a change inside the page now, the parts named gliding into it where motion is on. */
export function glide(update: () => void, parts: GlideParts): void {
  if (!canGlide()) {
    update();
    return;
  }
  const tops = new Map<Element, number>();
  for (const el of parts.moves) if (el) tops.set(el, el.getBoundingClientRect().top);
  const heights = new Map<Element, number>();
  const emptying = new Map<Element, HTMLElement>();
  for (const el of parts.opens?.() ?? []) {
    if (!el) continue;
    // A clip still letting it down ends where it is going: a part shut while it opens is copied whole, and a
    // clip sized for its open height never cuts the title it keeps.
    for (const running of el.getAnimations()) if (running.id === CLIP_ID) running.cancel();
    const h = el.getBoundingClientRect().height;
    heights.set(el, h);
    if (h > 0.5) emptying.set(el, copyOf(el));
  }
  const leaving = parts.leaves ? copyOf(parts.leaves) : null;

  flushSync(update);

  for (const [el, top] of tops) {
    if (!el.isConnected) continue;
    // A glide still running is taken from where it stands now, never from where it was going.
    for (const running of el.getAnimations()) running.cancel();
    const dy = top - el.getBoundingClientRect().top;
    if (Math.abs(dy) < 0.5) continue;
    el.animate([{ transform: `translateY(${dy}px)` }, { transform: "translateY(0)" }], timing);
  }
  const closing = new Map<Element, { copy: HTMLElement; keep: number; gone: number }>();
  for (const el of parts.opens?.() ?? []) {
    if (!el) continue;
    const was = heights.get(el) ?? 0;
    const h = el.getBoundingClientRect().height;
    if (h > was + 0.5) {
      const radius = footRadius(el);
      const round = radius ? ` round ${radius}px` : "";
      const open = el.animate([{ clipPath: `inset(0 0 ${h - was}px 0${round})` }, { clipPath: `inset(0 0 0 0${round})` }], timing);
      open.id = CLIP_ID;
      emptying.delete(el);
    } else if (h > 0.5) {
      const copy = emptying.get(el);
      emptying.delete(el);
      if (copy && was > h + 0.5) closing.set(el, { copy, keep: h, gone: was - h });
    }
  }
  for (const copy of emptying.values()) foldAway(copy, "foot");
  for (const [el, c] of closing) {
    if ([...closing.keys()].some((other) => other !== el && other.contains(el))) continue;
    foldUp(c.copy, c.keep, c.gone, footRadius(el));
  }
  if (leaving) foldAway(leaving, "head");
}
