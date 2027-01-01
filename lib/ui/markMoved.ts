import type { UIEvent } from "react";

/** Says on a box that scrolls whether it has been moved from its top (`data-moved`), for a ground that is wanted only then
 *  (app/globals.css, .fs-clock). Written on the element itself: nothing is drawn again while a finger scrolls. */
export function markMoved(e: UIEvent<HTMLElement>): void {
  e.currentTarget.toggleAttribute("data-moved", e.currentTarget.scrollTop > 0);
}
