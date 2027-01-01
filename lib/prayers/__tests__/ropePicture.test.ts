// The rope's pictures are read into their pixels away from the page's own thread. A canvas that is given an <img> reads
// the picture as it first draws it, on that thread: on a phone six times slower than this computer the rope's page
// stood still for 0.7 of a second as it opened (the fixes, January 2027).
import { readFileSync } from "node:fs";

import { afterEach, describe, expect, it, vi } from "vitest";

import { letGo, ropePicture } from "@/lib/prayers/ropePicture";

const source = (file: string) => readFileSync(`components/prayers/${file}.tsx`, "utf8");

afterEach(() => vi.unstubAllGlobals());

describe("a picture of the rope", () => {
  it("is read into its pixels once, as it is loaded, and given back when the view goes", async () => {
    const bitmap = { width: 2, height: 2, close: vi.fn() };
    const made = vi.fn(async () => bitmap);
    const image = vi.fn();
    vi.stubGlobal("fetch", async (src: string) => new Response(`bytes of ${src}`));
    vi.stubGlobal("createImageBitmap", made);
    vi.stubGlobal("Image", image);
    const picture = await ropePicture("/art/rope/black-wool/arc/dark.webp");
    expect(picture).toBe(bitmap);
    expect(made).toHaveBeenCalledTimes(1);
    expect(image).not.toHaveBeenCalled();
    letGo(picture);
    expect(bitmap.close).toHaveBeenCalledTimes(1);
  });

  it("is an <img> where the browser has no bitmap to give, and a file that did not come is said", async () => {
    vi.stubGlobal("createImageBitmap", undefined);
    vi.stubGlobal(
      "Image",
      class {
        src = "";
        decode = async () => {};
      },
    );
    const picture = await ropePicture("/a.webp");
    expect(picture).toMatchObject({ src: "/a.webp" });
    expect(() => letGo(picture)).not.toThrow();
    vi.stubGlobal("createImageBitmap", async () => ({}));
    vi.stubGlobal("fetch", async () => new Response("", { status: 404 }));
    await expect(ropePicture("/b.webp")).rejects.toThrow("/b.webp: 404");
  });

  it("is softened where it is drawn at less than its size, as an <img> was", () => {
    expect(source("PrayerRope")).toContain('g.imageSmoothingQuality = dpr < 1.5 ? "medium" : "low";');
  });

  it("is loaded this way by both views, and let go by both", () => {
    for (const view of ["PrayerRope", "RopeUpClose"]) {
      expect(source(view), view).toContain("ropePicture(");
      expect(source(view), view).not.toMatch(/new Image\(|HTMLImageElement/);
      expect(source(view).match(/\.forEach\(letGo\)/g), view).toHaveLength(2);
    }
  });
});
