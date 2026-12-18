import { CUTTER_BASE, CUTTER_ENTRY, CUTTER_FILES, CUTTER_MODEL, CUTTER_SIZE } from "@/lib/shop/cutterFiles";
import { applyAlpha, backgroundOf, featherAlpha, featherRadius, maskToAlpha, toModelInput } from "@/lib/shop/cutterMath";

/**
 * Remove background in the admin's own browser (lib/shop/cutterFiles.ts says what and why). The first cut fetches
 * the runtime and the model through our server, about 110 MB, checks the model's hash and keeps it in the browser's
 * cache; every cut after starts at once. One photo at a time, on the processor, in about ten seconds.
 */

export type CutterStep = { stage: "fetching"; share: number } | { stage: "cutting" };
type Step = (s: CutterStep) => void;

// The runtime is loaded at run time from our own address, never bundled: only what the cut needs is typed here.
type OrtTensor = { data: ArrayLike<number> };
type OrtSession = {
  inputNames: string[];
  outputNames: string[];
  run(feeds: Record<string, unknown>): Promise<Record<string, OrtTensor>>;
};
type Ort = {
  env: { logLevel: string; wasm: { wasmPaths: string; numThreads: number } };
  Tensor: new (type: "float32", data: Float32Array, dims: number[]) => unknown;
  InferenceSession: { create(model: Uint8Array, options: object): Promise<OrtSession> };
};

const CACHE = "purify-cutter-v1";

/** A failure said in one plain sentence, shown as it is; any other is logged and shown as a plain line. */
class CutterError extends Error {}

async function sha256(bytes: Uint8Array<ArrayBuffer>): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * The model's bytes: from the browser's cache, or fetched and kept. Either way they are checked against the pinned
 * hash, so a damaged copy, or one from before a new pin, is fetched again.
 */
async function modelBytes(onStep?: Step): Promise<Uint8Array<ArrayBuffer>> {
  const spec = CUTTER_FILES[CUTTER_MODEL]!;
  const at = `${CUTTER_BASE}/${CUTTER_MODEL}`;
  let cache: Cache | null = null;
  try {
    cache = await caches.open(CACHE);
    const kept = await cache.match(at);
    if (kept) {
      const bytes = new Uint8Array(await kept.arrayBuffer());
      if ((await sha256(bytes)) === spec.sha256) return bytes;
      await cache.delete(at);
    }
  } catch {
    cache = null;
  }
  const res = await fetch(at);
  if (!res.ok || !res.body) throw new CutterError(res.status === 403 ? "Sign in to the admin to use the cutter." : "The cutter could not be fetched. Try again.");
  const reader = res.body.getReader();
  const parts: Uint8Array[] = [];
  let got = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    parts.push(value);
    got += value.byteLength;
    onStep?.({ stage: "fetching", share: Math.min(1, got / spec.bytes) });
  }
  const bytes = new Uint8Array(got);
  let offset = 0;
  for (const p of parts) {
    bytes.set(p, offset);
    offset += p.byteLength;
  }
  if ((await sha256(bytes)) !== spec.sha256) throw new CutterError("The cutter did not arrive whole. Try again.");
  try {
    await cache?.put(at, new Response(bytes.slice(), { headers: { "content-type": spec.type } }));
  } catch {
    /* the cache is full or refused: the next cut fetches it again */
  }
  return bytes;
}

let session: Promise<{ ort: Ort; run: OrtSession }> | null = null;

/** The runtime and the model, ready: once per page, shared by every cut. */
function ready(onStep?: Step) {
  session ??= (async () => {
    let ort: Ort;
    try {
      ort = (await import(/* webpackIgnore: true */ /* turbopackIgnore: true */ `${CUTTER_BASE}/${CUTTER_ENTRY}`)) as Ort;
    } catch (e) {
      console.error("cutter: the runtime did not load", e);
      throw new CutterError("The cutter could not be fetched. Try again.");
    }
    ort.env.wasm.wasmPaths = `${CUTTER_BASE}/`;
    // One thread: more need a page isolated from every other origin, which the admin is not.
    ort.env.wasm.numThreads = 1;
    // Errors only: the model's setup otherwise fills the console with notes on steps it skips.
    ort.env.logLevel = "error";
    const bytes = await modelBytes(onStep);
    try {
      const run = await ort.InferenceSession.create(bytes, { executionProviders: ["wasm"], logSeverityLevel: 3 });
      return { ort, run };
    } catch (e) {
      console.error("cutter: the model did not start", e);
      throw new CutterError("The cutter could not start in this browser. Try again, or close other tabs first.");
    }
  })().catch((e: unknown) => {
    session = null;
    throw e;
  });
  return session;
}

