// Whose gesture it is, at the end of a page that a pull carries on (./pullOnward.ts says what a pull is). The listeners
// stand on the whole window, so until 2026-12-27 a swipe in the books sheet, a word typed in its search, Tab along the
// footer, or the Escape that shut a sheet was taken for a pull past the end: the next chapter opened behind the sheet.
//
// A gesture is the page's unless it begins in something that stands open over it. The verse's tools lie over the whole
// screen, so they are put away first; a word's card leaves the page free, and a pull beside it is still a pull.

/** What stands open: a sheet, a card, a menu, a list to pick from. */
const PANELS = '[role="dialog"], [role="alertdialog"], [role="menu"], [role="listbox"]';

/** Where a key writes, or works the control it is pressed on. */
const WRITES = 'input, textarea, select, [contenteditable]:not([contenteditable="false"])';
/** The button of a list or a menu that stands open: the focus is still on it, and the arrows are the list's. */
const OPENED = '[aria-haspopup][aria-expanded="true"]';
const PRESSES = 'button, summary, [role="button"], [role="tab"], [role="switch"], [role="checkbox"], [role="menuitem"]';

const within = (target: EventTarget | null, selector: string) => {
  const el = target as Partial<Element> | null;
  return typeof el?.closest === "function" && el.closest(selector) !== null;
};

/** A finger or a wheel that is not the page's: in a sheet or a menu, or anywhere while one holds the page still (lib/ui/overlay.ts, lockBodyScroll). */
export function takenByPanel(target: EventTarget | null): boolean {
  return document.documentElement.style.overflow === "hidden" || within(target, PANELS);
}

/** A key that scrolls the page down, and only that: never Tab, a letter, Escape, or a key at work in a field. */
export function scrollsOn(e: Pick<KeyboardEvent, "key" | "shiftKey" | "defaultPrevented" | "target">): boolean {
  if (e.defaultPrevented || takenByPanel(e.target) || within(e.target, WRITES) || within(e.target, OPENED)) return false;
  if (e.key === " ") return !e.shiftKey && !within(e.target, PRESSES);
  return e.key === "ArrowDown" || e.key === "PageDown" || e.key === "End";
}

/** How many sheets, cards and menus stand on the page. One more than when the end began to be held, and the page stays. */
export function panelsOpen(): number {
  return document.querySelectorAll(PANELS).length;
}
