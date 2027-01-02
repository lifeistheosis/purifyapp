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

/** A worker that cannot start says nothing at all; one that works says something all the time. In seconds that the page
 *  itself has counted: where the phone slept, neither of them did anything. */
const THERE = 4;
const QUIET = 20;

const inWorker: Way = (reel, scale, { stopped, tell }) =>
  new Promise((done, fail) => {
    const worker = new Worker(new URL("./worker.ts", import.meta.url), { type: "module" });
    let left = THERE;
    const watch = window.setInterval(() => left-- > 0 || end(() => fail(new Error("the worker is silent"))), 1000);
    const end = (by: () => void) => {
      clearInterval(watch);
      worker.terminate();
      by();
    };
    worker.onerror = () => end(() => fail(new Error("the worker failed")));
    worker.onmessage = ({ data }: MessageEvent<Told>) => {
      if (stopped()) return end(() => fail(new Error("stopped")));
      left = QUIET;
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

/** The page, seen. A phone shows no film to nobody. */
const seen = () => new Promise<void>((done) => (document.hidden ? document.addEventListener("visibilitychange", () => done(), { once: true }) : done()));

/** One try. A phone that was put away in the middle of it may have taken its encoder back: then once more from the start. */
async function tried(way: Way, scale: number, ask: Ask): Promise<unknown> {
  let away = document.hidden;
  const leave = () => void (away ||= document.hidden);
  document.addEventListener("visibilitychange", leave);
  try {
    for (;;) {
      await seen();
      away = false;
      // Each try has its own: what was handed to a worker is gone.
      const reel = await reelOf(ask.film, ask.page, scale);
      if (ask.stopped()) return null;
      const file = await way(reel, scale, ask).catch((e: unknown) => e);
      if (file instanceof Blob || !away || ask.stopped()) return file;
    }
  } finally {
    document.removeEventListener("visibilitychange", leave);
  }
}

export async function make(ask: Ask): Promise<Made | null> {
  const { film, page, slow, stopped } = ask;
  const sizes = slow ? [2] : [3, 2];
  for (const [way, scales] of [[inWorker, sizes], [onPage, sizes], [recorded, [2]]] as const)
    for (const scale of scales) {
      const file = await tried(way, scale, ask);
      if (stopped()) return null;
      if (file instanceof Blob) await seen();
      if (file instanceof Blob && (await plays(file))) return { kind: "film", file };
      // A smaller film helps where the encoder would not take this one, and nowhere else.
      if (!(file instanceof NoEncoder)) break;
    }
  const file = await picture(await reelOf(film, page, 3), 3).catch(() => null);
  return file && { kind: "picture", file };
}
