import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import ground from "@/data/maps/constantinople.json";
import walls from "@/data/maps/constantinople-walls.json";
import { HOUSE } from "@/lib/councils/atlas";
import { JOURNEYS, eventJourney, type JourneyData } from "@/lib/history/journey";
import {
  FLIGHT_MS,
  flightBetween,
  frameAround,
  stageAreas,
  toScreen,
  viewFor,
  type Box,
  type View,
} from "@/lib/history/journeyCamera";
import { HISTORY_EVENTS } from "@/lib/history/events";
import { loadEventBody } from "@/lib/history/load";
import { creditByline, creditLine } from "@/lib/history/media";

// The Step by step as a journey (2.0, the website first;
// docs/plans/v2.0/history-journey.md). His word, 2026-12-02: "while they
// scroll the user is taken through the different aread and the art pops up".

const root = join(__dirname, "..", "..", "..");
const read = (p: string) => readFileSync(join(root, p), "utf8");
const code = (p: string) => read(p).replace(/\/\*[\s\S]*?\*\/|(^|[^:])\/\/.*$/gm, "$1");

async function journeyOf(slug: string): Promise<JourneyData> {
  const body = await loadEventBody(slug);
  const j = eventJourney(slug, body?.chronology);
  expect(j, `${slug} has no journey`).not.toBeNull();
  return j!;
}

describe("a journey's places", () => {
  it("are named only where the step's own words name them", async () => {
    for (const [slug, file] of Object.entries(JOURNEYS)) {
      const steps = (await loadEventBody(slug))?.chronology ?? [];
      expect(file.steps.length, `${slug}: a place list for every step`).toBe(steps.length);
      file.steps.forEach((s, i) => {
        for (const [id, words] of s.places) {
          expect(file.places[id], `${slug} step ${i}: ${id} is not a place`).toBeDefined();
          expect(steps[i].text, `${slug} step ${i} does not say "${words}"`).toContain(words);
        }
      });
    }
  });

  it("on 1453 are the Bosporus, Hagia Sophia, the Golden Horn and the land walls, as the steps say, and the city for the rest", async () => {
    const j = await journeyOf("fall-of-constantinople");
    expect(j.steps.map((s) => s.places.join("+"))).toEqual([
      "",
      "bosporus",
      "hagia-sophia",
      "golden-horn-mouth",
      "land-walls",
      "land-walls",
      "golden-horn",
      "golden-horn",
      "land-walls+hagia-sophia",
      "hagia-sophia",
      "",
    ]);
    expect(j.title).toBe("Constantinople");
    // The city (home) for a step that names none, and for the two that are the whole city's.
    const home = j.steps[0].frame;
    for (const i of [8, 9, 10]) expect(j.steps[i].frame).toEqual(home);
  });

  it("all stand on the ground, and the walls run from the Sea of Marmara to the Golden Horn", async () => {
    const j = await journeyOf("fall-of-constantinople");
    for (const p of j.places) {
      expect(p.at.x, p.id).toBeGreaterThan(0);
      expect(p.at.y, p.id).toBeGreaterThan(0);
      expect(p.at.x, p.id).toBeLessThan(j.size.w);
      expect(p.at.y, p.id).toBeLessThan(j.size.h);
    }
    const line = j.places.find((p) => p.id === "land-walls")!.line!;
    // The Marble Tower, the 97 towers, Eğrikapı, the Prison of Anemas and the shore.
    expect(line).toHaveLength(walls.line.length + 1);
    expect(walls.line[0].name).toBe("Marble Tower");
    // South to north: the line climbs the map (y falls) from the sea to the Horn.
    expect(line[0].y - line[line.length - 1].y).toBeGreaterThan(1);
    const towers = walls.line.filter((t) => t.name.startsWith("Tower "));
    expect(towers).toHaveLength(97);
    for (const t of walls.line) expect(t.wikidata).toMatch(/^Q\d+$/);
  });
});

