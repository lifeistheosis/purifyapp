import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

import sharp from "sharp";
import { describe, expect, it } from "vitest";

import ground from "@/data/maps/constantinople.json";
import {
  CANDLE,
  COMES,
  GOES,
  GROUND_LIGHTEST,
  PLUME,
  POOL,
  SMOKE,
  WORD_ROOM,
  breathAt,
  luminance,
  plumeShape,
} from "@/components/history/journeyAir";
import { MOVE } from "@/components/history/depthScene";
import { HISTORY_EVENTS } from "@/lib/history/events";
import { JOURNEYS, eventJourney, type JourneyData } from "@/lib/history/journey";
import { TILT, leaned, leanedViewFor, stageAreas, standOf, tiltFor, tiltRoom, toScreen, viewFor, type Box, type Stage, type View } from "@/lib/history/journeyCamera";
import { loadEventBody } from "@/lib/history/load";
import { DEPTH_MAPS, depthOf, eventGallery } from "@/lib/history/media";

// The journey's Plus look (2.0, the website first; docs/plans/v2.0/
// history-journey.md, "the Plus look"), his yes of 2026-12-04: the land's
// relief and the sea's depth, in greys at his word the same day ("I still want
// it to be black and white"), the ground leaning back with the marks
// standing up off it, each step's picture moving as a scene with the scroll,
// and the air only where the step says it. Motion off means none of the
// moving parts; the apps stay small, so all of it is the website's.

const root = join(__dirname, "..", "..", "..");
const read = (p: string) => readFileSync(join(root, p), "utf8");
const code = (p: string) => read(p).replace(/\/\*[\s\S]*?\*\/|(^|[^:])\/\/.*$/gm, "$1");
const STAGE = code("components/history/EventJourney.tsx");
const AIR = code("components/history/journeyAir.ts");
const size = { w: ground.size[0], h: ground.size[1] };

async function journey(): Promise<JourneyData> {
  const body = await loadEventBody("fall-of-constantinople");
  const j = eventJourney("fall-of-constantinople", body?.chronology);
  expect(j).not.toBeNull();
  return j!;
}

