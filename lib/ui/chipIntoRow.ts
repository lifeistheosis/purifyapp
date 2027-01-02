/** Where a thing begins and ends along its row, counted the way the row is read: in Arabic from the right, as negative numbers. */
export type Along = { start: number; end: number };

/**
 * How far a row of chips moves for one of them to stand whole inside it, its padding clear: 0 when it does. A chip cut at
 * the far end comes in to the next place where a chip begins, for that is where the row rests (scroll-snap): at the nearest
 * pixel it drew back again and cut the chip a second time.
 */
export function chipIntoRow(row: Along, chips: readonly Along[], i: number, pad: number): number {
  const chip = chips[i];
  if (!chip) return 0;
  const first = chip.start - row.start - pad;
  if (first < 0) return first;
  const over = chip.end - (row.end - pad);
  if (over <= 0) return 0;
  // Its own beginning is the last of them: a chip longer than the row shows from there.
  return Math.min(first, ...chips.map((c) => c.start - row.start - pad).filter((by) => by >= over));
}
