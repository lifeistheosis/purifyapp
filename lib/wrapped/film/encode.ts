// Makes the film's file (Purify Wrapped, N85): draws a picture, hands it to the phone's own encoder, and goes on, as fast
// as the phone can, which is faster than the film plays. It runs in a worker (./worker.ts), or on the page where a worker
// cannot draw.

import { mp4, type Meant, type Sample } from "./mp4";
import { FilmPainter } from "./paint";
import { FILM } from "./plan";
import { framesOf, type Reel } from "./reel";

/** What is told on the way: how much of it there is, 0 to 1, and now and then a small picture of where it is. */
export type Tell = (share: number, look?: ImageBitmap) => void;
export type Order = { scale: number; /** Nobody waits for it any more. */ stopped?: () => boolean; /** The page is on the same thread, and is let through. */ gentle?: boolean };

/** The phone has none, or none for a film of this size. */
export class NoEncoder extends Error {
  static readonly why = "no encoder";
  constructor() {
    super(NoEncoder.why);
  }
}

/** Of a phone's encoder the best it has, then what every phone has. */
const KINDS = ["64", "4d", "42e0"];
const MILLION = 1e6;
/** A whole picture, from which a film can be begun, every two seconds. */
const WHOLE_EVERY = FILM.fps * 2;
/** So many pictures wait for the encoder at most, and so long is waited for it before it is given up. */
const QUEUE = 4;
const PATIENCE_MS = 12_000;
/** A small picture of every so many. */
const LOOK_EVERY = 6;

export async function encoderFor(width: number, height: number): Promise<VideoEncoderConfig | null> {
  if (typeof VideoEncoder === "undefined" || typeof VideoFrame === "undefined") return null;
  const level = width * height > 1280 * 720 ? "28" : "1f";
  for (const kind of KINDS) {
    const config: VideoEncoderConfig = {
      codec: `avc1.${kind.padEnd(4, "0")}${level}`,
      width,
      height,
      framerate: FILM.fps,
      // About five million at 1080 by 1920: what the other apps make of it is less.
      bitrate: Math.round((width * height * FILM.fps) / 12),
      bitrateMode: "variable",
      latencyMode: "quality",
      avc: { format: "avc" },
    };
    const able = await VideoEncoder.isConfigSupported(config).catch(() => null);
    if (able?.supported) return config;
  }
  return null;
}

const turnOf = (encoder: VideoEncoder) =>
  new Promise<void>((done) => {
    const over = () => {
      clearTimeout(late);
      encoder.removeEventListener("dequeue", over);
      done();
    };
    const late = setTimeout(over, 40);
    encoder.addEventListener("dequeue", over);
  });

const bytes = (b: AllowSharedBufferSource): Uint8Array<ArrayBuffer> => {
  const view = ArrayBuffer.isView(b) ? new Uint8Array(b.buffer, b.byteOffset, b.byteLength) : new Uint8Array(b);
  return new Uint8Array(view);
};

/** The film as a file. Throws where this phone, or this thread of it, cannot make it. */
export async function encode(canvas: HTMLCanvasElement | OffscreenCanvas, reel: Reel, { scale, stopped, gentle }: Order, tell: Tell): Promise<Blob> {
  const [width, height] = [FILM.w * scale, FILM.h * scale];
  const config = await encoderFor(width, height);
  if (!config) throw new NoEncoder();
  const painter = new FilmPainter(canvas, reel, scale);
  const samples: Sample[] = [];
  let about: Uint8Array<ArrayBuffer> | null = null;
  let colors: Meant | undefined;
  let wrong: unknown = null;
  const encoder = new VideoEncoder({
    output: (chunk, meta) => {
      const d = meta?.decoderConfig;
      if (d?.description) about = bytes(d.description);
      if (d?.colorSpace) colors = d.colorSpace;
      const data = new Uint8Array(chunk.byteLength);
      chunk.copyTo(data);
      samples.push({ data, key: chunk.type === "key", at: chunk.timestamp, lasts: chunk.duration ?? MILLION / FILM.fps });
    },
    error: (e) => (wrong = e),
  });
  try {
    encoder.configure(config);
    const all = framesOf(reel.ms);
    let rest = performance.now();
    for (let i = 0; i < all; i++) {
      if (stopped?.()) throw new Error("stopped");
      painter.draw(i);
      const frame = new VideoFrame(canvas, { timestamp: Math.round((i * MILLION) / FILM.fps), duration: Math.round(MILLION / FILM.fps) });
      encoder.encode(frame, { keyFrame: i % WHOLE_EVERY === 0 });
      frame.close();
      tell(i / all, i % LOOK_EVERY === 0 ? await createImageBitmap(canvas, { resizeWidth: FILM.w, resizeHeight: FILM.h, resizeQuality: "medium" }).catch(() => undefined) : undefined);
      if (gentle && performance.now() - rest > 12) {
        await new Promise((done) => setTimeout(done, 0));
        rest = performance.now();
      }
      const since = performance.now();
      while (encoder.encodeQueueSize > QUEUE && !wrong) {
        await turnOf(encoder);
        if (performance.now() - since > PATIENCE_MS) throw new Error("the encoder stands still");
      }
      if (wrong) throw wrong;
    }
    await encoder.flush();
    if (wrong) throw wrong;
    if (!about || !samples.length) throw new Error("the encoder gave nothing");
    return new Blob(mp4({ width, height, about, samples, colors, made: Date.now() }), { type: "video/mp4" });
  } finally {
    if (encoder.state !== "closed") encoder.close();
    painter.dispose();
  }
}
