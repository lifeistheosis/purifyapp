// Every carried picture mended in 2.1 keeps the width it was mended to (docs/plans/v2.1/pictures/README.md).
//
// His word, 2026-12-28: "image shown here is low quality ensure this and the rest stays high quality". A picture is
// drawn at a phone's real pixels, about 2.8 to the point on his, and one stretched more than about 1.25 times is seen
// to be. The least width here is that rule for the largest place each is drawn; Today's two drawings are held in
// lib/today/__tests__/firstScreenPictures.test.ts.
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { describe, expect, it } from "vitest";

import { ART, DOOR_ART } from "@/lib/art/art";
import { RECUT } from "@/lib/journal/covers";
import { PRAYER_ICONS } from "@/lib/prayers/icons";
import { SEASON_PICTURES } from "@/lib/plans/season";

const file = (src: string) => path.join(process.cwd(), "public", src);
const width = async (src: string) => (await sharp(file(src)).metadata()).width!;
/** Bits for each pixel: what a dark sky needs, or it comes back in rings and blocks. */
const bits = async (src: string) => {
  const m = await sharp(file(src)).metadata();
  return (fs.statSync(file(src)).size * 8) / (m.width! * m.height!);
};

describe("a carried picture is as wide as a phone draws it", () => {
  it.each(Object.values(DOOR_ART))("the door %s, 1110 pixels on his phone", async (key) => {
    expect(await width(ART[key].avif)).toBeGreaterThanOrEqual(1024);
    expect(await bits(ART[key].avif), "saved too hard").toBeGreaterThan(0.18);
  });

  it("the Bible's front page and the Plus pages' library", async () => {
    expect(await width(ART.bible.avif)).toBeGreaterThanOrEqual(1600);
    expect(await width(ART.plus.webp)).toBeGreaterThanOrEqual(1440);
    expect(await bits(ART.plus.webp)).toBeGreaterThan(0.5);
  });

  it("Christ Pantocrator on the prayers and on Holy Week's plan, and the Theotokos on Advent's", async () => {
    expect(await width(PRAYER_ICONS["christ-pantocrator"].src)).toBeGreaterThanOrEqual(749);
    expect(await width(SEASON_PICTURES.holyweek)).toBeGreaterThanOrEqual(749);
    expect(await width(SEASON_PICTURES.nativity)).toBeGreaterThanOrEqual(456);
  });

  it("Agni Parthene's cover", async () => {
    const chant = JSON.parse(fs.readFileSync("data/chants/agni-parthene.json", "utf8")) as { cover: { src: string } };
    expect(await width(chant.cover.src)).toBeGreaterThanOrEqual(1088);
  });

  it.each(Object.values(RECUT))("the saint's page of %s, 548 pixels", async (name) => {
    expect(await width(`/saints/icons/${name}`)).toBeGreaterThanOrEqual(450);
  });
});
