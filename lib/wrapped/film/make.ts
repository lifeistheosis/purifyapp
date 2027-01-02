// Has the film made (Purify Wrapped, N85), by whichever way this phone can: with its encoder, in a worker beside the page;
// with its encoder on the page; recorded as it plays. Whoever can do none of these gets a picture of their year instead.
// All of it is made on the phone, and nothing of it goes anywhere.

import { encode, NoEncoder, type Tell } from "./encode";
import type { Film } from "./plan";
import { handedOver, reelOf, type Page } from "./prepare";
import { picture, record } from "./record";
import type { Reel } from "./reel";
import type { Asked, Told } from "./worker";

export type Made = { kind: "film" | "picture"; file: Blob };
type Ask = { film: Film; page: Page; /** An old phone: smaller, so that it is not waited for. */ slow: boolean; stopped: () => boolean; tell: Tell };
type Way = (reel: Reel, scale: number, ask: Ask) => Promise<Blob>;

/** A worker that cannot start says nothing at all; one that works says something all the time. */
const THERE_MS = 4000;
const QUIET_MS = 20_000;

const inWorker: Way = (reel, scale, { stopped, tell }) =>
  new Promise((done, fail) => {
    const worker = new Worker(new URL("./worker.ts", import.meta.url), { type: "module" });
    let late = 0;
    const end = (by: () => void) => {
      clearTimeout(late);
      worker.terminate();
      by();
    };
    const wait = (ms: number) => {
      clearTimeout(late);
      late = window.setTimeout(() => end(() => fail(new Error("the worker is silent"))), ms);
    };
    wait(THERE_MS);
    worker.onerror = () => end(() => fail(new Error("the worker failed")));
    worker.onmessage = ({ data }: MessageEvent<Told>) => {
      if (stopped()) return end(() => fail(new Error("stopped")));
      wait(QUIET_MS);
      if (data.kind === "here") worker.postMessage({ reel, scale } satisfies Asked, handedOver(reel));
      else if (data.kind === "share") tell(data.share, data.look);
      else if (data.kind === "done") end(() => done(data.film));
      else end(() => fail(data.why === NoEncoder.why ? new NoEncoder() : new Error(data.why)));
    };
  });

const onPage: Way = (reel, scale, { stopped, tell }) => encode(document.createElement("canvas"), reel, { scale, stopped, gentle: true }, tell);
const recorded: Way = (reel, scale, { stopped, tell }) => record(reel, { scale, stopped }, tell);

/** It is opened once before it is offered: a file that would not play is not handed to anybody. */
function plays(file: Blob): Promise<boolean> {
  const video = document.createElement("video");
  const src = URL.createObjectURL(file);
  return new Promise<boolean>((done) => {
    setTimeout(() => done(false), 8000);
    video.onloadeddata = () => done(video.videoWidth > 0);
    video.onerror = () => done(false);
    video.muted = true;
    video.playsInline = true;
    video.preload = "auto";
    video.src = src;
    video.load();
  }).finally(() => {
    video.removeAttribute("src");
    video.load();
    URL.revokeObjectURL(src);
  });
}

export async function make(ask: Ask): Promise<Made | null> {
  const { film, page, slow, stopped } = ask;
  const sizes = slow ? [2] : [3, 2];
  for (const [way, scales] of [[inWorker, sizes], [onPage, sizes], [recorded, [2]]] as const)
    for (const scale of scales) {
      // Each way has its own: what was handed to a worker is gone.
      const reel = await reelOf(film, page, scale);
      if (stopped()) return null;
      const file = await way(reel, scale, ask).catch((e: unknown) => e);
      if (stopped()) return null;
      if (file instanceof Blob && (await plays(file))) return { kind: "film", file };
      // A smaller film helps where the encoder would not take this one, and nowhere else.
      if (!(file instanceof NoEncoder)) break;
    }
  const file = await picture(await reelOf(film, page, 3), 3).catch(() => null);
  return file && { kind: "picture", file };
}
