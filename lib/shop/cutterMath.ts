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
