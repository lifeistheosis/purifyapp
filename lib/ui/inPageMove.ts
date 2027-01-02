/**
 * A change inside a page moves as a page switch does (1.9; the owner's ruling
 * of 2026-11-13, relayed by Arbiter 2: "in-page changes that move content (a
 * tab, a pager's Next, a question opening, a card dismissed) move as page
 * switches do; a filter or a count may change at once").
 *
 * What a reader sees. A question opens and its answer is let down under it,
 * while what stood below glides down to make room; a card dismissed folds
 * away and the verse under it glides up into its place; a day chosen on the
 * calendar, a tab, a pager's Next cross-fade as a tab does between pages.
 * Nothing is cut and nothing below jumps. It is the same means as a page
 * switch (lib/ui/routeMotion.ts): the browser pictures the screen as it
 * stands, the page changes under that picture, and the two are moved into
 * each other on the house curve, inside a third of a second
 * (app/globals.css, "A change inside a page moves").
 *
 * Which parts travel. The part that changes size (an answer, a card, a
 * section) is named as `grows`: it is pictured on its own and clipped to its
 * box as the box opens or closes, so what it lets down is uncovered, not
 * laid over what is below. Everything that follows it on the screen (its
 * later siblings, and theirs up to the page) is named too, one name each, so
 * each glides to where it now stands instead of fading out at one place and
 * in at another: two lines of words read through each other is the fault the
 * house's page switch is tuned against. The rest of the page cross-fades.
 *
 * Still under reduced motion, as page switches are: the change is made at
 * once (`canMove`), which the ruling allows. While a page switch is still
 * settling, or a step back is held, a change is made at once too: a second
 * transition would cut the first one short.
 *
 * Two ways in:
 *   movePage(update)            the change is made now (flushSync, so the
 *                               browser pictures it whole).
 *   movePageUntil(step, ready)  the change comes later (an address changed,
 *                               a reply fetched): the picture of the screen as
 *                               it stood is held until `ready`, or HOLD_MS at
 *                               the most, and then the two move.
 *
 * lib/ui/__tests__/inPageMove.test.ts holds the rules and the places that
 * use it.
 */

import { flushSync } from "react-dom";

import { canGlide, glide } from "./glide";
import { canMove, isReturning, untilSettled } from "./routeMotion";
import { quiet } from "./viewTransition";

/** On <html> for the length of a change inside a page; app/globals.css times the pictures by it. */
export const IN_PAGE_ATTR = "data-in-page";

/** The names a part that opens or closes wears: pictured alone and clipped to its box. */
export const GROWS = ["in-page-grows-1", "in-page-grows-2"] as const;

/** The name a part that only travels wears, with its number. */
export const GLIDES = "in-page-glides-";

/** At most this many parts travel by name; the rest of the page cross-fades. */
export const GLIDE_MAX = 40;

/** How long a change that comes later may hold the picture, at the most. */
export const HOLD_MS = 320;

type Transition = { finished: Promise<unknown>; ready: Promise<unknown>; skipTransition: () => void };
type MovingDocument = Document & { startViewTransition?: (update: () => unknown) => Transition };

/** What travels: the parts that open or close, and those that glide (by default, what follows the first part that opens). */
export type MoveParts = {
  grows?: (Element | null | undefined)[];
  glides?: Element[];
  /**
   * What each of `glides` has become, in their order, where the change draws it anew in another place (a book on a
   * shelf, and the same book in the list that takes the shelf's place): asked once the change is in the page. It takes
   * the part's name, so the one travels into the other; null where there is none, and the part goes softly where it stood.
   */
  lands?: () => (Element | null | undefined)[];
  /**
   * "still": the rest of the page does not cross-fade; what changed there is shown at once, and the parts named
   * move in the fast duration (app/globals.css, REST_ATTR). For a change whose words are all in one part, with only
   * a mark changing elsewhere: a day chosen on the computer's month, whose ring moves at once while the day's panel
   * cross-fades (his word, 2026-12-17: "can we optimize the switching between days on the calendar?").
   *
   * "through": the change is another page of words in the same place (a part of Plus opening out of its tile). What leaves is
   * gone before what comes is read, as on a page switch, so no two titles stand over each other; between the two the screen
   * is `ground`. "quick": the same where there is no one ground to show (a sheet over a page): the two pass into each other in
   * the fast duration.
   *
   * "carried": as "still", while a thing goes across the page on the base duration, slow enough for the eye to go with it: a
   * thing taken out of its niche up into the arch of the users' Vault, and the one that stood there back to its own (N86).
   * The first two of `glides` are those two, and they are drawn over whatever they pass.
   */
  rest?: "still" | "through" | "quick" | "carried";
  /** With "through": the color the page stands on there, or a dark page in a light look would flash light between the two. */
  ground?: string;
  /**
   * What the first part that grows has become, asked for once the change is made: a tile that opens into another thing in
   * the same page (a part of Plus into its own screen, components/billing/PlusTry.tsx) and back again. It wears the same
   * name, so the browser moves the one box into the other, as a card's picture is carried into the page it opens. Null when
   * it is not there: the tile then folds away with the rest.
   */
  into?: () => Element | null | undefined;
};

