import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { TILE_PREVIEWS } from "../tilePreviews.generated";

// Discover's tiles, and the older pictures Theology and Community still draw,
// show a tiny blurred preview until their picture loads (1.8). The table is written by scripts/tile-previews.mjs; this fails when a
// picture is added or changed and the table was not written again.

const FOLDERS = ["/art", "/discover/tiles"];

describe("the tile previews", () => {
  it("has one for every tile picture, made from the picture as it is now", () => {
    const files = FOLDERS.flatMap((folder) => fs.readdirSync(path.join(process.cwd(), "public", folder)).filter((f) => f.endsWith(".webp")).map((f) => `${folder}/${f}`)).sort();
    expect(Object.keys(TILE_PREVIEWS).sort(), "run: node scripts/tile-previews.mjs").toEqual(files);
    for (const f of files) {
      const of = crypto.createHash("sha1").update(fs.readFileSync(path.join(process.cwd(), "public", f))).digest("hex").slice(0, 12);
      expect(TILE_PREVIEWS[f].of, `${f} changed: run node scripts/tile-previews.mjs`).toBe(of);
    }
  });

  it("keeps each preview small enough to carry inline", () => {
    for (const [file, { src }] of Object.entries(TILE_PREVIEWS)) {
      expect(src.startsWith("data:image/webp;base64,"), file).toBe(true);
      expect(src.length, file).toBeLessThan(600);
    }
  });
});
