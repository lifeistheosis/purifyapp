/**
 * A chant's page folds to the singing (2.2, N49; components/chants/ChantPage.tsx): at Play its icon goes to the corner, the
 * name and who sings it come to stand beside it, the row and the words rise into the room they leave, and the button opens
 * into the player. One movement, each part from where it stood to where it now stands.
 *
 * It is made by transform and opacity alone (lib/ui/fly.ts says how a picture flies, and why). Pictured by the browser
 * instead (lib/ui/inPageMove.ts), the icon and the name stood still while the words had already gone up: filmed so.
 *
 *   - The icon flies over the page, so the name comes out from behind it and is never written across a face.
 *   - The name is the same letters at another size. A name of more than one line is broken and set another way beside the
 *     icon: it goes where it stood, and comes where it stands.
 *   - The button's two ends run in to its middle, which is the round Play, and the player's ground opens round it.
 *   - What the page no longer says goes at once, rising with the words, so nothing crosses it.
 *   - A page read down to its middle has its head out of sight, and the singing begins at the first words: what has too far
 *     to come, or was not on the screen, comes in where it stands.
 *
 * With motion reduced the change is made at once (canGlide).
 */

import { flushSync } from "react-dom";

import { boxOf, bring as bringIn, come as comeIn, flyPicture, holdPicture, pictureIn, placeOf, saidOf, setBack, setWordsBack, type Box } from "@/lib/ui/fly";
import { GLIDE_EASE, canGlide } from "@/lib/ui/glide";
import { phoneLetters } from "@/lib/ui/phoneLetters";

/** As long as the full player takes to rise (components/player/NowPlayingSheet.tsx, SLIDE_MS): the longest way on the page. */
export const FOLD_MS = 380;
/** What goes, and how long what comes takes to come. */
const GOES_MS = 120;
const COMES_MS = 220;

/** Whether a part has a way to go that the eye can follow: it was on the screen, and less than a screen away. */
export function canCome(from: Box | null, to: Box | null, screen: number): from is Box {
  if (!from || !to) return false;
  return from.top + from.height > 0 && from.top < screen && Math.abs(from.top - to.top) < screen;
}

const way: KeyframeAnimationOptions = { duration: FOLD_MS, easing: GLIDE_EASE, fill: "both" };

const bring = (el: Element, back: string) => bringIn(el, back, FOLD_MS);
const come = (el: Element, delay = 0) => comeIn(el, COMES_MS, delay);

/** A thing laid over the page where another stood, for the length of its going. Never read aloud, never tapped. */
function lay(el: HTMLElement, at: Box): HTMLElement {
  el.removeAttribute("id");
  el.setAttribute("aria-hidden", "true");
  el.setAttribute("inert", "");
  Object.assign(el.style, {
    position: "fixed",
    zIndex: "25",
    left: `${at.left}px`,
    top: `${at.top}px`,
    width: `${at.width}px`,
    height: `${at.height}px`,
    margin: "0",
    pointerEvents: "none",
  });
  document.body.appendChild(el);
  return el;
}

/** Takes `el` away when its movement is over, however that ends. */
function thenGone(el: Element, run: Animation): void {
  const gone = () => el.remove();
  run.finished.then(gone, gone);
}

/** A copy of something that goes, with the look it had: once the page has folded, it has none. */
function copyOf(el: HTMLElement): { copy: HTMLElement; at: Box } | null {
  const at = boxOf(el);
  if (!at) return null;
  const copy = el.cloneNode(true) as HTMLElement;
  const { color, fontFamily, fontSize, fontWeight, letterSpacing, lineHeight, textAlign } = getComputedStyle(el);
  // Both are worked out with the phone's larger letters in them, and the phone makes what is written here larger once more.
  const phone = phoneLetters(el);
  const once = (px: string) => (phone > 1 && px.endsWith("px") ? `${parseFloat(px) / phone}px` : px);
  Object.assign(copy.style, { color, fontFamily, fontSize: once(fontSize), fontWeight, letterSpacing, lineHeight: once(lineHeight), textAlign });
  return { copy, at };
}

/** It goes at once, `up` the page with what rises under it. */
function goAway({ copy, at }: { copy: HTMLElement; at: Box }, up: number): void {
  lay(copy, at);
  copy.animate([{ transform: "none" }, { transform: `translateY(${up}px)` }], way);
  thenGone(copy, copy.animate([{ opacity: 1 }, { opacity: 0 }], { duration: GOES_MS, easing: "linear", fill: "both" }));
}

/** Make the icon's flight ready while the page is read, so it has its picture in its first frame. */
export function holdIcon(page: HTMLElement | null): void {
  if (canGlide()) holdPicture(pictureIn(page?.querySelector(".chant-picture")));
}

/**
 * The button opens into the player: its two ends run in to its middle, which is the round Play, and the player's ground
 * opens round it. Its ends are parts of their own, so they stay round as it grows short; made short as one, it would have
 * come to the round Play as a square.
 */