describe("the ground", () => {
  it("is the public-domain survey's shore, and says so", () => {
    expect(ground.comment).toContain("SRTM");
    expect(ground.comment).toContain("public domain");
    expect(read("scripts/maps/build_constantinople.py")).toContain("in the public domain");
    expect(ground.land.startsWith("M")).toBe(true);
    expect(ground.size[0]).toBeGreaterThan(5);
    expect(ground.size[1]).toBeGreaterThan(5);
  });

  it("is fetched, never handed over, and the apps carry it from 2.1 as they carry the journey", () => {
    // The website's until 2.1; from 2.1 the apps carry the journey (docs/plans/v2.1/SCOPE.md, B1),
    // so their export no longer sets its ground aside.
    expect(read("scripts/native-build.mjs")).not.toContain('["app", "history-grounds.json"]');
    expect(code("components/history/EventJourney.tsx")).toContain('fetch("/history-grounds.json")');
    expect(code("app/history-grounds.json/route.ts")).toContain('export const dynamic = "force-static";');
    // The journey is every reader's where an event has one, in the apps as on the website.
    expect(code("components/history/EventArticle.tsx")).toContain("const journey = eventJourney(meta.slug, body.chronology);");
    expect(code("components/history/EventArticle.tsx")).not.toContain("IS_STATIC_EXPORT ? null : eventJourney(");
  });
});

describe("the camera", () => {
  const stage = { w: 390, h: 422 };
  const size = { w: 11.4, h: 9.4 };

  it("stands a frame inside the part of the board it is given, above the step's card", () => {
    const frame: Box = [5, 4, 6, 5];
    const card = 120;
    const area = stageAreas(stage, false, card).board;
    expect(area.y1).toBeLessThanOrEqual(stage.h - card);
    const v = viewFor(frame, stage, area, size);
    for (const p of [
      { x: frame[0], y: frame[1] },
      { x: frame[2], y: frame[3] },
    ]) {
      const q = toScreen(stage, v, p);
      expect(q.x).toBeGreaterThanOrEqual(area.x0 - 0.5);
      expect(q.x).toBeLessThanOrEqual(area.x1 + 0.5);
      expect(q.y).toBeGreaterThanOrEqual(area.y0 - 0.5);
      expect(q.y).toBeLessThanOrEqual(area.y1 + 0.5);
    }
  });

  it("never shows past the ground's edge, where the drawn shore stops", () => {
    const v = viewFor([0, 0, 0.2, 0.2], stage, stageAreas(stage, false).board, size);
    const tl = toScreen(stage, v, { x: 0, y: 0 });
    expect(tl.x).toBeLessThanOrEqual(0.001);
    expect(tl.y).toBeLessThanOrEqual(0.001);
    const wide = viewFor([0, 0, 100, 100], stage, stageAreas(stage, false).board, size);
    const br = toScreen(stage, wide, { x: size.w, y: size.h });
    expect(br.x).toBeGreaterThanOrEqual(stage.w - 0.001);
    expect(br.y).toBeGreaterThanOrEqual(stage.h - 0.001);
  });

  it("travels in one smooth move that ends exactly where it should, with no overshoot", () => {
    const a: View = { cx: 3, cy: 4, w: 1.5 };
    const b: View = { cx: 6, cy: 2.5, w: 0.6 };
    const f = flightBetween(a, b);
    expect(f.at(0)).toEqual(a);
    expect(f.at(1)).toEqual(b);
    expect(f.ms).toBeGreaterThanOrEqual(FLIGHT_MS.least);
    expect(f.ms).toBeLessThanOrEqual(FLIGHT_MS.most);
    // The centre moves only toward the place, never past it and back.
    let last = 0;
    for (let i = 1; i <= 50; i += 1) {
      const v = f.at(i / 50);
      const share = (v.cx - a.cx) / (b.cx - a.cx);
      expect(share).toBeGreaterThanOrEqual(last - 1e-9);
      expect(share).toBeLessThanOrEqual(1 + 1e-9);
      last = share;
    }
    // A step to the same place is no travel at all.
    expect(flightBetween(b, b).at(0.5)).toEqual(b);
    // The house's curve: every value between its ends (no bounce: his rule of 2026-11-25).
    for (let i = 0; i <= 100; i += 1) {
      const y = HOUSE(i / 100);
      expect(y).toBeGreaterThanOrEqual(-1e-9);
      expect(y).toBeLessThanOrEqual(1 + 1e-9);
    }
  });

  it("frames a single place at about the width of the old city's heart", () => {
    const [x0, , x1] = frameAround([{ x: 2, y: 2 }], 0.57);
    expect(x1 - x0).toBeCloseTo(0.57, 5);
  });
});