/** On the root while a move is pictured whose rest does not simply cross-fade (MoveParts.rest). */
export const REST_ATTR = "data-in-page-rest";

/** The ground a move "through" shows between what leaves and what comes (MoveParts.ground). */
const GROUND = "--in-page-ground";

let moving = false;
let worn: HTMLElement[] = [];
let grounded = false;
/** When the move running now has ended (settled at once when none runs). */
let ending: Promise<void> = Promise.resolve();

/**
 * Wait for the move running now, if any, to end. A change that arrives while
 * one is moving (replies that came back quickly) would otherwise be made at
 * once inside its picture, a cut (the motion walk on 968347b3: Community's
 * "0 replies", 55% of the change in one frame at 180ms).
 */
export function afterMoves(): Promise<void> {
  return moving ? ending : Promise.resolve();
}

/** True while a change inside the page is being moved. */
export function isMovingInPage(): boolean {
  return moving;
}

/** Whether a change inside the page may be pictured now. */
export function canMoveInPage(): boolean {
  return canMove() && !moving && !isReturning() && untilSettled() === 0;
}

/**
 * The parts that follow `from` on the screen: its later siblings, then its
 * parent's, up to the page, each one that is drawn on the screen or within a
 * screen below it. Never an ancestor of `from` (that would picture `from`
 * inside it twice), never what stands fixed (it does not move with the
 * words), never a part already named.
 */
export function partsAfter(from: Element | null | undefined, max = GLIDE_MAX): HTMLElement[] {
  if (!from || typeof window === "undefined") return [];
  const out: HTMLElement[] = [];
  const reach = window.innerHeight * 2;
  for (let at: Element | null = from; at && at !== document.body && at.tagName !== "MAIN"; at = at.parentElement) {
    for (let next = at.nextElementSibling; next && out.length < max; next = next.nextElementSibling) {
      const el = next as HTMLElement;
      const cs = getComputedStyle(el);
      if (cs.display === "none" || cs.display === "contents" || cs.position === "fixed") continue;
      if (cs.viewTransitionName && cs.viewTransitionName !== "none") continue;
      const r = el.getBoundingClientRect();
      if (r.width < 1 || r.height < 1 || r.bottom < 0 || r.top > reach) continue;
      out.push(el);
    }
    if (out.length >= max) break;
  }
  return out;
}

/**
 * The parts on the screen before `from`: its earlier siblings, then its
 * parent's, up to the page, each one drawn on the screen. For a change that
 * moves the page too (what opened, followed in the same move,
 * showOpened.catchUpOpened): what stands above goes up with it, instead of
 * fading out at one place and in at another. Never an ancestor of `from`,
 * never what stands fixed or stuck (it does not move with the words), never a
 * part already named.
 */
export function partsBefore(from: Element | null | undefined, max = GLIDE_MAX): HTMLElement[] {
  if (!from || typeof window === "undefined") return [];
  const out: HTMLElement[] = [];
  for (let at: Element | null = from; at && at !== document.body && at.tagName !== "MAIN"; at = at.parentElement) {
    for (let prev = at.previousElementSibling; prev && out.length < max; prev = prev.previousElementSibling) {
      const el = prev as HTMLElement;
      const cs = getComputedStyle(el);
      if (cs.display === "none" || cs.display === "contents" || cs.position === "fixed" || cs.position === "sticky") continue;
      if (cs.viewTransitionName && cs.viewTransitionName !== "none") continue;
      const r = el.getBoundingClientRect();
      if (r.width < 1 || r.height < 1 || r.bottom < 0 || r.top > window.innerHeight) continue;
      out.push(el);
    }
    if (out.length >= max) break;
  }
  return out;
}

