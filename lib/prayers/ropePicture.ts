/** A picture of the rope, ready to be drawn on a canvas. */
export type RopePicture = ImageBitmap | HTMLImageElement;

/**
 * Loads one and reads it into its pixels away from the page's own thread, once. A canvas given an <img> reads the
 * picture itself as it first draws it, on the page's thread, however well it was decoded before: for the rope down the
 * side, two pictures of 2,073 by 1,811 and 1,539 by 1,732, so the page stood still as it opened. An <img> is for a
 * browser that has no bitmap to give.
 */
export async function ropePicture(src: string): Promise<RopePicture> {
  if (typeof createImageBitmap === "function") {
    const res = await fetch(src);
    if (!res.ok) throw new Error(`${src}: ${res.status}`);
    return createImageBitmap(await res.blob());
  }
  const img = new Image();
  img.src = src;
  await img.decode();
  return img;
}

/** Gives its pixels back, when the view that drew it goes. */
export function letGo(picture: RopePicture): void {
  if ("close" in picture) picture.close();
}
