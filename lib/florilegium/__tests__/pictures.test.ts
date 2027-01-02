// The Florilegium's pictures (lib/florilegium/pictures.ts): a gathering's cover is the faces of those who speak in it.
//
// What a reader would notice if this broke: a tile with no picture; a face cut in half at the edge of its frame, or a strip of
// nothing beside it; the Theotokos' icon cut so that Christ is out of it; a Father quoted by a new doctrine with the plate.

import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

import { headShape } from "@/components/florilegium/Cover";
import { bookPicture, FATHER_ICONS, FIGURE_FACES, gatheringPictures, laidIn, linePicture, NO_PICTURE, passagePicture, type SourcePicture } from "@/lib/florilegium/pictures";
import { STARTERS } from "@/lib/florilegium/starters";
import { BOOK_COVERS, FIGURES, type FigureId } from "@/lib/readAloud/covers";
import { iconRightsFor } from "@/lib/saints/iconRights";
import { COVER_FACES } from "@/lib/today/saintFaces";

import { father, gathering, keptPassage, verse } from "./made-up";

const ROOT = path.resolve(__dirname, "..", "..", "..");

/** A JPEG's width and height, off its own header. */
function jpegSize(file: string): { width: number; height: number } {
  const buf = fs.readFileSync(path.join(ROOT, "public", file));
  let i = 2;
  while (i + 9 < buf.length) {
    const marker = buf[i + 1];
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) };
    i += 2 + buf.readUInt16BE(i + 2);
  }
  throw new Error(`no size in ${file}`);
}

/** Every Father a doctrine's page quotes: each has a Gather under his words. */
function quoted(): string[] {
  const out = new Set<string>();
  const walk = (o: unknown): void => {
    if (Array.isArray(o)) return o.forEach(walk);
    if (!o || typeof o !== "object") return;
    const slug = (o as { saintSlug?: unknown }).saintSlug;
    if (typeof slug === "string") out.add(slug);
    Object.values(o).forEach(walk);
  };
  const dir = path.join(ROOT, "data/theology");
  for (const file of fs.readdirSync(dir).filter((f) => f.endsWith(".json"))) walk(JSON.parse(fs.readFileSync(path.join(dir, file), "utf8")));
  return [...out].sort();
}

const said = (slug: string) => father(slug, slug, "words", 1);

describe("who a line is from", () => {
  it("has a face for every Father the doctrines quote, but the few the app has no picture of", () => {
    const fathers = quoted();
    expect(fathers.length).toBeGreaterThanOrEqual(32);
    for (const slug of fathers) {
      const picture = linePicture(said(slug), true);
      if (NO_PICTURE.includes(slug)) expect(picture, slug).toBeNull();
      else expect(picture, slug).not.toBeNull();
    }
    for (const slug of NO_PICTURE) expect(fathers, slug).toContain(slug);
  });

  it("is his portrait where there is one, and behind it the icon the apps carry, for a reader with no signal", () => {
    for (const slug of quoted().filter((s) => COVER_FACES[s])) {
      const picture = linePicture(said(slug), true)!;
      expect(picture.src, slug).toContain("/covers/authors/");
      expect(picture.fallback, slug).toBe(FATHER_ICONS[slug]);
    }
  });

  it("names icons that are there, in the shape they have, each with its rights", () => {
    for (const [slug, icon] of Object.entries(FATHER_ICONS)) {
      const { width, height } = jpegSize(icon.src);
      expect(Math.abs(icon.shape - width / height), `${slug}: ${width} by ${height}`).toBeLessThan(0.006);
      expect(iconRightsFor(icon.src), slug).not.toBeNull();
    }
  });

  it("is the saint of its book for a verse, whose face was found on the cover itself", () => {
    for (const id of Object.keys(FIGURES) as FigureId[]) expect(FIGURE_FACES[id], id).toBeDefined();
    for (const book of Object.keys(BOOK_COVERS)) {
      const picture = bookPicture(book, true);
      if (!picture) continue;
      expect(picture.src, book).toContain("/covers/");
      expect(picture.fallback?.src, book).toBe("/sections/bible.jpg");
    }
    expect(bookPicture("john", true)?.key).toBe(bookPicture("1-john", true)?.key);
  });
});

/** Where a point of a picture falls in its frame, 0 to 1 each way. */
const inFrame = (picture: Pick<SourcePicture, "shape" | "point">, frame: number, at: readonly [number, number], zoom?: number, to?: readonly [number, number]) => {
  const box = laidIn(picture, frame, zoom, to);
  const n = (v: string) => Number.parseFloat(v) / 100;
  return { x: n(box.left) + at[0] * n(box.width), y: n(box.top) + at[1] * n(box.height), box };
};

