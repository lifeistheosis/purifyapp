import fs from "node:fs";
import path from "node:path";

import sharp from "sharp";
import { describe, expect, it } from "vitest";

import { isCarried } from "@/lib/media/carried";
import { largeOf } from "@/lib/share/largePictures";
import { LARGE_PICTURES } from "@/lib/share/largePictures.generated";
import { SITE_URL } from "@/lib/site";

/**
 * The larger copies a shared picture asks for first (2.0; his word, 2026-12-06, on shared pictures that looked
 * about 720p: "make the fix and ensure every single option and whole system pumps out high quality photos to
 * share"). Each is the same view as the picture the app draws, at more of its pixels, on the website alone
 * (scripts/share-pictures.mjs writes them and the list). The renderer places a face by points measured on the
 * small picture, so a copy cut a little to one side would put the portrait's fade, or the seal's circle,
 * beside the face: each is held to its picture here, pixel against pixel.
 */
const ROOT = path.resolve(__dirname, "..", "..", "..");
const file = (p: string) => path.join(ROOT, "public", p);

/**
 * How closely the copy, brought down to the picture's size and softened a little (another photograph's grain
 * and dust aside), follows the picture's light and dark (Pearson's r). A true cut scores 0.97 or more; one
 * moved by 2% of the picture's width, about 0.1.
 */
async function follows(small: string, large: string): Promise<number> {
  const { width, height } = await sharp(small).metadata();
  const grey = async (input: string) =>
    (await sharp(input).removeAlpha().resize(width, height, { fit: "fill" }).greyscale().blur(1.5).raw().toBuffer({ resolveWithObject: true })).data;
  const [a, b] = await Promise.all([grey(small), grey(large)]);
  let sa = 0, sb = 0, saa = 0, sbb = 0, sab = 0;
  for (let i = 0; i < a.length; i++) {
    sa += a[i];
    sb += b[i];
    saa += a[i] * a[i];
    sbb += b[i] * b[i];
    sab += a[i] * b[i];
  }
  const n = a.length;
  return (sab - (sa * sb) / n) / Math.sqrt((saa - (sa * sa) / n) * (sbb - (sb * sb) / n));
}

describe("the larger copies a shared picture asks for", () => {
  it("are asked of the website in the apps and of the page's own site on the web; none for a picture without one", () => {
    const [small, large] = Object.entries(LARGE_PICTURES)[0];
    expect(largeOf(small, false)).toBe(large);
    expect(largeOf(`${SITE_URL}${small}`, true)).toBe(isCarried(large) ? large : `${SITE_URL}${large}`);
    expect(largeOf(`${small}?v=2`, false)).toBe(large);
    expect(largeOf("/saints/icons/abraham-of-smolensk.jpg", false)).toBeNull();
    expect(largeOf(`https://example.com${small}`, false)).toBeNull();
  });

  it("start with the ten Fathers whose cover is their page's own picture made smaller", () => {
    for (const slug of ["theotokos", "john-chrysostom", "basil-the-great", "gregory-theologian", "nicholas-the-wonderworker"]) {
      expect(LARGE_PICTURES[`/covers/authors/${slug}.v1.jpg`], slug).toBe(`/covers/saints/${slug}.v1.jpg`);
    }
  });

  it("each stand on the website beside their picture: a quarter larger at least, the same shape and the same view", async () => {
    for (const [small, large] of Object.entries(LARGE_PICTURES)) {
      expect(fs.existsSync(file(small)), small).toBe(true);
      expect(fs.existsSync(file(large)), large).toBe(true);
      // Never in the apps' bundle: public/covers/ is set aside from the export (lib/media/streamed.ts).
      expect(large.startsWith("/covers/"), large).toBe(true);
      const [a, b] = await Promise.all([sharp(file(small)).metadata(), sharp(file(large)).metadata()]);
      expect(b.width!, large).toBeGreaterThanOrEqual(a.width! * 1.25);
      expect(Math.abs(b.width! / b.height! - a.width! / a.height!), large).toBeLessThan(0.005);
      expect(await follows(file(small), file(large)), `${large} against ${small}`).toBeGreaterThanOrEqual(0.95);
    }
  });

  it("are listed, every one the website keeps for this: none made and never asked for", () => {
    const dir = file("/covers/share");
    const made = (d: string): string[] =>
      fs.existsSync(d)
        ? fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? made(path.join(d, e.name)) : e.name.endsWith(".jpg") ? [path.join(d, e.name)] : []))
        : [];
    const listed = new Set(Object.values(LARGE_PICTURES));
    for (const f of made(dir)) {
      const at = `/${path.relative(file("/"), f).split(path.sep).join("/")}`;
      expect(listed.has(at), `${at} is on the website and no picture asks for it`).toBe(true);
    }
  });
});
