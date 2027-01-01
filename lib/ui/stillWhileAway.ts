/**
 * A part of a page that moves holds still while it is off screen.
 *
 * Build 103 note 1, the owner, 2026-12-05, on the Community profile's editor,
 * its Favorite verse's book list open: "this specific part is super
 * unoptimized and laggy". Below the verse the editor's Plus part shows every
 * profile effect and moving banner as it moves (falling snow, embers, the
 * frame's flame, the aurora: 58 animations), and they ran the whole time,
 * unseen. Measured on the export at a phone's speed, the page standing still
 * with the verse in view lost 9 to 30 of each 120 frames to them; held still,
 * 1 to 5. The book list, the keyboard and every scroll paid for it.
 *
 * Marked data-away while it is more than half a screen from view, everything
 * inside it holds still (app/globals.css), and moves on from where it stood as
 * it comes back, before it is seen. What is on screen moves as it always did.
 */

export const AWAY_ATTR = "data-away";

/** Hold `el`'s moving parts still while it is off screen, and until it is `margin` from it. Returns the way to stop, which lets them move. */
export function stillWhileAway(el: Element, margin = "50% 0px"): () => void {
  if (typeof IntersectionObserver === "undefined") return () => {};
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) e.target.removeAttribute(AWAY_ATTR);
        else e.target.setAttribute(AWAY_ATTR, "");
      }
    },
    { rootMargin: margin },
  );
  io.observe(el);
  return () => {
    io.disconnect();
    el.removeAttribute(AWAY_ATTR);
  };
}

/**
 * The same as a ref: `ref={holdStillAway}`. One function for every drawing,
 * so React attaches it once and calls what it returns when the part leaves.
 */
export function holdStillAway(el: Element | null): (() => void) | undefined {
  return el ? stillWhileAway(el) : undefined;
}

/**
 * For one of many small ones: still whenever no part of it is seen. The editor's Plus part is five screens of tiles, and
 * as one part all of them moved while any was near (2.1, his note 42; the measures:
 * docs/plans/update-notes/community/lag/README.md).
 */
export function holdStillUnseen(el: Element | null): (() => void) | undefined {
  return el ? stillWhileAway(el, "0px") : undefined;
}