/**
 * The same parts, in pieces no taller than the screen. A part that is taller
 * (a whole article over something at its end) is entered, and its own parts
 * on the screen are taken in its place, so no picture is taken of a page's
 * length for the few lines of it the screen shows. For a change at the end
 * of a long page that moves the page too (a day's Done answered by its card,
 * components/onboarding/DayFrame.tsx). Never what partsBefore never takes.
 */
export function piecesBefore(from: Element | null | undefined, max = GLIDE_MAX): HTMLElement[] {
  if (!from || typeof window === "undefined") return [];
  const out: HTMLElement[] = [];
  const screen = window.innerHeight;
  const take = (el: HTMLElement): void => {
    if (out.length >= max) return;
    const cs = getComputedStyle(el);
    if (cs.display === "none" || cs.position === "fixed" || cs.position === "sticky") return;
    if (cs.viewTransitionName && cs.viewTransitionName !== "none") return;
    const whole = cs.display !== "contents";
    const r = el.getBoundingClientRect();
    if (whole && (r.width < 1 || r.height < 1 || r.bottom < 0 || r.top > screen)) return;
    if (whole && r.height <= screen) {
      out.push(el);
      return;
    }
    // Taller than the screen, or a box that draws nothing of its own: its parts, the nearest first.
    for (let part = el.lastElementChild; part; part = part.previousElementSibling) take(part as HTMLElement);
  };
  for (let at: Element | null = from; at && at !== document.body && at.tagName !== "MAIN"; at = at.parentElement) {
    for (let prev = at.previousElementSibling; prev && out.length < max; prev = prev.previousElementSibling) take(prev as HTMLElement);
    if (out.length >= max) break;
  }
  return out;
}

/** How far down the screen, as a share of it, what stands over the page at its head is looked for. */
export const HEAD_SHARE = 0.25;

/**
 * What stands fixed or stuck over the page at the head of the screen: a
 * page's own bar, a row pinned under it. For a move in which the page goes
 * up the screen (piecesBefore). The browser draws every part with a name
 * over what has none, so the lines gliding up were drawn over the bar they
 * pass under when a finger moves the page (seen frame by frame on a
 * council's page, 2026-11-23: the bar's title under a line of the page for a
 * third of a second). Given a name too, a bar keeps its own picture and its
 * own place in the order things are drawn, and the page passes under it.
 *
 * Found where they stand, under points across the head of the screen, so no
 * page has to say which bars it wears. Never what holds `from`, never a part
 * already named (the tab bar, the website's header: globals.css).
 */
export function stuckOver(from: Element | null | undefined, max = 6): HTMLElement[] {
  if (!from || typeof window === "undefined" || typeof document.elementsFromPoint !== "function") return [];
  const out: HTMLElement[] = [];
  const seen = new Set<Element>();
  const width = window.innerWidth;
  const reach = window.innerHeight * HEAD_SHARE;
  for (let y = 8; y < reach && out.length < max; y += 24) {
    for (const x of [width * 0.12, width * 0.5, width * 0.88]) {
      for (const hit of document.elementsFromPoint(x, y)) {
        for (let el: Element | null = hit; el && el !== document.body && el !== document.documentElement; el = el.parentElement) {
          if (seen.has(el)) break;
          seen.add(el);
          const cs = getComputedStyle(el);
          if (cs.position !== "fixed" && cs.position !== "sticky") continue;
          if (cs.viewTransitionName && cs.viewTransitionName !== "none") continue;
          if (el.contains(from) || out.length >= max) continue;
          out.push(el as HTMLElement);
        }
      }
    }
  }
  return out;
}

function wear(parts: MoveParts): void {
  const grows = (parts.grows ?? []).filter((e): e is HTMLElement => !!e).slice(0, GROWS.length);
  const glides = parts.glides ?? partsAfter(grows[0]);
  grows.forEach((el, i) => {
    el.style.viewTransitionName = GROWS[i];
    worn.push(el);
  });
  let n = 0;
  for (const el of glides) {
    if (n >= GLIDE_MAX) break;
    if (worn.includes(el as HTMLElement)) continue;
    (el as HTMLElement).style.viewTransitionName = `${GLIDES}${++n}`;
    worn.push(el as HTMLElement);
  }
}

/** The change is in the page: what the parts that went have become takes their names. */
function land(parts: MoveParts): void {
  const from = parts.glides ?? [];
  parts.lands?.().forEach((el, i) => {
    const part = from[i] as HTMLElement | undefined;
    const name = part?.style.viewTransitionName;
    // One that stands on keeps its own name: two of one name, and the browser drops the whole movement.
    if (!el || !name || part.isConnected) return;
    (el as HTMLElement).style.viewTransitionName = name;
    worn.push(el as HTMLElement);
  });
}