function context(canvas: OffscreenCanvas): OffscreenCanvasRenderingContext2D {
  const g = canvas.getContext("2d", { willReadFrequently: true });
  if (!g) throw new CutterError("This browser cannot draw the cut-out.");
  return g;
}

/** A photo's cut-out: the piece kept, the background clear, at the photo's own size, as a PNG. */
export async function cutOut(photo: Blob, onStep?: Step): Promise<Blob> {
  const { ort, run } = await ready(onStep);
  onStep?.({ stage: "cutting" });
  const image = await createImageBitmap(photo).catch(() => {
    throw new CutterError("That photo could not be read.");
  });
  try {
    return await cutImage(ort, run, image);
  } finally {
    image.close();
  }
}

async function cutImage(ort: Ort, run: OrtSession, image: ImageBitmap): Promise<Blob> {
  const n = CUTTER_SIZE;
  const square = new OffscreenCanvas(n, n);
  const sg = context(square);
  sg.drawImage(image, 0, 0, n, n);
  const input = toModelInput(sg.getImageData(0, 0, n, n).data, n);
  const out = await run.run({ [run.inputNames[0]!]: new ort.Tensor("float32", input, [1, 3, n, n]) });
  const scores = out[run.outputNames[run.outputNames.length - 1]!]!.data;

  // The mask at the model's size, drawn up to the photo's own (the browser smooths it as it scales).
  const mask = new OffscreenCanvas(n, n);
  const mg = context(mask);
  const md = mg.createImageData(n, n);
  md.data.set(maskToAlpha(scores, n));
  mg.putImageData(md, 0, 0);
  const w = image.width;
  const h = image.height;
  const sized = new OffscreenCanvas(w, h);
  const zg = context(sized);
  zg.drawImage(mask, 0, 0, w, h);
  const alpha = zg.getImageData(0, 0, w, h).data;

  const full = new OffscreenCanvas(w, h);
  const fg = context(full);
  fg.drawImage(image, 0, 0);
  const px = fg.getImageData(0, 0, w, h);
  applyAlpha(px.data, alpha, backgroundOf(px.data, alpha));
  // A clean, feathered edge (his word, 2026-12-18), after the colours are freed of the old ground.
  featherAlpha(px.data, w, h, featherRadius(w, h));
  fg.putImageData(px, 0, 0);
  return full.convertToBlob({ type: "image/png" });
}

/** Remove background: from a photo in our storage to its cut-out in our storage (the photo stays for Undo). */
export async function cutAndStore(photoUrl: string, onStep?: Step): Promise<{ url: string } | { error: string }> {
  try {
    const got = await fetch(photoUrl);
    if (!got.ok) return { error: "That photo could not be read." };
    const png = await cutOut(await got.blob(), onStep);
    const body = new FormData();
    body.append("file", new File([png], "cutout.png", { type: "image/png" }));
    const res = await fetch("/api/admin/shop/media", { method: "POST", body });
    const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
    if (!res.ok || !data.url) return { error: data.error ?? `The cut-out did not save (${res.status}).` };
    return { url: data.url };
  } catch (e) {
    if (e instanceof CutterError) return { error: e.message };
    console.error("cutter: the cut failed", e);
    return { error: "The cut-out did not work. Try again." };
  }
}

/** What the cut is doing, in a line: the first one fetches the cutter. */
export function cutterLine(step: CutterStep | null): string {
  if (!step) return "";
  return step.stage === "fetching" ? `Getting the cutter ready, once · ${Math.round(step.share * 100)}%` : "Cutting out";
}

/**
 * A photo's background removed in the browser alone, as an address of its own (nothing stored until the maker's
 * Save), its progress said as it goes; a refusal thrown in a sentence. The bundle photo and the size chart share it.
 */
export async function cutToAddress(url: string, onStep: (line: string) => void): Promise<string> {
  const got = await fetch(url);
  if (!got.ok) throw new Error("That photo could not be read.");
  const png = await cutOut(await got.blob(), (step) => onStep(cutterLine(step)));
  return URL.createObjectURL(png);
}
