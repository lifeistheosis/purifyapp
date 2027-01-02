// Where a held row stands in a list of rows of any height (Your rule, components/prayers/mine/ReorderList.tsx). Pure.

export type Held = { from: number; to: number; tops: number[]; heights: number[] };

/** How far the held row may go: from the first row's place to the last one's, never out of its list. */
export function wouldStand({ from, tops, heights }: Omit<Held, "to">, by: number): number {
  const last = tops.length - 1;
  const up = tops[0] - tops[from];
  const down = tops[last] + heights[last] - tops[from] - heights[from];
  return Math.max(up, Math.min(down, by));
}

/** Which place it would take, `by` away from its own: a row steps aside once the held one covers its middle. */
export function slotOf({ from, tops, heights }: Omit<Held, "to">, by: number): number {
  const head = tops[from] + by;
  const foot = head + heights[from];
  for (let i = 0; i < from; i++) if (head < tops[i] + heights[i] / 2) return i;
  for (let i = tops.length - 1; i > from; i--) if (foot > tops[i] + heights[i] / 2) return i;
  return from;
}

/** How far each of the others steps aside for it: by the held row's own height, up or down. */
export function steps({ from, to, heights }: Omit<Held, "tops">): number[] {
  return heights.map((_, i) => (i > from && i <= to ? -heights[from] : i >= to && i < from ? heights[from] : 0));
}