/**
 * The page's own bars: pictured apart from the page in every transition, so they stand still while
 * it changes (the tab bar by its own name, components/nav/MobileTabBar.tsx; the players at the foot,
 * app/globals.css, foot-player).
 */
export const PAGE_BARS = "[data-tab-bar], .mini-player, .reader-dock";

/** A layer that stands over the whole page while it is up: the full player, a sheet, a dialog. */
export const OVER_THE_PAGE = '[aria-modal="true"]';

/** A menu of the website's top bar that is open, the bell's panel among them, which is no such layer: its button says so. */
export const OPEN_MENU = 'header [aria-expanded="true"]';

let quieted: { el: HTMLElement; was: string }[] = [];

/**
 * While a layer stands over the page, the bars stay under it in the picture (build 106 note 1, his
 * word of 2026-12-05 on Now Playing's words: "switching the transliterations flashes the bottom
 * ui"). A part pictured apart is drawn over the whole picture of the page, and the full player is
 * in that picture: so for the third of a second a change of the player's words took, the tab bar
 * and the mini player behind it stood over the player's own controls. Under a layer they are
 * covered and nothing of theirs moves, so for the length of the move they are pictured with the
 * page, under the layer, as they are seen.
 */
function quietBarsUnderLayer(): void {
  if (typeof document.querySelector !== "function" || !document.querySelector(OVER_THE_PAGE)) return;
  for (const el of document.querySelectorAll<HTMLElement>(PAGE_BARS)) {
    quieted.push({ el, was: el.style.getPropertyValue("view-transition-name") });
    el.style.setProperty("view-transition-name", "none");
  }
}

function restoreBars(): void {
  for (const { el, was } of quieted) {
    if (was) el.style.setProperty("view-transition-name", was);
    else el.style.removeProperty("view-transition-name");
  }
  quieted = [];
}

function undress(): void {
  for (const el of worn) el.style.viewTransitionName = "";
  worn = [];
  restoreBars();
  document.documentElement.removeAttribute(IN_PAGE_ATTR);
  document.documentElement.removeAttribute(REST_ATTR);
  if (grounded) document.documentElement.style.removeProperty(GROUND);
  grounded = false;
  moving = false;
}

function picture(update: () => unknown, parts: MoveParts, fallback: () => void): void {
  moving = true;
  document.documentElement.setAttribute(IN_PAGE_ATTR, "");
  if (parts.rest) document.documentElement.setAttribute(REST_ATTR, parts.rest);
  if (parts.ground) {
    document.documentElement.style.setProperty(GROUND, parts.ground);
    grounded = true;
  }
  wear(parts);
  quietBarsUnderLayer();
  let transition: Transition;
  try {
    transition = (document as MovingDocument).startViewTransition!(
      parts.lands
        ? async () => {
            await update();
            land(parts);
          }
        : update,
    );
  } catch {
    undress();
    fallback();
    return;
  }
  quiet(transition);
  ending = transition.finished.then(undress, undress);
}

/** The part's name handed on to what it has become (MoveParts.into): taken off the old one, which may still be in the page. */
function handOn(parts: MoveParts): void {
  const to = parts.into?.() as HTMLElement | null | undefined;
  if (!to) return;
  for (const el of worn) if (el !== to && el.style.viewTransitionName === GROWS[0]) el.style.viewTransitionName = "";
  to.style.viewTransitionName = GROWS[0];
  if (!worn.includes(to)) worn.push(to);
}

/** Make a change inside the page now, moved as a page switch is where motion is on. */
export function movePage(update: () => void, parts: MoveParts = {}): void {
  if (!canMoveInPage()) {
    update();
    return;
  }
  let done = false;
  const once = () => {
    if (done) return;
    done = true;
    update();
  };
  picture(
    () => {
      flushSync(once);
      handOn(parts);
    },
    parts,
    once,
  );
}

/**
 * Take a step whose change comes later (an address changed, a fetch), moved
 * as a page switch is: the screen as it stood is held until `ready`, or
 * HOLD_MS at the most, then the two move into each other. The step is taken
 * exactly once, inside the transition where there can be one.
 */
