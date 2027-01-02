// What a hand does to the bell's panel (components/nav/bell/BellPanel.tsx), apart from how it is drawn: a press beside it,
// a keyboard walking out, the keys and the wheel, and where the focus goes when a row has gone. Plain functions, so that
// the tests can try what the panel does (lib/nav/__tests__/bellPanelDrawn.test.ts).

/** The bell itself, one for each width of the bar. */
export const BELL = '[data-tour="bell"]';

/** The app's own bars, at the top and the foot. Not every `header`: a page has headers of its own. */
export const BARS = '[data-tab-bar], [data-screen-edge="top"]';

/** After a finger or a button is let go, the click it makes comes at once. */
const CLICK_COMES_MS = 80;
/** Heard before the page hears it. */
const CAPTURE = { capture: true };

/** The click of the press now under way is taken and goes nowhere. */
export function takeTheClick(win: Window): void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const over = () => {
    clearTimeout(timer);
    win.removeEventListener("click", click, CAPTURE);
    win.removeEventListener("pointerup", up, CAPTURE);
    win.removeEventListener("pointercancel", over, CAPTURE);
  };
  const click = (e: Event) => {
    e.preventDefault();
    e.stopImmediatePropagation();
    over();
  };
  // A press that was a drag makes no click: the next one is the reader's.
  const up = () => {
    timer = setTimeout(over, CLICK_COMES_MS);
  };
  win.addEventListener("click", click, CAPTURE);
  win.addEventListener("pointerup", up, CAPTURE);
  win.addEventListener("pointercancel", over, CAPTURE);
}

/**
 * A press beside the panel puts it away and does no more: a card on the page under the pointer does not open with it.
 * The top bar's own links do, for they stand beside the bell and nothing covers them.
 */
export function pressBeside(panel: () => Node | null, onClose: () => void, win: Window = window): () => void {
  const down = (e: Event) => {
    const el = e.target as Element | null;
    if (!el || panel()?.contains(el) || el.closest?.(BELL)) return;
    if (!el.closest?.(BARS)) takeTheClick(win);
    onClose();
  };
  win.addEventListener("pointerdown", down, CAPTURE);
  return () => win.removeEventListener("pointerdown", down, CAPTURE);
}

/**
 * A press beside a small menu that floats over the page (a post's ···, its candle) puts it away and does no more: a post in
 * Community is a link as large as its card (2.1, note 44), and the one under the finger opened with it. A press on one of the
 * app's own bars does what the bar says.
 */
export function pressPutsAway(target: EventTarget | null, win: Window = window): void {
  if (!(target as Element | null)?.closest?.(BARS)) takeTheClick(win);
}

/** The keyboard has walked out of the panel: to something else, and not to the bell that opened it. */
export function walkedOut(to: Element | null, panel: Node): boolean {
  return to !== null && !panel.contains(to) && !to.closest(BELL);
}

/** The row the focus goes to when one is removed: the next, or the one before, or none. */
export function rowAfter<T>(rows: readonly T[], gone: T): T | null {
  const at = rows.indexOf(gone);
  return at < 0 ? null : (rows[at + 1] ?? rows[at - 1] ?? null);
}

type Key = { key: string; shiftKey: boolean; ctrlKey: boolean; metaKey: boolean; altKey: boolean };
type Room = { scrollTop: number; scrollHeight: number; clientHeight: number };

/**
 * Where a key takes the list, or null if the key is not the list's. The panel holds the focus and the list inside it
 * scrolls, so the browser gave the keys to the page behind. Space on a button is the button's.
 */
export function keyScroll(e: Key, list: Room, onButton: boolean): number | null {
  if (e.ctrlKey || e.metaKey || e.altKey) return null;
  const page = Math.max(40, list.clientHeight * 0.85);
  const by: Record<string, number> = {
    ArrowDown: 40,
    ArrowUp: -40,
    PageDown: page,
    PageUp: -page,
    Home: -Infinity,
    End: Infinity,
    ...(onButton ? {} : { " ": e.shiftKey ? -page : page }),
  };
  if (!(e.key in by)) return null;
  return Math.min(Math.max(0, list.scrollHeight - list.clientHeight), Math.max(0, list.scrollTop + by[e.key]));
}

/**
 * The wheel over the panel is the list's, over the picture too, and never the page's behind it. Over a list that
 * scrolls the browser does it, and holds the page still (overscroll-contain).
 */
export function wheelOver(e: WheelEvent, list: HTMLElement): void {
  if (e.ctrlKey) return; // The reader makes the page larger.
  const room = list.scrollHeight > list.clientHeight;
  if (room && list.contains(e.target as Node)) return;
  e.preventDefault();
  if (room) list.scrollTop += e.deltaY * (e.deltaMode === 1 ? 20 : e.deltaMode === 2 ? list.clientHeight : 1);
}
