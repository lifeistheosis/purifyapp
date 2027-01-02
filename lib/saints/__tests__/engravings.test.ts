// An old engraving is printed on the look's own paper (components/today/engraved.css). An icon never is: laid there, its
// colors go grey.

import { existsSync } from "node:fs";
import { join } from "node:path";

import sharp from "sharp";
import { describe, expect, it } from "vitest";

import { isEngraving } from "@/lib/saints/engravings";
import { SAINTS } from "@/lib/saints/saints";

const engraved = [...new Set(SAINTS.flatMap((s) => (s.iconUrl && isEngraving(s.iconUrl) ? [s.iconUrl] : [])))];

/** How much color a picture holds, 0 to 1. */
async function color(src: string): Promise<number> {
  const { data } = await sharp(join("public", src)).resize(60, 80, { fit: "fill" }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  let sum = 0;
  for (let i = 0; i < data.length; i += 3) {
    const most = Math.max(data[i], data[i + 1], data[i + 2]);
    sum += most ? (most - Math.min(data[i], data[i + 1], data[i + 2])) / most : 0;
  }
  return sum / (data.length / 3);
}

describe("the saints in an old engraving", () => {
  it("are each a print in black, with no color in it", async () => {
    expect(engraved.length).toBeGreaterThan(0);
    for (const src of engraved) {
      expect(existsSync(join("public", src)), src).toBe(true);
      expect(await color(src), src).toBeLessThan(0.05);
    }
  });

  it("are known by their file, so a saint who is given an icon is one no more", () => {
    for (const src of ["/saints/icons/prophet-malachi.v3.jpg", "/saints/icons/xenia-of-rome.v3.jpg", "/saints/icons/euthymius-the-great.v2.jpg"]) {
      expect(isEngraving(src), src).toBe(false);
    }
    expect(isEngraving("https://purifyapp.net/saints/icons/euthymius-the-great.jpg")).toBe(true);
  });
});