export function movePageUntil(step: () => void, ready: Promise<unknown>, parts: MoveParts = {}): void {
  let taken = false;
  const take = () => {
    if (taken) return;
    taken = true;
    step();
  };
  if (!canMoveInPage()) {
    take();
    return;
  }
  picture(
    () => {
      take();
      return Promise.race([ready.catch(() => {}), new Promise((resolve) => setTimeout(resolve, HOLD_MS))]);
    },
    parts,
    take,
  );
}

/**
 * A promise for a change that comes later, kept by its key until the screen
 * that draws it says it has come (`arrive`, from a layout effect, where the
 * new state is in the page and not yet painted).
 */
const waiting = new Map<string, () => void>();

export function awaitArrival(key: string): Promise<void> {
  waiting.get(key)?.();
  return new Promise<void>((resolve) => {
    waiting.set(key, resolve);
    setTimeout(() => {
      if (waiting.get(key) === resolve) waiting.delete(key);
      resolve();
    }, HOLD_MS);
  });
}

export function arrive(key: string): void {
  const resolve = waiting.get(key);
  if (!resolve) return;
  waiting.delete(key);
  resolve();
}

/** A part marked so keeps its own way of opening: its questions open at once, as before. */
export const STILL_ATTR = "data-in-page-still";

/**
 * A question marked so opens and closes by glide (lib/ui/glide.ts), with no
 * picture of the screen: what it lets down is uncovered by its clip, what
 * follows it glides by its transform, and shut, a copy of what it showed folds
 * up into its title. For a chapter's Before you read and About this book
 * (components/bible/ChapterScreen.tsx): pictured, the two folds, one in the
 * other, cross-faded and took 0.6s before the page could follow, with the top
 * bar drawn out of its place (his word, 2026-11-29); folded open by their own
 * height on the house curve, they pushed the chapter down 64px in one frame
 * (Gate 20's motion walk, 2026-12-05: 63, 52, 39 and 27px in the first four
 * frames, 1 Chronicles 1 at a phone's speed). A glide moves the chapter once,
 * under its transform, so the page has its height at once and follows it
 * (lib/ui/showOpened.ts), the bar is never pictured, and nothing jumps. At
 * once with motion reduced, as every change is.
 */
export const FOLD_GLIDE_ATTR = "data-fold-glide";

/** Open or shut a question that glides: itself and each gliding question it stands in are let down or fold up together. */
export function foldGlide(d: HTMLDetailsElement): void {
  const folds: HTMLElement[] = [];
  for (let at: HTMLElement | null = d; at; at = at.parentElement?.closest<HTMLElement>(`[${FOLD_GLIDE_ATTR}]`) ?? null) folds.push(at);
  glide(
    () => {
      d.open = !d.open;
    },
    { moves: partsAfter(d), opens: () => folds },
  );
}

/**
 * Every question that opens in place (a <details> and its <summary>: the
 * FAQ's questions, What's new's months) opens and closes as a change inside
 * the page, wherever it is: one listener for the document, so a question
 * added later needs nothing of its own. One marked FOLD_GLIDE_ATTR (a
 * chapter's "Before you read") glides instead. A click a page has handled
 * already, a modified click, a click on a link or a button inside the
 * summary, and a part marked STILL_ATTR are left alone.
 * Returns the way to stop.
 */
export function moveQuestions(doc: Document = document): () => void {
  const onClick = (e: Event) => {
    const m = e as MouseEvent;
    if (m.defaultPrevented || m.button > 0 || m.metaKey || m.ctrlKey || m.shiftKey || m.altKey) return;
    const target = m.target as Element | null;
    const summary = target?.closest?.("summary");
    if (!summary) return;
    const inner = target!.closest("a, button, input, select, textarea, label");
    if (inner && inner !== summary && summary.contains(inner)) return;
    const details = summary.parentElement;
    if (!details || details.tagName !== "DETAILS" || details.querySelector(":scope > summary") !== summary) return;
    if (details.hasAttribute(FOLD_GLIDE_ATTR)) {
      // At once, as the browser opens it, with motion reduced or while a change is pictured.
      if (!canGlide() || moving) return;
      m.preventDefault();
      foldGlide(details as HTMLDetailsElement);
      return;
    }
    if (details.closest(`[${STILL_ATTR}]`)) return;
    if (!canMoveInPage()) return;
    m.preventDefault();
    const d = details as HTMLDetailsElement;
    movePage(() => {
      d.open = !d.open;
    }, { grows: [d] });
  };
  doc.addEventListener("click", onClick);
  return () => doc.removeEventListener("click", onClick);
}

/** For tests only. */
export function resetInPageMoveForTests(): void {
  worn = [];
  moving = false;
  waiting.clear();
}
