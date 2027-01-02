// The film where a phone has no encoder that a page may use (Purify Wrapped, N85): an iPhone before iOS 16.4. It is played
// once from end to end, out of sight, and recorded as it plays. And where nothing records it either, a picture of the
// year, which every phone can make.

import { flatPainter } from "../stones/draw";
import { Wall } from "../stones/wall";
import type { Order, Tell } from "./encode";
import { FilmPainter } from "./paint";
import { FILM } from "./plan";
import { framesOf, STAGE, type Reel } from "./reel";

/** What every app on a phone takes. A phone that records another kind makes a picture. */
const KINDS = ["video/mp4;codecs=avc1.64001f", "video/mp4;codecs=avc1.42e01f", "video/mp4;codecs=avc1", "video/mp4"];

export async function record(reel: Reel, { scale, stopped }: Order, tell: Tell): Promise<Blob> {
  const kind = typeof MediaRecorder === "undefined" ? undefined : KINDS.find((k) => MediaRecorder.isTypeSupported(k));
  const canvas = document.createElement("canvas");
  if (!kind || typeof canvas.captureStream !== "function") throw new Error("no recorder");
  const painter = new FilmPainter(canvas, reel, scale);
  try {
    painter.draw(0);
    const recorder = new MediaRecorder(canvas.captureStream(FILM.fps), { mimeType: kind, videoBitsPerSecond: 5_000_000 });
    const parts: Blob[] = [];
    recorder.ondataavailable = (e) => e.data.size && parts.push(e.data);
    const over = new Promise<void>((done, fail) => {
      recorder.onstop = () => done();
      recorder.onerror = () => fail(new Error("the recorder failed"));
    });
    recorder.start(1000);
    const all = framesOf(reel.ms);
    await new Promise<void>((done) => {
      let [at, drawn, last] = [0, 0, performance.now()];
      const go = (now: number) => {
        // A page that was away for a while goes on from where it was.
        at += Math.min(60, Math.max(0, now - last));
        last = now;
        const i = Math.min(all - 1, Math.floor((at * FILM.fps) / 1000));
        if (i > drawn) {
          painter.draw((drawn = i));
          tell(i / all);
        }
        if (at >= reel.ms || stopped?.()) done();
        else requestAnimationFrame(go);
      };
      requestAnimationFrame(go);
    });
    recorder.stop();
    await over;
    if (stopped?.() || !parts.length) throw new Error("nothing was recorded");
    return new Blob(parts, { type: "video/mp4" });
  } finally {
    painter.dispose();
  }
}

/** The film's first picture, as a picture. */
export function picture({ shots: [{ laid, words }], sign, colors, most, grain }: Reel, scale: number): Promise<Blob | null> {
  const canvas = document.createElement("canvas");
  const stones = flatPainter(canvas);
  const c = canvas.getContext("2d");
  if (!stones || !c) return Promise.resolve(null);
  const wall = new Wall(stones, most, STAGE, grain);
  wall.resize(FILM.w * scale, FILM.h * scale, STAGE);
  stones.color(colors);
  wall.stand(laid);
  wall.draw({ seconds: 1 });
  c.setTransform(scale, 0, 0, scale, 0, 0);
  for (const { at, of } of [words, sign]) c.drawImage(of, at.x, at.y, at.w, at.h);
  return new Promise((done) => canvas.toBlob(done, "image/jpeg", 0.92));
}
