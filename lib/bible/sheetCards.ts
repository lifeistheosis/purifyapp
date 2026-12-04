// How many of a verse's commentary cards the phone's sheet draws as it rises.
//
// Build 102 note 4, the owner, 2026-12-04: "the patristic commentary, when it
// does come up, it's also buggy and not smooth." Once the faces were fetched
// ahead of it (lib/ui/warmFaces.ts), one stall was left, at the tap itself:
// John 1:1 has 27 cards, and drawing all of them inside the tap held the sheet
// still for 0.4s at a phone's speed before it began to rise (measured on the
// export: 340ms of drawing, then 100ms of styles and 50ms of layout).
//
// So the sheet rises with as many cards as its tallest can show, and the rest
// are drawn once it has risen, below the screen, in a drawing React can pause
// for each frame (components/bible/MobileCommentarySheet.tsx).

/** The shortest a card stands: our summary of two lines and Continue reading, or a teaser of three. */
export const CARD_LEAST_PX = 110;

/** The cards that fill a screen this tall at the least, so the sheet never grows once risen. */
export function firstCards(screen: number): number {
  return Math.max(4, Math.ceil(screen / CARD_LEAST_PX));
}

/** How many of each Father's cards are drawn: the verse's first `limit` in order, or all of them. */
export function drawnCounts(groups: readonly { items: readonly unknown[] }[], limit: number): number[] {
  let left = limit;
  return groups.map((g) => {
    const n = Math.min(g.items.length, left);
    left -= n;
    return n;
  });
}
