// A tap made while the page is still moving.
//
// While a page arrives, the browser shows its own picture of it and lets
// nothing under it be touched: the tap lands on <html> and is lost, with no
// press drawn (found by the Library, January 2, 2027: Back tapped at once
// after a cover, or Next twice in a book). The page under the picture is there
// and ready. So the picture is let go at once and the tap is given to what
// stands under the finger.
//
// Two are left alone. A tap so soon after the last one is the second half of a
// double tap, meant for what has gone. And before the new page is there, what
// lies under the picture is still the old one.

type Start = Document["startViewTransition"];

/** Sooner after the last tap than this, a tap is its second half. */
export const SECOND_HALF_MS = 300;

let now: { move: ViewTransition; shown: boolean } | null = null;

/** Whether a tap that the picture took is given to the page: the page is there, and the tap is one of its own. */
export function isGiven(shown: boolean, sinceLast: number): boolean {
  return shown && sinceLast >= SECOND_HALF_MS;
}

function watch(move: ViewTransition): ViewTransition {
  const mine = { move, shown: false };
  now = mine;
  const gone = () => {
    if (now === mine) now = null;
  };
  move.ready.then(() => void (mine.shown = true), () => {});
  move.finished.then(gone, gone);
  return move;
}

/** Gives the page every tap its own moving picture took. Returns the way to stop. */
export function answerTapsWhileMoving(): () => void {
  const start = document.startViewTransition as Start | undefined;
  if (typeof start !== "function") return () => {};
  const watched: Start = (how) => watch(start.call(document, how));
  document.startViewTransition = watched;

  let taken: typeof now = null;
  let last = Number.NEGATIVE_INFINITY;
  const onDown = (e: PointerEvent) => {
    taken = e.target === document.documentElement ? now : null;
  };
  const onClick = (e: MouseEvent) => {
    if (!e.isTrusted) return;
    const since = e.timeStamp - last;
    last = e.timeStamp;
    const over = taken;
    taken = null;
    if (!over || e.target !== document.documentElement || !isGiven(over.shown, since)) return;
    over.move.skipTransition();
    const under = document.elementFromPoint(e.clientX, e.clientY);
    if (!under || under === document.documentElement) return;
    e.stopPropagation();
    under.closest<HTMLElement>("input, textarea, select, [contenteditable]")?.focus();
    under.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, composed: true, view: window, detail: e.detail, clientX: e.clientX, clientY: e.clientY }));
  };
  window.addEventListener("pointerdown", onDown, true);
  window.addEventListener("click", onClick, true);
  return () => {
    window.removeEventListener("pointerdown", onDown, true);
    window.removeEventListener("click", onClick, true);
    if (document.startViewTransition === watched) document.startViewTransition = start;
  };
}
