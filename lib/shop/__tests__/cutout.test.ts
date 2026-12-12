import { describe, expect, it } from "vitest";

import { CUTOUT_ENDPOINT, cutOut, ourPhotoPath } from "@/lib/shop/cutout";
import { OUR_PHOTOS_BUCKET } from "@/lib/shop/ourPhoto";
import { SHOP_MEDIA_BUCKET } from "@/lib/shop/shopMedia";

// Remove background on the import card (his word and pick, 2026-12-12: "paid service"). Two things are held here:
// only a photo in our own storage is ever cut (a seller's photo still on the seller's server would come in without
// his claim that resellers may use it), and every answer of the service reads in his words, never as a crash.

const SUPABASE = "https://abcdefgh.supabase.co";
const OURS = `${SUPABASE}/storage/v1/object/public/shop-media/products/1765500000000-ab12c-cross.jpg`;

describe("ourPhotoPath", () => {
  it("reads the bucket the photos are stored in", () => {
    expect(OUR_PHOTOS_BUCKET).toBe(SHOP_MEDIA_BUCKET);
  });

  it("knows a photo in our photos' bucket", () => {
    expect(ourPhotoPath(OURS, SUPABASE)).toBe("products/1765500000000-ab12c-cross.jpg");
  });

  it("refuses any other address", () => {
    expect(ourPhotoPath(OURS, undefined)).toBeNull();
    expect(ourPhotoPath(OURS.replace("https:", "http:"), SUPABASE)).toBeNull();
    expect(ourPhotoPath("https://img.kwcdn.com/product/fancy/a.jpg", SUPABASE)).toBeNull();
    expect(ourPhotoPath(OURS.replace("/shop-media/", "/shop-video/"), SUPABASE)).toBeNull();
    expect(ourPhotoPath(`${SUPABASE}/storage/v1/object/public/shop-media/other/a.jpg`, SUPABASE)).toBeNull();
    expect(ourPhotoPath(`${SUPABASE}/storage/v1/object/public/shop-media/products/%2e%2e%2fsecret`, SUPABASE)).toBeNull();
    expect(ourPhotoPath(`${OURS}?download=1`, SUPABASE)).toBeNull();
    expect(ourPhotoPath("not a url", SUPABASE)).toBeNull();
  });
});

const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 1, 2, 3]).buffer;
const photo = new Uint8Array([0xff, 0xd8, 0xff, 9, 9]).buffer;

describe("cutOut", () => {
  it("sends the photo with the key and hands back the cut-out", async () => {
    let seen: { url: string; init: RequestInit } | null = null;
    const fetcher = (async (url: string, init: RequestInit) => {
      seen = { url, init };
      return new Response(png, { status: 200, headers: { "content-type": "image/png" } });
    }) as unknown as typeof fetch;
    const out = await cutOut(photo, "image/jpeg", "live_key", fetcher);
    expect("bytes" in out && out.bytes.byteLength).toBe(png.byteLength);
    expect("sandbox" in out && out.sandbox).toBe(false);
    expect(seen!.url).toBe(CUTOUT_ENDPOINT);
    expect(seen!.init.method).toBe("POST");
    expect((seen!.init.headers as Record<string, string>)["x-api-key"]).toBe("live_key");
    const form = seen!.init.body as FormData;
    expect(form.get("format")).toBe("png");
    expect((form.get("image_file") as Blob).size).toBe(photo.byteLength);
  });

  it("says when the key is Photoroom's test key", async () => {
    const fetcher = (async () => new Response(png, { status: 200, headers: { "content-type": "image/png" } })) as unknown as typeof fetch;
    const out = await cutOut(photo, "image/jpeg", "sandbox_abc", fetcher);
    expect("sandbox" in out && out.sandbox).toBe(true);
  });

  it("reads each refusal in his words", async () => {
    const said = async (status: number) => {
      const fetcher = (async () => new Response(JSON.stringify({ detail: "x" }), { status, headers: { "content-type": "application/json" } })) as unknown as typeof fetch;
      const out = await cutOut(photo, "image/jpeg", "k", fetcher);
      return "error" in out ? out.error : "";
    };
    expect(await said(402)).toMatch(/out of credit/);
    expect(await said(403)).toMatch(/key was refused/);
    expect(await said(429)).toMatch(/Too many/);
    expect(await said(400)).toMatch(/could not read that photo/);
    expect(await said(500)).toMatch(/did not answer \(500\)/);
  });

  it("refuses an answer that is not a picture, and a dropped line", async () => {
    const html = (async () => new Response("<html>", { status: 200, headers: { "content-type": "text/html" } })) as unknown as typeof fetch;
    const out = await cutOut(photo, "image/jpeg", "k", html);
    expect("error" in out && out.error).toMatch(/not a picture/);
    const dropped = (async () => {
      throw new TypeError("fetch failed");
    }) as unknown as typeof fetch;
    const gone = await cutOut(photo, "image/jpeg", "k", dropped);
    expect("error" in gone && gone.error).toMatch(/Could not reach/);
  });

  it("asks for the key before it sends anything", async () => {
    let called = false;
    const fetcher = (async () => {
      called = true;
      return new Response(png);
    }) as unknown as typeof fetch;
    const out = await cutOut(photo, "image/jpeg", "", fetcher);
    expect("error" in out && out.error).toMatch(/not set up yet/);
    expect(called).toBe(false);
  });
});