function openInto(dock: HTMLElement, from: Box, look: { colour: string; corner: string }): void {
  const ground = dock.querySelector<HTMLElement>(".dock-ground");
  const play = dock.querySelector<HTMLElement>("[data-transport] .bg-accent");
  const round = boxOf(play);
  const full = boxOf(ground);
  if (!ground || !play || !round || !full) return;
  bring(ground, setBack(from, full));
  const high = from.height;
  const run = (from.width - high) / 2;
  const lift = from.top + high / 2 - (round.top + round.height / 2);
  bring(play, `translateY(${lift}px)`);

  const colour = document.createElement("span");
  colour.className = "dock-colour";
  colour.setAttribute("aria-hidden", "true");
  Object.assign(colour.style, { left: `${from.left - full.left}px`, top: `${from.top - full.top}px`, width: `${from.width}px`, height: `${high}px` });
  const piece = (left: number, width: number) => {
    const one = document.createElement("span");
    one.style.cssText = `position:absolute;top:0;left:${left}px;width:${width}px;height:${high}px;background:${look.colour}`;
    colour.append(one);
    return one;
  };
  const middle = piece(high / 2, from.width - high);
  const ends = [piece(0, high), piece(from.width - high, high)];
  ground.after(colour);
  middle.animate([{ transform: "none" }, { transform: "scaleX(0)" }], way);
  // The two ends have all but met, and it stands behind them: gone then, since a layer this thin is drawn longer than it is
  // (photographed: a stroke under the round Play for its last two or three frames).
  const met = Math.max(0, 1 - high / 4 / (from.width - high));
  middle.animate([{ opacity: 1 }, { opacity: 1, offset: met }, { opacity: 0, offset: met }, { opacity: 0 }], way);
  ends.forEach((end, i) => {
    end.animate([{ borderRadius: look.corner }, { borderRadius: `${high / 2}px` }], { duration: GOES_MS, easing: "linear", fill: "both" });
    end.animate([{ transform: "none" }, { transform: `translateX(${i ? -run : run}px)` }], way);
  });
  const middleX = round.left + round.width / 2 - (from.left + from.width / 2);
  thenGone(colour, colour.animate([{ transform: "none" }, { transform: `translate(${middleX}px, ${-lift}px) scale(${round.height / high})` }], way));
  for (const mark of dock.querySelectorAll(".dock-line, .dock-open, .dock-end, .dock-mid > :not(.bg-accent), .dock-mid > .bg-accent > [data-mark]")) {
    come(mark, GOES_MS / 2);
  }
}

/** What the page no longer says. */
const GOES = ".chant-new, .chant-original, .chant-facts";
/** What rises with the words, whichever part of the page is open. */
const RISES = ".chant-row, .words-view, [data-sung-look] > ol, [data-sung-look] > ol + div, .chant-about";

/** Begin the singing on `page`, folded to it from the page at rest. */
export function foldToSinging(page: HTMLElement | null, begin: () => void): void {
  // Begun, the page is the screen: it stands at its head, wherever the page at rest was read to.
  const atItsHead = () => window.scrollTo({ top: 0, behavior: "instant" });
  if (!page || !canGlide()) {
    begin();
    if (typeof window !== "undefined") atItsHead();
    return;
  }
  const one = (what: string) => page.querySelector<HTMLElement>(what);
  const all = (what: string) => [...page.querySelectorAll<HTMLElement>(what)];

  const picture = one(".chant-picture");
  const said = [one("[data-chant-name]"), one(".chant-by")];
  const button = one(".chant-begin");
  const row = one(".chant-row");
  const was = {
    picture: placeOf(picture),
    said: said.map(saidOf),
    button: boxOf(button),
    look: button ? { colour: getComputedStyle(button).backgroundColor, corner: getComputedStyle(button).borderTopLeftRadius } : null,
    row: boxOf(row),
  };
  const rises = all(RISES).map((el) => [el, boxOf(el)] as const);
  const goes = all(GOES).map(copyOf);
  const words = said.map((el) => el && copyOf(el));
  const label = button && copyOf(button);

  flushSync(begin);
  atItsHead();

  const screen = window.innerHeight;
  const is = placeOf(picture);
  /** How far up the page a part has gone. */
  const risen = (from: Box | null, to: Box | null) => (from && to ? Math.max(to.top - from.top, -screen) : 0);

  // On a tablet and a computer the head stays as it is: only what changed its place moves.
  if (picture && was.picture && is && is.width < was.picture.width - 1) {
    const img = pictureIn(picture);
    if (img && canCome(was.picture, is, screen)) flyPicture(img, was.picture, is, { ms: FOLD_MS, hides: [picture] });
    else come(picture);
    let up = risen(was.row, boxOf(row));
    said.forEach((el, i) => {
      const from = was.said[i];
      const to = saidOf(el);
      if (!el || !to) return;
      if (from && from.lines === 1 && to.lines === 1 && canCome(from.box, to.box, screen)) {
        // What stood under it goes up with it, so the two do not cross.
        up = risen(from.box, to.box);
        return bring(el, setWordsBack(from, to));
      }
      const old = words[i];
      if (old) goAway(old, up);
      come(el);
    });
    for (const old of goes) if (old) goAway(old, up);
  }
  for (const [el, from] of rises) {
    const to = boxOf(el);
    if (!to || (from && Math.abs(from.top - to.top) < 0.5)) continue;
    if (canCome(from, to, screen)) bring(el, `translateY(${from.top - to.top}px)`);
    else come(el);
  }
  const dock = one(".chant-dock");
  if (dock && was.button && was.look) openInto(dock, was.button, was.look);
  if (label && !one(".chant-begin")) {
    label.copy.style.background = "none";
    goAway(label, 0);
  }
}
