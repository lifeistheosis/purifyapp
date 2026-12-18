/**
 * A bundle's photo set from its items' cut-out photos (docs/plans/shop/bundle-photo.md; his word, 2026-12-18: "remove
 * the background for both items and stack them next to each other or on top of each other, so it shows it as a
 * bundle"). Pure: each piece's size (its picture with the clear margin trimmed) in, where each goes on the square
 * out, so the drawing and the tests place them alike. Pieces are drawn in order, the later in front.
 */

export type BundleLayout = "side" | "stacked" | "overlap";
export type Size = { w: number; h: number };
export type Rect = { x: number; y: number; w: number; h: number };

/**
 * Where each piece goes on a square of `size`, inside a margin of `pad`, with `gap` between pieces. Each piece is
 * first given the same visual size (the same area, its own shape kept): two bracelets shot at different angles come
 * out as two bracelets, not one large and one small. Then the group is laid out and fitted to the square, centred.
 */
export function layoutPieces(sizes: Size[], layout: BundleLayout, size = 1000, pad = 70, gap = 40): Rect[] {
  if (sizes.length === 0) return [];
  const room = size - 2 * pad;
  const even = sizes.map((p) => {
    const k = Math.sqrt(10_000 / (p.w * p.h));
    return { w: p.w * k, h: p.h * k };
  });
  const rects: Rect[] = [];
  if (layout === "side") {
    const tall = Math.max(...even.map((p) => p.h));
    let x = 0;
    for (const p of even) {
      rects.push({ x, y: (tall - p.h) / 2, w: p.w, h: p.h });
      x += p.w + gap / 10;
    }
  } else if (layout === "stacked") {
    const wide = Math.max(...even.map((p) => p.w));
    let y = 0;
    for (const p of even) {
      rects.push({ x: (wide - p.w) / 2, y, w: p.w, h: p.h });
      y += p.h + gap / 10;
    }
  } else {
    // Laid together: each next one a little to the side and lower, in front of the one before.
    let x = 0;
    let y = 0;
    for (const p of even) {
      rects.push({ x, y, w: p.w, h: p.h });
      x += p.w * 0.55;
      y += p.h * 0.35;
    }
  }
  // The group scaled to fill the room as far as it can, and centred.
  const minX = Math.min(...rects.map((r) => r.x));
  const minY = Math.min(...rects.map((r) => r.y));
  const maxX = Math.max(...rects.map((r) => r.x + r.w));
  const maxY = Math.max(...rects.map((r) => r.y + r.h));
  const k = Math.min(room / (maxX - minX), room / (maxY - minY));
  const gw = (maxX - minX) * k;
  const gh = (maxY - minY) * k;
  return rects.map((r) => ({
    x: pad + (room - gw) / 2 + (r.x - minX) * k,
    y: pad + (room - gh) / 2 + (r.y - minY) * k,
    w: r.w * k,
    h: r.h * k,
  }));
}
