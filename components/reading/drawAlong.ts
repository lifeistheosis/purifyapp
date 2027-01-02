import { GLIDE_EASE, GLIDE_MS } from "@/lib/ui/glide";

/** How far to the side an element stands now, in the middle of a move or at rest. */
function aside(el: Element): number {
  const { transform } = getComputedStyle(el);
  return transform && transform !== "none" ? new DOMMatrix(transform).m41 : 0;
}

/**
 * Other books take the place of those on a shelf (N24, "How long do you have?"): the shelf is drawn along, the ones that
 * stood there going out at one side as the others come in behind them, as one band, while its line stands. `way` is 1 where
 * the new ones come from the end of the line, -1 where they come from its start. A choice made while it moves takes the band
 * on from where it is. Returns the way to hear no more of it.
 *
 * Until January 2027 the one set was taken away and the other faded in from nothing: on the phone more than half of the
 * screen's change fell in one frame (the walk of Android 127).
 */
export function drawAlong(shelf: HTMLElement, way: 1 | -1, gone: () => void): () => void {
  const was = shelf.querySelector<HTMLElement>(":scope > [data-going]");
  const now = shelf.querySelector<HTMLElement>(":scope > :not([data-going])");
  if (!was || !now) return () => {};
  const width = shelf.clientWidth * way * (getComputedStyle(shelf).direction === "rtl" ? -1 : 1);
  const from = aside(was);
  for (const el of [was, now]) for (const running of el.getAnimations()) running.cancel();
  const move = (el: HTMLElement, a: number, b: number) => el.animate([{ transform: `translateX(${a}px)` }, { transform: `translateX(${b}px)` }], { duration: GLIDE_MS, easing: GLIDE_EASE, fill: "both" });
  move(was, from, -width);
  const coming = move(now, from + width, 0);
  let heard = true;
  coming.finished.then(
    () => {
      // At rest it is a shelf like any other, on no layer of its own.
      coming.cancel();
      if (heard) gone();
    },
    () => {},
  );
  return () => {
    heard = false;
  };
}
