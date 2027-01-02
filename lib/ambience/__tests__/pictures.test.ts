// Each ambience sound's picture (N36, his "anbience design could be revamped and more ambience
// should be added and old ambience redesigned", and his tap of January 1, 2027: new pictures).
// A painting for each, and for the wooden board a color plate made on Mount Athos, each public
// domain or CC0 and read on its own page, never made by a model; cut once and carried by the apps
// in two sizes, so the sheet has them with no signal; its own color under it until it paints;
// recorded in docs/licensing/AMBIENCE_PICTURES.md, and named on the credits page where its page asks.

import fs from "node:fs";
import path from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import { ALL_SOUNDS, AMBIENCE_TRACKS, PICTURE_SIZE, SMALL_PICTURE_SIZE } from "@/lib/ambience/ambience";

/** A lossy WebP's size, read from its first frame. */
function webpSize(buf: Buffer): { width: number; height: number } | null {
  if (buf.toString("latin1", 0, 4) !== "RIFF" || buf.toString("latin1", 8, 16) !== "WEBPVP8 ") return null;
  return { width: buf.readUInt16LE(26) & 0x3fff, height: buf.readUInt16LE(28) & 0x3fff };
}

const file = (src: string) => fs.readFileSync(path.join("public", src));

describe("each ambience sound's picture (N36)", () => {
  it("is one cut in two sizes, the stage's and the row's, light enough to ride in the apps", () => {
    let total = 0;
    for (const { id, picture } of ALL_SOUNDS) {
      expect(picture.src, id).toBe(`/audio/ambience/art/${id}.webp`);
      expect(picture.small, id).toBe(`/audio/ambience/art/${id}.small.webp`);
      expect(webpSize(file(picture.src)), id).toEqual(PICTURE_SIZE);
      expect(webpSize(file(picture.small)), id).toEqual(SMALL_PICTURE_SIZE);
      expect(file(picture.src).length, id).toBeLessThan(190_000);
      expect(file(picture.small).length, id).toBeLessThan(20_000);
      total += file(picture.src).length + file(picture.small).length;
    }
    // Ten in both sizes: about a megabyte of a bundle with an 85 MB ceiling (lib/build/exportSize.ts).
    expect(total).toBeLessThan(1_200_000);
  });

  it("is public domain or CC0, read on the picture's own page", () => {
    for (const { id, picture: p } of ALL_SOUNDS) {
      expect(["Public domain", "CC0"], id).toContain(p.license);
      expect(p.work.length, id).toBeGreaterThan(10);
      expect(p.artist.length, id).toBeGreaterThan(5);
      if (p.evidenceUrl.startsWith("https://commons.wikimedia.org/wiki/File:")) {
        expect(decodeURIComponent(p.evidenceUrl.replace(/_/g, " ")), id).toContain(p.source);
      } else {
        // The one that came from no page of Commons: the museum's own.
        expect(id).toBe("board");
        expect(p.evidenceUrl).toMatch(/^https:\/\/collections\.albert-kahn\.hauts-de-seine\.fr\/document\//);
      }
    }
  });

  it("is its own: ten sounds, ten pictures, and none of the six photographs from before", () => {
    expect(new Set(ALL_SOUNDS.map((t) => t.picture.evidenceUrl)).size).toBe(ALL_SOUNDS.length);
    expect(fs.readdirSync("public/audio/ambience").filter((f) => /\.(jpe?g|png)$/i.test(f) || f === "stage")).toEqual([]);
  });

  it("says its color, and where the eye belongs in it", () => {
    for (const { id, picture: p } of ALL_SOUNDS) {
      expect(p.ground, id).toMatch(/^#[0-9a-f]{6}$/);
      expect(p.focus ?? 50, id).toBeGreaterThanOrEqual(0);
      expect(p.focus ?? 50, id).toBeLessThanOrEqual(100);
      // Beside another it shows half its width: past these it would have to show what is not there.
      expect(p.beside ?? 50, id).toBeGreaterThanOrEqual(25);
      expect(p.beside ?? 50, id).toBeLessThanOrEqual(75);
    }
  });

  it("is recorded in docs/licensing/AMBIENCE_PICTURES.md, with its maker and its page", () => {
    const doc = fs.readFileSync("docs/licensing/AMBIENCE_PICTURES.md", "utf8");
    for (const { id, picture: p } of ALL_SOUNDS) {
      const row = doc.split("\n").find((line) => line.includes(`| \`${id}.webp\` |`));
      expect(row, id).toBeDefined();
      for (const said of [p.artist, p.evidenceUrl, p.license]) expect(row, `${id}: ${said}`).toContain(said);
    }
  });
});

describe("the one picture whose page asks that its maker be named", () => {
  afterEach(() => {
    vi.doUnmock("@/lib/build/testBuild");
    vi.resetModules();
  });

  it("is on the credits page with CC0's own deed, in a build that has its sound", async () => {
    vi.resetModules();
    vi.doMock("@/lib/build/testBuild", () => ({ TEST_BUILD: true }));
    const { creditFor, deedOf, photoCredits } = await import("@/lib/credits/photos");
    const board = ALL_SOUNDS.find((t) => t.id === "board")!.picture;
    const credit = creditFor(board.src);
    expect(credit).toMatchObject({ licence: "CC0", source: board.evidenceUrl, kind: "photograph" });
    // The title as the museum writes it, whole, and its author (the museum's own terms).
    expect(credit?.work).toContain("Mont Athos, Dochiariou, Gong pour appeler les moines aux Offices");
    expect(credit?.photographer).toContain("Stéphane Passet");
    expect(deedOf("CC0")).toBe("https://creativecommons.org/publicdomain/zero/1.0/");
    expect(photoCredits().filter((c) => c.file.startsWith("/audio/")).map((c) => c.file)).toEqual([board.src]);
  });

  it("is on no reader's credits page before the sound is a reader's", async () => {
    const { photoCredits } = await import("@/lib/credits/photos");
    expect(photoCredits().some((c) => c.file.startsWith("/audio/"))).toBe(false);
  });
});

describe("the four new sounds", () => {
  it("wait for him to hear them: a test build has all ten, and a reader the six", () => {
    expect(ALL_SOUNDS.map((t) => t.id)).toEqual(["bell", "peal", "board", "fire", "night", "rain", "stream", "sea", "wind", "birds"]);
    expect(ALL_SOUNDS.filter((t) => t.waits).map((t) => t.id)).toEqual(["board", "fire", "night", "stream"]);
    expect(AMBIENCE_TRACKS.map((t) => t.id)).toEqual(["bell", "peal", "rain", "sea", "wind", "birds"]);
  });
});
