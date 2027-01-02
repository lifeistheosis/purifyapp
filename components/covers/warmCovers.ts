import { avifFor } from "@/lib/media/streamed";

/** The covers made ready, each with the picture that holds it. Let go of, the browser may forget it before the page asks. */
const warm = new Map<string, HTMLImageElement>();
const asked = new Set<string>();

/** Whether a cover has been read and decoded ahead, so its book can stand from its first frame. */
export function isWarm(src: string | null): boolean {
  return src !== null && warm.has(src);
}

/** One picture, its AVIF first and then its JPEG (components/covers/useCoverPicture.ts). */
async function ready(address: string): Promise<HTMLImageElement> {
  const img = new Image();
  img.src = address;
  await img.decode();
  return img;
}

/**
 * Reads and decodes covers about to be asked for, one after another, when nothing else is going on: the first books of a shelf
 * that one tap brings in (components/reading/TimeShelf.tsx). Never for a reader who saves data. Returns the way to stop.
 */
export function warmCovers(addresses: readonly (string | undefined)[]): () => void {
  let going = true;
  const saves = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
  const idle = () => new Promise<void>((resolve) => (typeof window.requestIdleCallback === "function" ? window.requestIdleCallback(() => resolve(), { timeout: 2000 }) : setTimeout(resolve, 200)));
  void (async () => {
    for (const src of saves ? [] : addresses) {
      if (!src || asked.has(src)) continue;
      await idle();
      if (!going) return;
      asked.add(src);
      const avif = avifFor(src);
      const img = await (avif ? ready(avif).catch(() => ready(src)) : ready(src)).catch(() => null);
      if (img && img.naturalWidth > 1) warm.set(src, img);
    }
  })();
  return () => {
    going = false;
  };
}
