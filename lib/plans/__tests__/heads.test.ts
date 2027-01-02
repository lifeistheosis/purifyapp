// The saint's whole head, wherever a plan's picture is cut (the checker's find 6 on Android 123: on a tablet and on a phone's
// side two plans cut the face at the mouth; in truth nearly all did, and on a phone the crowns of David and Solomon).
//
// Arithmetic on the pictures as they are: what an `object-position` shows of a picture that covers its frame.

import fs from "node:fs";
import path from "node:path";

import sharp from "sharp";
import { describe, expect, it } from "vitest";

import { planCover } from "@/lib/plans/cover";
import { HEADS, LEAF, headCut, shows } from "@/lib/plans/heads";
import { READING_PLANS } from "@/lib/plans/plans";

const fileOf = (src: string) => new URL(src, "https://purifyapp.net").pathname;
const nameOf = (src: string) => fileOf(src).split("/").pop()!;

/** What shows of a picture held so in a frame: its left, top, right and foot, in shares of the picture. */
function window(src: string, cut: string, frame: number) {
  const { w, h } = shows(HEADS[nameOf(src)].ratio, frame);
  const [x, y] = cut.split(" ").map((v) => parseFloat(v) / 100);
  return [x * (1 - w), y * (1 - h), x * (1 - w) + w, y * (1 - h) + h];
}

describe("a plan's picture", () => {
  it("has its head measured, for every plan there is, on a picture of the size written down", async () => {
    for (const plan of READING_PLANS) {
      const { src } = planCover(plan);
      const head = HEADS[nameOf(src)];
      expect(head, `${plan.id}: ${src}`).toBeDefined();
      const file = path.join(process.cwd(), "public", fileOf(src));
      expect(fs.existsSync(file), file).toBe(true);
      const { width, height } = await sharp(file).metadata();
      expect(head.ratio, src).toBeCloseTo(width! / height!, 2);
    }
  });

  it("shows the whole head beside its name, on its tile, and over the words of the largest letters", () => {
    for (const [file, { box }] of Object.entries(HEADS)) {
      // The leaf; a leaf made longer by its words; a square.
      for (const frame of [LEAF, 0.6, 1]) {
        const [left, top, right, foot] = window(file, headCut(file).objectPosition, frame);
        const said = `${file} at ${frame.toFixed(2)}`;
        // A hundredth of the picture is a pixel or two of it on a phone: the halo's own edge.
        expect(left, `${said}, left`).toBeLessThanOrEqual(box[0] + 0.011);
        expect(top, `${said}, top`).toBeLessThanOrEqual(box[1]);
        expect(right, `${said}, right`).toBeGreaterThanOrEqual(box[2] - 0.011);
        expect(foot, `${said}, foot`).toBeGreaterThanOrEqual(box[3]);
      }
    }
  });

  it("is held in those frames alone: the leaf, and a square on the tile", () => {
    const css = fs.readFileSync(path.join(process.cwd(), "components/plans/plans.css"), "utf8");
    expect(css).toMatch(/\.pl-picture \{[^}]*aspect-ratio: 2 \/ 3;/);
    expect(css).toMatch(/\.pl-tile-picture \{[^}]*aspect-ratio: 1;/);
  });

  it("with no row of its own is held in the middle, from its top", () => {
    expect(headCut("/covers/somebody.v1.jpg")).toEqual({ objectPosition: "50% 0%" });
    expect(headCut("https://purifyapp.net/covers/john.v1.jpg?v=2")).toEqual({ objectPosition: "100% 0%" });
  });
});
