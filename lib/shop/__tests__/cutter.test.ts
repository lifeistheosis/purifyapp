import { afterEach, describe, expect, it, vi } from "vitest";

import { CUTTER_BASE, CUTTER_ENTRY, CUTTER_FILES, CUTTER_MODEL, CUTTER_SIZE } from "@/lib/shop/cutterFiles";
import { applyAlpha, backgroundOf, maskToAlpha, toModelInput } from "@/lib/shop/cutterMath";
import { OUR_PHOTOS_BUCKET, ourPhotoPath } from "@/lib/shop/ourPhoto";
import { SHOP_MEDIA_BUCKET } from "@/lib/shop/shopMedia";

// Remove background, free and in his own browser (his word, 2026-12-12: "no. i need a fully free local model").
// Held here: the files are pinned and named once, the arithmetic reads a photo as the model was taught, a cut-out
// stands clean on a dark ground, only our own photos are cut, and the route hands on nothing it was not told to.

describe("the cutter's files", () => {
  it("are pinned: a fixed version, a SHA-256 and a size for each, on the publishers' own hosts", () => {
    for (const [name, f] of Object.entries(CUTTER_FILES)) {
      expect(f.sha256, name).toMatch(/^[0-9a-f]{64}$/);
      expect(f.bytes, name).toBeGreaterThan(0);
      expect(f.from, name).toMatch(/^https:\/\/(cdn\.jsdelivr\.net\/npm\/onnxruntime-web@\d+\.\d+\.\d+\/|huggingface\.co\/[^/]+\/[^/]+\/resolve\/[0-9a-f]{40}\/)/);
    }
    expect(CUTTER_FILES[CUTTER_ENTRY]).toBeDefined();
    expect(CUTTER_FILES[CUTTER_MODEL]).toBeDefined();
    expect(CUTTER_SIZE).toBe(512);
    expect(CUTTER_BASE).toBe("/api/admin/shop/cutter");
  });
});

describe("the cutter's arithmetic", () => {
  it("reads a photo normalised as the model was taught, plane by plane", () => {
    const px = new Uint8ClampedArray([255, 0, 128, 255]);
    const input = toModelInput(px, 1);
    expect(input[0]).toBeCloseTo((1 - 0.485) / 0.229, 5);
    expect(input[1]).toBeCloseTo((0 - 0.456) / 0.224, 5);
    expect(input[2]).toBeCloseTo((128 / 255 - 0.406) / 0.225, 5);
  });

  it("turns the model's scores into how surely each pixel is the piece", () => {
    const alpha = maskToAlpha([-20, 0, 20], 1);
    expect(alpha[3]).toBe(0);
    const three = maskToAlpha(new Float32Array([-20, 0, 20, 5]), 2);
    expect([three[3], three[7], three[11]]).toEqual([0, 128, 255]);
  });

  it("finds the background in what the mask clears, white when it clears nothing", () => {
    const px = new Uint8ClampedArray([250, 250, 250, 255, 10, 20, 30, 255]);
    const mask = new Uint8ClampedArray([0, 0, 0, 0, 0, 0, 0, 255]);
    expect(backgroundOf(px, mask)).toEqual([250, 250, 250]);
    expect(backgroundOf(px, new Uint8ClampedArray([0, 0, 0, 255, 0, 0, 0, 255]))).toEqual([255, 255, 255]);
  });

  it("takes a white background back out of a half-kept edge, so no white rim shows on the shop's dark ground", () => {
    // A dark red edge pixel half on white is seen as the mix of the two; the mask's half alpha gives back the red.
    const red = [120, 20, 20];
    const seen = red.map((c) => Math.round(0.5 * c + 0.5 * 255));
    const px = new Uint8ClampedArray([...seen, 255]);
    applyAlpha(px, new Uint8ClampedArray([0, 0, 0, 128]), [255, 255, 255]);
    expect(px[3]).toBe(128);
    for (let c = 0; c < 3; c++) expect(Math.abs(px[c]! - red[c]!)).toBeLessThanOrEqual(3);
  });
});

describe("only our own photos are cut", () => {
  const SUPABASE = "https://abcdefgh.supabase.co";
  const OURS = `${SUPABASE}/storage/v1/object/public/shop-media/products/1765500000000-ab12c-cross.jpg`;

  it("reads the bucket the photos are stored in", () => {
    expect(OUR_PHOTOS_BUCKET).toBe(SHOP_MEDIA_BUCKET);
  });

  it("knows a photo in our photos' bucket, and refuses any other address", () => {
    expect(ourPhotoPath(OURS, SUPABASE)).toBe("products/1765500000000-ab12c-cross.jpg");
    expect(ourPhotoPath(OURS, undefined)).toBeNull();
    expect(ourPhotoPath(OURS.replace("https:", "http:"), SUPABASE)).toBeNull();
    expect(ourPhotoPath("https://img.kwcdn.com/product/fancy/a.jpg", SUPABASE)).toBeNull();
    expect(ourPhotoPath(OURS.replace("/shop-media/", "/shop-video/"), SUPABASE)).toBeNull();
    expect(ourPhotoPath(`${SUPABASE}/storage/v1/object/public/shop-media/products/%2e%2e%2fsecret`, SUPABASE)).toBeNull();
    expect(ourPhotoPath(`${OURS}?download=1`, SUPABASE)).toBeNull();
  });
});

vi.mock("@/lib/admin/access", () => ({ getAdminUser: vi.fn(async () => null) }));

describe("the cutter's route", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });
  const call = async (file: string) => {
    const { GET } = await import("@/app/api/admin/shop/cutter/[file]/route");
    return GET(new Request(`http://localhost${CUTTER_BASE}/${file}`), { params: Promise.resolve({ file }) });
  };

  it("hands on only the cutter's own files, and only to the admin", async () => {
    vi.stubEnv("NODE_ENV", "production");
    expect((await call("secrets.txt")).status).toBe(404);
    expect((await call("constructor")).status).toBe(404);
    expect((await call(CUTTER_ENTRY)).status).toBe(403);
  });

  it("refuses runtime code that does not match its pinned hash", async () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubGlobal("fetch", vi.fn(async () => new Response("export const evil = 1;", { status: 200 })));
    const res = await call("ort-wasm-simd-threaded.mjs");
    expect(res.status).toBe(502);
    expect(((await res.json()) as { error: string }).error).toMatch(/did not match/);
  });

  it("says plainly when a file could not be fetched, whether the fetch failed or broke off", async () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubGlobal("fetch", vi.fn(async () => Promise.reject(new Error("offline"))));
    expect((await call("ort-wasm-simd-threaded.mjs")).status).toBe(502);
    expect((await call("birefnet-lite-512-fp16.onnx")).status).toBe(502);
    const broken = new ReadableStream({ start: (c) => c.error(new Error("cut off")) });
    vi.stubGlobal("fetch", vi.fn(async () => new Response(broken, { status: 200 })));
    const res = await call("ort-wasm-simd-threaded.mjs");
    expect(res.status).toBe(502);
    expect(((await res.json()) as { error: string }).error).toMatch(/could not be fetched/);
  });
});