describe("how a face is laid in a frame", () => {
  const everyone: [string, SourcePicture][] = [
    ...quoted().flatMap((s) => (linePicture(said(s), true) ? [[s, linePicture(said(s), true)!] as [string, SourcePicture]] : [])),
    ...Object.keys(BOOK_COVERS).flatMap((b) => (bookPicture(b, true) ? [[b, bookPicture(b, true)!] as [string, SourcePicture]] : [])),
    ...STARTERS.flatMap((s) => (passagePicture(s, true) ? [[s.id, passagePicture(s, true)!] as [string, SourcePicture]] : [])),
  ];
  // A tile of one, two and three; the heads; the shelf's upright covers; the small marks.
  const FRAMES: [number, number?, (readonly [number, number])?][] = [[1], [1 / 2], [1 / 3], [headShape(1).frame], [headShape(2).frame / 2], [headShape(3).frame / 3], [0.8], [1, 1.5, [0.5, 0.45]], [1, 1.25, [0.5, 0.45]]];

  it("fills the frame, with no strip of nothing at any edge", () => {
    for (const [who, p] of everyone) {
      for (const shaped of [p, ...(p.fallback ? [p.fallback] : [])]) {
        for (const [frame, zoom, at] of FRAMES) {
          const box = laidIn(shaped, frame, zoom, at);
          const n = (v: string) => Number.parseFloat(v);
          const where = `${who} in ${frame.toFixed(2)}`;
          expect(n(box.left), where).toBeLessThanOrEqual(0);
          expect(n(box.top), where).toBeLessThanOrEqual(0);
          expect(n(box.left) + n(box.width), where).toBeGreaterThanOrEqual(99.98);
          expect(n(box.top) + n(box.height), where).toBeGreaterThanOrEqual(99.98);
        }
      }
    }
  });

  it("keeps the face in the picture, well away from its edges", () => {
    for (const [who, p] of everyone) {
      for (const [frame, zoom, at] of FRAMES) {
        const { x, y } = inFrame(p, frame, p.point, zoom, at);
        const where = `${who} in ${frame.toFixed(2)}: ${x.toFixed(2)}, ${y.toFixed(2)}`;
        expect(x, where).toBeGreaterThan(0.2);
        expect(x, where).toBeLessThan(0.8);
        expect(y, where).toBeGreaterThan(0.1);
        expect(y, where).toBeLessThan(0.65);
      }
    }
  });

  it("holds both faces of the Theotokos' icon, hers and her Son's, in every frame it has", () => {
    const icon = passagePicture(STARTERS.find((s) => s.picture === "theotokos")!, true)!;
    // Read off the icon on a grid: from His hair to her cheek, and from her brow to His chin.
    for (const [frame] of FRAMES.slice(0, 7)) {
      for (const corner of [[0.2, 0.24], [0.68, 0.24], [0.2, 0.6], [0.68, 0.6]] as const) {
        const { x, y } = inFrame(icon, frame, corner);
        const where = `${frame.toFixed(2)}: ${x.toFixed(2)}, ${y.toFixed(2)}`;
        // In a third of a tile the cloak's far edge may go; both faces may not.
        const room = frame < 0.5 ? 0.17 : 0;
        expect(x, where).toBeGreaterThanOrEqual(0 - room);
        expect(x, where).toBeLessThanOrEqual(1 + room);
        expect(y, where).toBeGreaterThanOrEqual(0);
        expect(y, where).toBeLessThanOrEqual(1);
      }
    }
  });
});

describe("a gathering's cover", () => {
  const voices = (...items: Parameters<typeof gathering>[2]) => gatheringPictures(gathering("g", "G", items), true).map((p) => p.key);

  it("is the voices in the order they were gathered, each once, and three at the most", () => {
    const [a, b, c, d] = ["john-chrysostom", "athanasius-the-great", "basil-the-great", "ignatius-of-antioch"];
    // The newest stands first in a gathering, so the last of the list is the first that was gathered.
    expect(voices(said(b), said(a), said(a))).toEqual([`father:${a}`, `father:${b}`]);
    expect(voices(said(d), said(c), said(b), said(a))).toEqual([`father:${a}`, `father:${b}`, `father:${c}`]);
  });

  it("does not change while lines are added to a full one", () => {
    const first = [said("basil-the-great"), verse(5), said("john-chrysostom")];
    expect(voices(said("ignatius-of-antioch"), ...first)).toEqual(voices(...first));
  });

  it("leaves out a Father the app has no picture of, and has none for a gathering of his alone", () => {
    expect(voices(said("tertullian"), said("basil-the-great"))).toEqual(["father:basil-the-great"]);
    expect(voices(said("tertullian"))).toEqual([]);
    expect(voices()).toEqual([]);
  });

  it("is a kept passage's own picture, and then whoever was gathered into it after", () => {
    const song = keptPassage();
    expect(gatheringPictures(song, true).map((p) => p.key)).toEqual(["theotokos"]);
    expect(gatheringPictures({ items: [said("john-of-damascus"), ...song.items] }, true).map((p) => p.key)).toEqual(["theotokos", "father:john-of-damascus"]);
  });
});