describe("the stage", () => {
  const stageCode = code("components/history/EventJourney.tsx");

  it("is still with the app's motion off: no travel and no drift, the picture simply there", () => {
    expect(stageCode).toContain("useReducedMotion()");
    expect(stageCode).toMatch(/if \(!from \|\| reduced \|\| resized\) \{\s*draw\(stage, target\);/);
  });

  it("keeps the words on their own ground, the card's, never on the map or a picture", () => {
    // The board's own words are names of places and its title; the step's words stand only on its card.
    const stageBody = stageCode.slice(stageCode.indexOf("function JourneyStage("), stageCode.indexOf("function roomFor("));
    expect(stageBody.length).toBeGreaterThan(100);
    const cardAt = stageBody.indexOf('data-journey-card=""');
    expect(cardAt).toBeGreaterThan(0);
    expect(stageBody.slice(0, cardAt)).not.toMatch(/\.text\b/);
    expect(stageBody.slice(cardAt)).toMatch(/\{s\.text\}/);
    // The card's ground is solid, so its words read at 4.5:1 on every palette, over land, sea and fire alike.
    const cardBlock = stageBody.slice(cardAt, stageBody.indexOf("{s.text}", cardAt));
    expect(cardBlock).toMatch(/"col-start-1 row-start-1 self-end rounded-\[14px\] bg-night /);
    expect(cardBlock).not.toMatch(/bg-night\/\d/);
    // And a screen reader has every step's words in order, in the steps' own list.
    expect(stageCode).toMatch(/<li[\s\S]*?data-step=\{i\}[\s\S]*?className="sr-only">\s*\{s\.date\}[\s\S]*?className="sr-only">\s*\{s\.text\}/);
  });

  it("is the whole screen, pinned while its steps are read, each step a screen of the scroll", () => {
    expect(stageCode).toContain("[--board-h:calc(100svh-var(--history-sticky-top)-var(--board-foot,0px))]");
    // In the apps the board stops above the tab bar and the mini player, so the words card at its foot is never
    // under them (2.1); on the website --board-foot is unset, and the board is the whole screen under the bar.
    const css = read("app/globals.css");
    expect(css).toMatch(/html\.is-native \[data-journey\] \{\s*--board-foot: calc\(var\(--tab-bar-h\) \+ var\(--inset-bottom\) \+ var\(--now-playing-h\)\);\s*--board-card-inset: 0px;\s*\}/);
    expect(css).not.toMatch(/:root[^}]*--board-foot/);
    expect(stageCode).toContain("bottom-[calc(0.75rem+var(--board-card-inset,env(safe-area-inset-bottom,0px)))]");
    expect(stageCode).toMatch(/sticky top-\[var\(--history-sticky-top\)\] z-10 h-\[var\(--board-h\)\]/);
    // The steps' list lies over the pinned board, a half board before the first and after the last, so the first step starts at the board's middle and the last ends there.
    expect(stageCode).toContain("-mt-[var(--board-h)] py-[calc(var(--board-h)/2)]");
    // The reading place is the board's middle.
    expect(stageCode).toMatch(/return r\.top \+ r\.height \/ 2;/);
  });


  it("names a place only for the step that names it, marks it only then, and titles the city in its corner", () => {
    // The names, and the points: a mark with no name beside it says nothing.
    expect(stageCode.match(/lit\.has\(p\.id\) \? "opacity-100" : "opacity-0"/g)).toHaveLength(2);
    expect(stageCode).not.toMatch(/fill-paper\/45/);
    expect(stageCode).toContain("{journey.title}");
  });

  it("prints a picture's maker and standing whole under it, on a plate wide enough to hold them", () => {
    expect(stageCode).toContain("{creditByline(picture.credit)}");
    expect(stageCode).not.toMatch(/line-clamp-\d[^"]*text-\[11px\]/);
    expect(stageCode).toMatch(/const PLATE_LEAST = \d+;/);
    // The byline is the credit's own artist and licence, for every picture of every event.
    let pictures = 0;
    for (const e of HISTORY_EVENTS) {
      const m = e.media as unknown as ({ work: string; artist: string; license: string; gallery?: { work: string; artist: string; license: string }[] } | undefined);
      if (!m) continue;
      for (const p of [m, ...(m.gallery ?? [])]) {
        if (!p.work || !p.artist || !p.license) continue;
        pictures += 1;
        expect(creditByline(creditLine(p)), `${e.slug}: ${p.work}`).toBe(`${p.artist} · ${p.license}`);
      }
    }
    expect(pictures).toBeGreaterThan(50);
  });

  it("gives the click in the hand at each step, at its own reading place", () => {
    expect(stageCode).toContain('useStepClicks(list, "[data-step]", line)');
  });
});
