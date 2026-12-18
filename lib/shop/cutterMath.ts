/**
 * The cutter's arithmetic, apart from the browser so it can be tested on its own (lib/shop/cutter.ts runs it).
 * The model reads a square photo normalised as ImageNet's photos were (its preprocessor_config.json: mean
 * 0.485 0.456 0.406, std 0.229 0.224 0.225), channel by channel, and answers one score per pixel, which a
 * sigmoid turns into how surely that pixel is the piece.
 */

const MEAN = [0.485, 0.456, 0.406] as const;
const STD = [0.229, 0.224, 0.225] as const;

/** RGBA pixels of an n by n square, as the model's input: three planes, each normalised. */
export function toModelInput(rgba: Uint8ClampedArray, n: number): Float32Array {
  const plane = n * n;
  const out = new Float32Array(3 * plane);
  for (let i = 0; i < plane; i++) {
    for (let c = 0; c < 3; c++) out[c * plane + i] = (rgba[i * 4 + c]! / 255 - MEAN[c]!) / STD[c]!;
  }
  return out;
}

/** The model's scores as an RGBA mask: black, with the alpha how surely each pixel is the piece. */
export function maskToAlpha(scores: ArrayLike<number>, n: number): Uint8ClampedArray {
  const out = new Uint8ClampedArray(n * n * 4);
  for (let i = 0; i < n * n; i++) out[i * 4 + 3] = Math.round(255 / (1 + Math.exp(-Number(scores[i]))));
  return out;
}

/** The photo's background colour: the average of the pixels the mask clears, white when it clears none. */
export function backgroundOf(rgba: Uint8ClampedArray, alpha: Uint8ClampedArray): [number, number, number] {
  let r = 0;
  let g = 0;
  let b = 0;
  let n = 0;
  for (let i = 0; i < rgba.length; i += 4) {
    if (alpha[i + 3]! >= 8) continue;
    r += rgba[i]!;
    g += rgba[i + 1]!;
    b += rgba[i + 2]!;
    n++;
  }
  return n ? [r / n, g / n, b / n] : [255, 255, 255];
}

/**
 * The mask laid on the photo, in place. An edge pixel the mask half keeps is half the background's colour (a
 * piece on white keeps a white rim); its own colour is taken back out of the mix, so the piece stands clean on
 * the shop's dark ground: colour = (seen - (1 - a) * background) / a.
 */
export function applyAlpha(rgba: Uint8ClampedArray, alpha: Uint8ClampedArray, background: [number, number, number]): void {
  for (let i = 0; i < rgba.length; i += 4) {
    const a = alpha[i + 3]!;
    rgba[i + 3] = a;
    if (a === 0 || a === 255) continue;
    const k = a / 255;
    for (let c = 0; c < 3; c++) rgba[i + c] = (rgba[i + c]! - (1 - k) * background[c]!) / k;
  }
}

/**
 * A clean, feathered edge on a cut-out (his word, 2026-12-18: "incorporate clean feathering to removed backgrounded
 * images"): the edge drawn in a hair, so no rim of the old ground is left, then softened across `radius` pixels, so the
 * piece sits on any ground without a hard cut line. In place, on the alpha of an RGBA picture `w` by `h`. Two passes
 * of a box blur, across then down, on the alpha alone; the colours stay as they are.
 */
export function featherAlpha(rgba: Uint8ClampedArray, w: number, h: number, radius: number): void {
  const r = Math.max(1, Math.round(radius));
  const a = new Float32Array(w * h);
  // In a hair: what the mask half kept is let go a little more, so the old ground's rim goes.
  for (let i = 0; i < w * h; i++) a[i] = Math.max(0, Math.min(255, (rgba[i * 4 + 3]! - 48) * (255 / 207)));
  const tmp = new Float32Array(w * h);
  const span = 2 * r + 1;
  for (let y = 0; y < h; y++) {
    let sum = 0;
    for (let x = -r; x <= r; x++) sum += a[y * w + Math.min(w - 1, Math.max(0, x))]!;
    for (let x = 0; x < w; x++) {
      tmp[y * w + x] = sum / span;
      sum += a[y * w + Math.min(w - 1, x + r + 1)]! - a[y * w + Math.max(0, x - r)]!;
    }
  }
  for (let x = 0; x < w; x++) {
    let sum = 0;
    for (let y = -r; y <= r; y++) sum += tmp[Math.min(h - 1, Math.max(0, y)) * w + x]!;
    for (let y = 0; y < h; y++) {
      // Never more than the piece had: the blur softens the edge outward-in, and adds no new halo outside it.
      rgba[(y * w + x) * 4 + 3] = Math.min(rgba[(y * w + x) * 4 + 3]!, Math.round(sum / span));
      sum += tmp[Math.min(h - 1, y + r + 1) * w + x]! - tmp[Math.max(0, y - r) * w + x]!;
    }
  }
}

/** The feather's width for a picture: about one pixel in five hundred of its shorter side, at least one. */
export function featherRadius(w: number, h: number): number {
  return Math.max(1, Math.round(Math.min(w, h) / 500));
}
