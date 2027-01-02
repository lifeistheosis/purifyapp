// A face brought to the middle of its round frame (2.1, the How you feel pages; the overseer's note on the
// drawing: St John's and St Paul's heads stood cut at the frame's top).
import { readFileSync } from "node:fs";
import { join } from "node:path";

import sharp from "sharp";
import { describe, expect, it } from "vitest";

import { COVER_FACES, ICON_FOCUS, centredFace, centredStyle, centredWide, iconPoint } from "@/lib/today/saintFaces";

/** Where the face lands in the frame, and where the picture's edges land, for a cut and a point. */
function landing(point: readonly [number, number], tall: number) {
  const c = centredFace(point, tall)!;
  const [fx, fy] = point;
  const off = fy * (tall - 1);
  const at = (frame: number, origin: number, move: number) => origin + (frame - origin) * c.zoom + move;
  return {
    c,
    face: [at(fx, fx, c.x), at(fy, fy, c.y)],
    left: at(0, fx, c.x),
    right: at(1, fx, c.x),
    top: at(-off, fy, c.y),
    bottom: at(tall - off, fy, c.y),
  };
}

describe("a face brought to the middle of its frame", () => {
  it("St John and St Paul, high in their portraits, come to the middle, closer than before", () => {
    for (const slug of ["apostle-john", "apostle-paul"]) {
      const [x, y] = COVER_FACES[slug];
      const l = landing([x, y], 1.25);
      expect(l.c.zoom).toBeGreaterThan(1.4);
      expect(l.face[0]).toBeCloseTo(0.5, 2);
      expect(l.face[1]).toBeCloseTo(0.5, 2);
    }
  });

  it("never lets an edge of the picture inside the frame", () => {
    for (const [x, y] of [...Object.values(COVER_FACES).map(([a, b]) => [a, b] as const), [0.5, 0.5] as const, [0.1, 0.1] as const]) {
      const l = landing([x, y], 1.25);
      expect(l.left).toBeLessThanOrEqual(1e-6);
      expect(l.right).toBeGreaterThanOrEqual(1 - 1e-6);
      expect(l.top).toBeLessThanOrEqual(1e-6);
      expect(l.bottom).toBeGreaterThanOrEqual(1 - 1e-6);
    }
  });

  it("as a style, the picture itself covers the frame and stands where it was measured", () => {
    for (const [x, y] of [...Object.values(COVER_FACES).map(([a, b]) => [a, b] as const), [0.5, 0.5] as const, [0.1, 0.1] as const]) {
      const l = landing([x, y], 1.25);
      const style = centredStyle([x, y], 1.25, l.c);
      const [dx, dy, zoom] = /^translate\((-?[\d.]+)%, (-?[\d.]+)%\) scale\(([\d.]+)\)$/.exec(style.transform)!.slice(1).map(Number);
      // From the picture's own corner, its width the frame's and its height its own.
      const tall = parseFloat(style.height) / 100;
      const [left, top] = [dx / 100, (dy / 100) * tall];
      expect(left).toBeCloseTo(l.left, 3);
      expect(top).toBeCloseTo(l.top, 3);
      expect(left + zoom).toBeCloseTo(l.right, 3);
      expect(top + tall * zoom).toBeCloseTo(l.bottom, 3);
    }
  });

  it("keeps the house's 1.4 for a face already near the middle, and declines a picture wider than tall", () => {
    expect(centredFace([0.5, 0.5], 1.333)!.zoom).toBe(1.4);
    expect(centredFace([0.5, 0.5], 0.8)).toBeNull();
  });

  it("knows the writers' icons the passages wear, by eye", () => {
    expect(iconPoint("/saints/icons/prophet-moses.jpg")).toEqual([0.5, 0.5]);
    expect(iconPoint("/saints/icons/king-solomon.jpg")).toEqual([0.46, 0.3]);
    expect(iconPoint("/saints/icons/no-such-icon.jpg")).toBeNull();
  });
});

