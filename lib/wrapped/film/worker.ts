// The film is made here, beside the page, so that the page goes on as if nothing happened (Purify Wrapped, N85).
// It says that it is there, is handed the film, and hands back its file (./make.ts).

import { encode } from "./encode";
import type { Reel } from "./reel";

export type Asked = { reel: Reel; scale: number };
export type Told = { kind: "here" } | { kind: "share"; share: number; look?: ImageBitmap } | { kind: "done"; film: Blob } | { kind: "failed"; why: string };

const here = self as unknown as { postMessage: (told: Told, over?: Transferable[]) => void; onmessage: ((e: MessageEvent<Asked>) => void) | null };

here.onmessage = async ({ data: { reel, scale } }) => {
  try {
    const canvas = new OffscreenCanvas(1, 1);
    const film = await encode(canvas, reel, { scale }, (share, look) => here.postMessage({ kind: "share", share, look }, look ? [look] : []));
    here.postMessage({ kind: "done", film });
  } catch (e) {
    here.postMessage({ kind: "failed", why: String((e as Error)?.message ?? e) });
  }
};
here.postMessage({ kind: "here" });
