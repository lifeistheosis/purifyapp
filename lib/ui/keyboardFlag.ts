/**
 * Whether one of the app's own fields has the on-screen keyboard, said on the
 * page as html[data-keyboard="up"] (build 95, with note 14; found by the
 * Fable chat on the journal's list, 2026-11-13).
 *
 * Nothing fixed at the foot of the screen stands over that keyboard: the tab
 * bar, the player, the toasts, the reader's pills and the bars marked
 * data-foot-bar step away while the flag is up (app/globals.css, "The
 * reader's own keyboard"). On Android the app's web view is made as tall as
 * what the keyboard leaves (the safe-area plugin pads the window for a
 * keyboard one of the page's fields asked for), so a bar fixed at the foot
 * rode up on the keyboard and covered the field being typed in. On an iPhone
 * the keyboard is laid over the page, and the bars sat under it or showed
 * through as the page moved under the finger. Either way the keyboard shows
 * in the visual viewport, measured against the tallest it has been
 * (lib/ui/viewport.ts, keyboardCovers).
 *
 * Up when a field that takes typing has the focus and a keyboard covers the
 * foot; down only once the keyboard has gone, so a field let go of while the
 * keyboard is still leaving does not bring the bars back over it for the
 * moment it takes to go. A hardware keyboard covers nothing, so the bars stay.
 */

import { keyboardCovers } from "./viewport";

export const KEYBOARD_FLAG = "data-keyboard";

/** A field that takes typing: what the on-screen keyboard comes up for. */
export function takesTyping(el: Element | null): boolean {
  if (!el) return false;
  if ((el as HTMLElement).isContentEditable) return true;
  const tag = el.tagName;
  if (tag === "TEXTAREA") return !(el as HTMLTextAreaElement).readOnly;
  if (tag !== "INPUT") return false;
  const input = el as HTMLInputElement;
  if (input.readOnly || input.disabled) return false;
  return /^(text|search|email|url|tel|password|number)$/.test(input.type || "text");
}

/** The parts of a window this reads: kept small, so a test can stand one in. */
export type KeyboardWindow = {
  innerHeight: number;
  visualViewport: Pick<VisualViewport, "width" | "height" | "offsetTop" | "scale" | "addEventListener" | "removeEventListener"> | null;
  document: {
    activeElement: Element | null;
    documentElement: Pick<HTMLElement, "setAttribute" | "removeAttribute">;
    addEventListener: (type: string, fn: () => void, capture?: boolean) => void;
    removeEventListener: (type: string, fn: () => void, capture?: boolean) => void;
  };
  addEventListener: (type: string, fn: () => void) => void;
  removeEventListener: (type: string, fn: () => void) => void;
};

/**
 * The page laid to the screen's top again once an iPhone's keyboard has gone (2.1, N1: "i want the top bar to stay at the
 * top at all times", with a gap over the bar on the page where a reader writes their name).
 *
 * The iPhone moves the page up to show the field and, now and then, does not move it all the way back: what is held at
 * the top of the screen is left standing lower, until the page is next scrolled
 * (https://developer.apple.com/forums/thread/797097, https://developer.apple.com/forums/thread/800125). So the page is
 * scrolled, by one pixel and back, which no eye sees and no bar answers; and where it was left past its own end, to its end.
 * A page that fits the screen (writing in the Journal, the sign-in) has nowhere to go, so it is made a pixel longer for
 * the one frame.
 */
export type SettledWindow = {
  scrollX: number;
  scrollY: number;
  innerHeight: number;
  document: { documentElement: Pick<HTMLElement, "scrollHeight"> & { style: Pick<CSSStyleDeclaration, "setProperty" | "removeProperty"> } };
  scrollTo: (options: ScrollToOptions) => void;
  requestAnimationFrame: (fn: () => void) => number;
};

export function settlePage(win: SettledWindow = window as unknown as SettledWindow): void {
  const root = win.document.documentElement;
  const end = Math.max(0, root.scrollHeight - win.innerHeight);
  const fits = end < 1;
  if (fits) root.style.setProperty("min-height", `${win.innerHeight + 1}px`);
  const left = win.scrollX;
  const top = Math.min(end, Math.max(0, win.scrollY));
  const go = (to: number) => win.scrollTo({ left, top: to, behavior: "instant" });
  go(top >= 1 ? top - 1 : top + 1);
  win.requestAnimationFrame(() => {
    go(top);
    if (fits) root.style.removeProperty("min-height");
  });
}

/** How long an iPhone's keyboard takes to leave, and a little over. */
export const KEYBOARD_LEAVES_MS = 350;

/** Keep the flag with the keyboard, and say when one has gone for good. Returns the way to stop, which takes the flag down. */
export function followKeyboard(win: KeyboardWindow = window as unknown as KeyboardWindow, gone?: () => void): () => void {
  const vv = win.visualViewport;
  const root = win.document.documentElement;
  if (!vv) return () => {};
  let up = false;
  let leaving: ReturnType<typeof setTimeout> | undefined;
  const check = () => {
    // A pinch zoom moves the visual viewport too: the reader's own doing, not a keyboard.
    if (Math.abs(vv.scale - 1) > 0.01) return;
    const covers = keyboardCovers(Math.round(vv.width), Math.round(vv.height), Math.round(vv.offsetTop), win.innerHeight);
    const next = covers && (up || takesTyping(win.document.activeElement));
    if (next === up) return;
    up = next;
    clearTimeout(leaving);
    if (up) root.setAttribute(KEYBOARD_FLAG, "up");
    else {
      root.removeAttribute(KEYBOARD_FLAG);
      if (gone) leaving = setTimeout(gone, KEYBOARD_LEAVES_MS);
    }
  };
  vv.addEventListener("resize", check);
  vv.addEventListener("scroll", check);
  win.addEventListener("resize", check);
  win.document.addEventListener("focusin", check, true);
  check();
  return () => {
    clearTimeout(leaving);
    vv.removeEventListener("resize", check);
    vv.removeEventListener("scroll", check);
    win.removeEventListener("resize", check);
    win.document.removeEventListener("focusin", check, true);
    root.removeAttribute(KEYBOARD_FLAG);
  };
}