// Today's circle showed only the brow of St Charalampus (February 10; Posts, 2026-12-28): his face is low in his icon,
// where it was written down by eye, and the circle cut every icon near its top all the same. Since Today whole (2.1) his
// icon stands there four wide by five tall, cut a little from its top, and a round frame elsewhere brings a face to its middle.
const LOW = [
  "charalampus-of-magnesia.jpg",
  "macarius-the-great.v2.jpg",
  "xenophon-and-mary.jpg",
  "cyrus-and-john.jpg",
  "apostle-onesimus.jpg",
  "juliana-of-nicomedia.jpg",
  "holy-innocents.v2.jpg",
  "anysia-of-thessaloniki.v2.jpg",
  "demetrius-of-thessalonica.jpg",
];

describe("his icon in its place on Today", () => {
  it("stands four by five, cut as every icon is, with no circle about it", () => {
    const css = readFileSync(join(process.cwd(), "components/today/first-screen.css"), "utf8");
    expect(css).toMatch(/\n\.tf-icon \{[^}]*aspect-ratio: 4 \/ 5;[^}]*border-radius: 14px;/);
    expect(css).not.toMatch(/\.tf-face\b/);
    expect(readFileSync(join(process.cwd(), "components/today/FirstScreen.tsx"), "utf8")).toMatch(/<SaintFace picture=\{picture\} lazy width=\{[^}]+\} className="absolute inset-0" \/>/);
  });

  it.each(LOW)("%s keeps the whole of the face in that frame", async (file) => {
    const { width, height } = await sharp(join(process.cwd(), "public/saints/icons", file)).metadata();
    const tall = height! / width!;
    const [x, y] = iconPoint(`/saints/icons/${file}`)!;
    // The picture fills the frame and is cut on one side alone: across its middle, or ICON_FOCUS of the way from its top.
    const seen = tall >= 1.25 ? { across: 1, down: 1.25 / tall } : { across: tall / 1.25, down: 1 };
    const at = [(x - (1 - seen.across) * 0.5) / seen.across, (y - (1 - seen.down) * (ICON_FOCUS / 100)) / seen.down];
    // St Onesimus' picture is the scene of his end, and he stands at its side: no other is as near the edge.
    for (const p of at) expect(Math.min(p, 1 - p), at.join()).toBeGreaterThan(file === "apostle-onesimus.jpg" ? 0.1 : 0.14);
  });
});

describe("a face low in its icon, in a round frame", () => {
  it.each(LOW)("%s stands in the middle, with no edge of the icon inside", async (file) => {
    const { width, height } = await sharp(join(process.cwd(), "public/saints/icons", file)).metadata();
    const tall = height! / width!;
    const point = iconPoint(`/saints/icons/${file}`)!;
    expect(point).not.toBeNull();
    if (tall >= 1) {
      const l = landing(point, tall);
      for (const side of l.face) expect(Math.abs(side - 0.5)).toBeLessThan(0.08);
      expect([l.left <= 1e-6, l.right >= 1 - 1e-6, l.top <= 1e-6, l.bottom >= 1 - 1e-6]).toEqual([true, true, true, true]);
      return;
    }
    // Wider than tall: the frame is cut at the face, so the face stands at its own point until it is moved.
    const style = centredWide(point);
    const [dx, dy, zoom] = /^translate\((-?[\d.]+)%, (-?[\d.]+)%\) scale\(([\d.]+)\)$/.exec(style.transform)!.slice(1).map(Number);
    expect(style.objectPosition).toBe(point.map((n) => `${Math.round(n * 100)}%`).join(" "));
    expect(style.transformOrigin).toBe(style.objectPosition);
    for (const [at, move] of [[point[0], dx / 100], [point[1], dy / 100]]) {
      expect(at + move).toBeCloseTo(0.5, 2);
      expect(at - at * zoom + move).toBeLessThanOrEqual(0);
      expect(at + (1 - at) * zoom + move).toBeGreaterThanOrEqual(1);
    }
  });
});
