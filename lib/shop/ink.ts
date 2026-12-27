/**
 * Where a piece stands in its own photograph, as shares of the photograph from 0 to 1. A cut-out stands on a clear square
 * with wide empty edges, and each has its own: the front page's icon is fitted by what is seen, so it stands level with
 * the words beside it whichever icon the shop's rule picks (docs/plans/shop/front-page.md). A photograph with no clear
 * edges is all ink, and is fitted whole.
 */
export type Ink = { x: number; y: number; w: number; h: number; /** The photograph's width over its height. */ ratio: number };

/** Under this a pixel is a cut-out's soft edge, not the piece. */
const SEEN = 40;
const SIDE = 240;

export function inkIn(alpha: (x: number, y: number) => number, side: number, ratio = 1): Ink {
  let [left, top, right, bottom] = [side, side, -1, -1];
  for (let y = 0; y < side; y++) {
    for (let x = 0; x < side; x++) {
      if (alpha(x, y) <= SEEN) continue;
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
    }
  }
  if (right < 0) return { x: 0, y: 0, w: 1, h: 1, ratio };
  return { x: left / side, y: top / side, w: (right + 1 - left) / side, h: (bottom + 1 - top) / side, ratio };
}

/** Read from the loaded photograph. One that may not be read (another site's, without its leave) is taken whole. */
export function inkOf(img: HTMLImageElement): Ink {
  const ratio = img.naturalWidth && img.naturalHeight ? img.naturalWidth / img.naturalHeight : 1;
  try {
    const canvas = document.createElement("canvas");
    canvas.width = SIDE;
    canvas.height = SIDE;
    const pen = canvas.getContext("2d", { willReadFrequently: true });
    if (!pen) return { x: 0, y: 0, w: 1, h: 1, ratio };
    pen.drawImage(img, 0, 0, SIDE, SIDE);
    const { data } = pen.getImageData(0, 0, SIDE, SIDE);
    return inkIn((x, y) => data[(y * SIDE + x) * 4 + 3], SIDE, ratio);
  } catch {
    return { x: 0, y: 0, w: 1, h: 1, ratio };
  }
}
