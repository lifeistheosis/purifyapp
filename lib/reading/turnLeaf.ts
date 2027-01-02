import { afterMoves, canMoveInPage, movePageUntil } from "@/lib/ui/inPageMove";

/** On <html> while a leaf of a book turns: "on" to what follows, "back" to what came before (components/reading/turn.css). */
export const LEAF_ATTR = "data-leaf";

/**
 * A step from one chapter of a book to another, as a leaf turned (N24). The page being left is the leaf: it swings over on
 * its spine and what follows lies under it, coming up out of its shade. Back, the chapter before swings over what lies
 * there. It is a step inside the page like any other (lib/ui/inPageMove.ts): the browser pictures the screen as it stood,
 * the chapter changes under the picture, and only the two pictures move, so a phone draws nothing of the text while it
 * turns. What floats over the page (the pill, the round plates, the bar at the foot) stands still.
 *
 * At once where nothing may move: motion off, a phone that cannot picture a page, a step made while another still moves.
 */
export function turnLeaf(way: "on" | "back", step: () => void, ready: Promise<unknown>): void {
  if (!canMoveInPage()) {
    step();
    return;
  }
  const root = document.documentElement;
  root.setAttribute(LEAF_ATTR, way);
  movePageUntil(step, ready);
  void afterMoves().then(() => root.removeAttribute(LEAF_ATTR));
}