describe("the Plus look is for Plus, on the website", () => {
  it("shows only once the answer is yes, so a reader without Plus never sees it come and go", () => {
    expect(STAGE).toContain("const relief = usePlusFeatures() === true;");
    expect(STAGE).toMatch(/\{relief && land \? \(\s*<g\s+data-journey-relief/);
  });

  it("moves nothing with the app's motion off: no lean, no scene in the pictures, no air", () => {
    expect(STAGE).toContain("const lean = relief && !reduced;");
    expect(STAGE).toContain("depth={lean ? pic.depth : undefined}");
    expect(STAGE).toMatch(/on: lean && stage !== null/);
    expect(STAGE).toMatch(/\{lean \? \(\s*<canvas\s+ref=\{air\}\s+aria-hidden/);
  });

  it("comes to the apps with 2.1: the reliefs carried, the depth maps asked of the website as the pictures are", () => {
    const build = read("scripts/native-build.mjs");
    // The reliefs are the apps' own from 2.1 (151 KB); the history's pictures, and their depth maps beside them, stay the website's.
    expect(build).not.toContain('["app", "history-relief"]');
    expect(build).toContain('["public", "history", "media"]');
    // In the apps a depth map is the website's address, as its picture is (lib/history/media.ts)...
    expect(code("lib/history/media.ts")).toContain("depth: historyMediaSrc(depthOf(g.src), native)");
    // ...and WebGL reads both only as shared pictures, which the website's headers allow (next.config.ts).
    expect(STAGE).toContain('map.crossOrigin = "anonymous";');
    expect(STAGE).toMatch(/crossOrigin=\{depth \? "anonymous" : undefined\}\s*src=\{picture\.src\}/);
  });
});

describe("the land's relief, in greys", () => {
  const files = readdirSync(join(root, "data/maps")).filter((f) => /-relief-(land|sea)\.webp$/.test(f));

  it("is served from the website, whole and only as itself", () => {
    const route = code("app/history-relief/[file]/route.ts");
    expect(route).toContain('export const dynamic = "force-static";');
    expect(route).toContain("export const dynamicParams = false;");
    expect(files.sort()).toEqual(["constantinople-relief-land.webp", "constantinople-relief-sea.webp"]);
    for (const f of files) expect(route).toContain(`"${f}"`);
  });

  it("lies on the ground's own box, and is made from public-domain surveys that the script names", async () => {
    for (const f of files) {
      const m = await sharp(join(root, "data/maps", f)).metadata();
      expect(Math.abs(m.width! / m.height! - size.w / size.h), f).toBeLessThan(0.002);
    }
    const script = read("scripts/maps/build_constantinople_relief.py");
    expect(script).toMatch(/SRTM/);
    expect(script).toMatch(/ETOPO 2022/);
    expect(script).toMatch(/public domain/i);
  });

  it("is black and white, the sea darker than the land so the shore reads without a colour", async () => {
    const mean: Record<string, number> = {};
    for (const f of files) {
      const { data, info } = await sharp(join(root, "data/maps", f)).removeAlpha().raw().toBuffer({ resolveWithObject: true });
      let most = 0;
      let sum = 0;
      for (let i = 0; i < data.length; i += info.channels) {
        const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
        most = Math.max(most, Math.max(r, g, b) - Math.min(r, g, b));
        sum += luminance([r, g, b]);
      }
      // A grey, with the night's own cool cast at most, and WebP's rounding.
      expect(most, f).toBeLessThanOrEqual(10);
      mean[f] = sum / (data.length / info.channels);
    }
    expect(mean["constantinople-relief-sea.webp"]).toBeLessThan(0.8 * mean["constantinople-relief-land.webp"]);
  });

  it("keeps its lightest pixel dark enough that every word on it reads at 4.5:1 on all five palettes", async () => {
    for (const f of files) {
      const { data, info } = await sharp(join(root, "data/maps", f)).removeAlpha().raw().toBuffer({ resolveWithObject: true });
      let lightest = 0;
      for (let i = 0; i < data.length; i += info.channels) {
        lightest = Math.max(lightest, luminance([data[i], data[i + 1], data[i + 2]]));
      }
      expect(lightest, f).toBeLessThanOrEqual(GROUND_LIGHTEST + 0.002);
    }
    // The darkest paper the names are set in (candlelight) still clears 4.5:1 over that.
    const paper = luminance([0xd4, 0xd4, 0xd8]);
    expect((paper + 0.05) / (GROUND_LIGHTEST + 0.002 + 0.05)).toBeGreaterThanOrEqual(4.5);
    // The title takes the full paper on it, where four fifths would not read.
    expect(STAGE).toMatch(/relief \? "text-paper" : "text-paper\/80"/);
    // On the Light palette the board keeps the night's colours for every reader, as the house's set pieces do: the board is a thing on the table.
    expect(STAGE).toMatch(/"dark-island",\s*\)/);
    expect(STAGE).not.toContain('relief && "dark-island"');
  });
});

describe("the ground leaning back", () => {
  const phone: Stage = { w: 390, h: 422 };
  const floor = Math.max(phone.w / size.w, phone.h / size.h);
  const at = (cx: number, cy: number, zoom: number): View => ({ cx, cy, w: phone.w / (floor * zoom) });

  it("lies flat on the whole city, and leans as the stage comes near, never past its most", () => {
    expect(tiltFor(phone, at(size.w / 2, size.h / 2, 1), size)).toBe(0);
    expect(tiltFor(phone, at(size.w / 2, size.h / 2, TILT.from), size)).toBe(0);
    const half = tiltFor(phone, at(size.w / 2, size.h / 2, (TILT.from + TILT.to) / 2), size);
    expect(half).toBeGreaterThan(0);
    expect(half).toBeLessThan(TILT.most);
    expect(tiltFor(phone, at(size.w / 2, size.h / 2, TILT.to * 2), size)).toBeCloseTo(TILT.most, 6);
  });

  it("leans only as far as the ground reaches past the stage, so its edge never shows", () => {
    const z = floor * 4;
    // From a view at the ground's very top (as far up as the camera goes) down to its middle.
    const tilts = [phone.h / (2 * z), 1.3, 1.6, 2.2, size.h / 2].map((cy) => {
      const v = at(size.w / 2, cy, 4);
      const deg = tiltFor(phone, v, size);
      expect(tiltRoom(phone, deg).y, `cy ${cy}`).toBeLessThanOrEqual(v.cy * z - phone.h / 2 + 1e-6);
      return deg;
    });
    expect(tilts[0]).toBe(0);
    expect(tilts[1]).toBeLessThan(TILT.most);
    expect(tilts.at(-1)).toBeCloseTo(TILT.most, 6);
  });

  it("stands a step's frame in the board once leaned, not low with bare ground above it", async () => {
    // A phone's whole board above its card, and the 12 April frame of the pilot, in the ground's units.
    const stage: Stage = { w: 390, h: 793 };
    const area = stageAreas(stage, false, 150).board;
    const j = await journey();
    const frames: Box[] = [j.steps[5].frame, j.steps[0].frame, [4, 3, 4.6, 3.4]];
    for (const frame of frames) {
      const v = leanedViewFor(frame, stage, area, size);
      const deg = tiltFor(stage, v, size);
      expect(deg, String(frame)).toBeGreaterThan(0);
      const seen = (x: number, y: number) => leaned(stage, deg, toScreen(stage, v, { x, y }));
      const [x0, y0, x1, y1] = frame;
      const top = seen((x0 + x1) / 2, y0).y;
      const foot = seen((x0 + x1) / 2, y1).y;
      // Inside the board, with as much room above it as below.
      expect(top, String(frame)).toBeGreaterThanOrEqual(area.y0 - 1e-6);
      expect(foot, String(frame)).toBeLessThanOrEqual(area.y1 + 1e-6);
      expect(Math.abs(top - area.y0 - (area.y1 - foot)), String(frame)).toBeLessThan(0.5);
      // Its foot, where the lean shows it widest, within the board's sides; and it fills the board one way or the other.
      const left = seen(x0, y1).x;
      const right = seen(x1, y1).x;
      expect(left, String(frame)).toBeGreaterThanOrEqual(area.x0 - 1e-6);
      expect(right, String(frame)).toBeLessThanOrEqual(area.x1 + 1e-6);
      expect(Math.min(left - area.x0 + (area.x1 - right), top - area.y0 + (area.y1 - foot)), String(frame)).toBeLessThan(1);
      // The flat fit, leaned, sat lower: more bare ground above the frame than below it.
      const flat = viewFor(frame, stage, area, size);
      const flatDeg = tiltFor(stage, flat, size);
      const flatTop = leaned(stage, flatDeg, toScreen(stage, flat, { x: (x0 + x1) / 2, y: y0 })).y;
      const flatFoot = leaned(stage, flatDeg, toScreen(stage, flat, { x: (x0 + x1) / 2, y: y1 })).y;
      expect(flatTop - area.y0, String(frame)).toBeGreaterThan(area.y1 - flatFoot + 20);
    }
    // Flat, it is the flat fit.
    const wide: Box = [0, 0, size.w, size.h];
    expect(leanedViewFor(wide, stage, area, size)).toEqual(viewFor(wide, stage, area, size));
  });

  it("is covered to the stage's top corners by the room it is given", () => {
    for (let deg = 0; deg <= TILT.most; deg += 4) {
      const room = tiltRoom(phone, deg);
      const left = leaned(phone, deg, { x: -room.x, y: -room.y });
      const right = leaned(phone, deg, { x: phone.w + room.x, y: -room.y });
      expect(left.y, `${deg}°`).toBeLessThanOrEqual(1e-6);
      expect(left.x, `${deg}°`).toBeLessThanOrEqual(1e-6);
      expect(right.x, `${deg}°`).toBeGreaterThanOrEqual(phone.w - 1e-6);
    }
  });

  it("moves nothing when flat, and the marks stand up off it only as it leans", () => {
    expect(leaned(phone, 0, { x: 40, y: 90 })).toEqual({ x: 40, y: 90, k: 1 });
    expect(standOf(phone, 0, 1)).toBe(0);
    const foot = leaned(phone, 20, { x: 100, y: phone.h });
    expect(foot.x).toBeCloseTo(100, 6);
    expect(foot.y).toBeCloseTo(phone.h, 6);
    const far = leaned(phone, 20, { x: 100, y: 40 });
    expect(far.k).toBeLessThan(1);
    expect(standOf(phone, TILT.most, 1)).toBeCloseTo(Math.max(16, TILT.stand * phone.h), 6);
    expect(standOf(phone, 10, 1)).toBeLessThan(standOf(phone, 20, 1));
  });
});

describe("each step's picture as a scene", () => {
  const meta = HISTORY_EVENTS.find((e) => e.slug === "fall-of-constantinople")!;

  it("has its depth map beside it, the picture's own shape", async () => {
    const shapes = new Map((meta.media?.gallery ?? []).map((g) => [g.src, g.width / g.height]));
    for (const src of DEPTH_MAPS) {
      const file = join(root, "public", depthOf(src));
      expect(existsSync(file), depthOf(src)).toBe(true);
      const m = await sharp(file).metadata();
      expect(shapes.has(src), `${src} is in the gallery`).toBe(true);
      expect(Math.abs(m.width! / m.height! - shapes.get(src)!), src).toBeLessThan(0.02);
    }
  });

  it("is the website's file, which the apps ask the website for from 2.1, as they ask for the picture", () => {
    const web = eventGallery(meta, false).filter((p) => p.depth);
    expect(web.length).toBe(DEPTH_MAPS.size);
    for (const p of web) expect(p.depth?.startsWith("/history/media/")).toBe(true);
    // In the apps every depth map is the website's address, beside its picture's (lib/history/media.ts).
    const apps = eventGallery(meta, true).filter((p) => p.depth);
    expect(apps.length).toBe(DEPTH_MAPS.size);
    for (const p of apps) {
      expect(p.depth?.startsWith("https://")).toBe(true);
      expect(p.depth).toBe(p.src.replace(/\.jpg$/, ".depth.webp"));
    }
  });

  it("moves a little, by the reader's scroll alone", () => {
    expect(MOVE).toBeLessThanOrEqual(0.03);
    const scene = code("components/history/depthScene.ts");
    expect(scene).not.toMatch(/requestAnimationFrame|setInterval|performance\.now/);
  });
});

describe("the air of the moment", () => {
  it("is only where the step says it: smoke on 12 April and 29 May, the candles on 28 May", async () => {
    const j = await journey();
    const said = j.steps.flatMap((s) => (s.air ? [`${s.date}: ${s.air.kind}`] : []));
    expect(said).toEqual(["12 April 1453: smoke", "28 May 1453: candles", "29 May 1453: smoke"]);
    for (const [slug, file] of Object.entries(JOURNEYS)) {
      file.steps.forEach((s, i) => {
        if (s.air) expect(file.places[s.air.at], `${slug} step ${i}: ${s.air.at} is not a place`).toBeDefined();
      });
    }
  });

  it("rises off the land walls, and the candlelight lies at Hagia Sophia", async () => {
    const j = await journey();
    const walls = j.places.find((p) => p.id === "land-walls")!.line!;
    const offWall = (p: { x: number; y: number }) =>
      Math.min(
        ...walls.slice(1).map((b, i) => {
          const a = walls[i];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1)));
          return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
        }),
      );
    for (const s of j.steps.filter((s) => s.air?.kind === "smoke")) {
      expect(s.air!.at.length).toBeGreaterThanOrEqual(6);
      for (const p of s.air!.at) expect(offWall(p)).toBeLessThan(1e-9);
    }
    const church = j.places.find((p) => p.id === "hagia-sophia")!.at;
    expect(j.steps.find((s) => s.air?.kind === "candles")!.air!.at).toEqual([church]);
  });

  it("never takes a word below 4.5:1: the candlelight is no lighter than the ground, and the smoke is cleared from under every word", () => {
    expect(luminance(CANDLE)).toBeLessThanOrEqual(GROUND_LIGHTEST);
    expect(luminance(SMOKE)).toBeGreaterThan(GROUND_LIGHTEST);
    expect(WORD_ROOM).toBeGreaterThanOrEqual(2);
    expect(AIR).toMatch(/globalCompositeOperation = "destination-out";\s*for \(const b of look\.words\) clearAround\(g, b\);/);
    // The stage hands over its title and the names of the step's places (the title as last laid out:
    // lib/history/__tests__/journeyFrames.test.ts).
    expect(STAGE).toMatch(/if \(titleBox\.current\) words\.push\(titleBox\.current\);/);
    expect(STAGE).toMatch(/for \(const id of lit\) \{\s*const b = spots\.current\.get\(id\);/);
  });

  it("lies on the wind as a map draws a plume: from its place, downwind, and growing out of its place as it comes", () => {
    const at = { x: 1, y: 1 };
    const along = (p: { x: number; y: number }) => (p.x - at.x) * PLUME.wind.x + (p.y - at.y) * PLUME.wind.y;
    expect(Math.hypot(PLUME.wind.x, PLUME.wind.y)).toBeCloseTo(1, 5);
    // East, into the city, and a little north (the ground's y runs south).
    expect(PLUME.wind.x).toBeGreaterThan(0.9);
    expect(PLUME.wind.y).toBeLessThan(0);
    for (const level of PLUME.veils) {
      // None while it is no stronger than its veil's edge.
      expect(plumeShape(at, level, level, 0, 0)).toEqual([]);
      let before = 0;
      for (const strength of [0.6, 0.75, 0.9, 1]) {
        if (strength <= level) continue;
        const edge = plumeShape(at, strength, level, 0, 0);
        expect(edge.length).toBeGreaterThan(20);
        // Nothing upwind of its place but its small round cap.
        expect(Math.min(...edge.map(along))).toBeGreaterThan(-PLUME.starts * 3);
        // As it comes it reaches further out, and never past where its veil can reach.
        const reach = Math.max(...edge.map(along));
        expect(reach).toBeGreaterThan(before);
        expect(reach).toBeLessThanOrEqual(PLUME.carries * Math.log(1 / level) * 1.0001);
        before = reach;
      }
    }
    // The thick veil lies inside the thin one.
    const thin = Math.max(...plumeShape(at, 1, PLUME.veils[0], 0, 0).map(along));
    const thick = Math.max(...plumeShape(at, 1, PLUME.veils[1], 0, 0).map(along));
    expect(thick).toBeLessThan(thin);
    expect(PLUME.veils[1]).toBeGreaterThan(PLUME.veils[0]);
  });

  it("ripples at a steady pace: its edge comes round again once its sway, three ripples long, has passed, and is laid as flat veils", () => {
    const at = { x: 0, y: 0 };
    const now = plumeShape(at, 1, PLUME.veils[0], 2.1, 0.7);
    const later = plumeShape(at, 1, PLUME.veils[0], 2.1 + 3 * PLUME.passes, 0.7);
    now.forEach((p, i) => {
      expect(later[i].x).toBeCloseTo(p.x, 9);
      expect(later[i].y).toBeCloseTo(p.y, 9);
    });
    expect(PLUME.passes).toBeGreaterThanOrEqual(2);
    expect(PLUME.thickens).toBeLessThanOrEqual(0.2);
    // Flat, faint and laid once over all the plumes together.
    for (const a of PLUME.laid) expect(a).toBeLessThanOrEqual(0.12);
    expect(AIR).toMatch(/g\.fill\("nonzero"\);/);
    expect(COMES).toBeGreaterThanOrEqual(0.5);
    expect(GOES).toBeGreaterThanOrEqual(0.5);
  });

  it("breathes slowly in the candlelight, and never beats or flashes", () => {
    let lo = 1;
    let hi = 0;
    let fastest = 0;
    for (let t = 0; t < 120; t += 0.05) {
      const b = breathAt(t);
      lo = Math.min(lo, b);
      hi = Math.max(hi, b);
      fastest = Math.max(fastest, Math.abs(breathAt(t + 0.05) - b) / 0.05);
    }
    expect(lo).toBeGreaterThanOrEqual(0.82);
    expect(hi).toBeLessThanOrEqual(1);
    expect(fastest).toBeLessThan(0.1);
    expect(Math.min(...POOL.breath)).toBeGreaterThanOrEqual(5);
  });

  it("runs only while it can be seen, the page is in front and the device is not saving", () => {
    expect(AIR).toContain("new IntersectionObserver");
    expect(AIR).toContain('document.visibilityState === "visible"');
    expect(AIR).toMatch(/saveData/);
    expect(AIR).toMatch(/getBattery/);
    expect(AIR).toMatch(/const may = \(\) => seen && !saving && document\.visibilityState === "visible";/);
    // Nothing runs between steps that have no air.
    expect(AIR).toMatch(/const more = l \? made\.frame\(dt, l\) : made\.busy\(\);\s*if \(more\) frame = requestAnimationFrame\(tick\);/);
  });

  it("is flat veils, fine lines and a pool of candlelight: no soft spots, no particles, no beams, no sparkle", () => {
    expect(AIR).not.toMatch(/conic|createConicGradient/);
    expect(AIR).not.toMatch(/✦|✧|✨|Sparkle/);
    // His word, 2026-12-04, on the soft puffs and the tongues of flame: "The fire looks vibe coded, and so does the smoke." The one soft light left is the candles' pool.
    expect(AIR.match(/createRadialGradient/g)?.length).toBe(1);
    expect(AIR).toMatch(/const light = g\.createRadialGradient/);
    expect(AIR).not.toMatch(/embers?\b|puffPicture|tongues/i);
    // Fire only from the board's own step, while its board is read (his word of 2026-12-04): never from a step's air.
    expect(AIR).toMatch(/life\(said\) \{\s*board = said && said\.fire\.length \? said : null;/);
    expect(STAGE).toMatch(/life: lean && !art && board \? \(board\.steps\[current\] \?\? null\) : null,/);
  });
});
