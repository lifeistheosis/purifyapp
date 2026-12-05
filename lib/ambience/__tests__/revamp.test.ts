// The ambience revamped (build 102 note 1, his word of 2026-12-04: "Can we actually revamp the
// whole entire ambiance system in terms of how it looks and the animations and yeah, the overall
// UI of the ambiance?"; his yes to the drawing, 2026-12-05 about 18:10 UTC). The design: six
// photograph tiles; tap one and its photograph fades in wide at the top; a second stands beside
// it, each with its own volume; the photographs drift slowly at one steady speed, never a
// bounce; reduced motion holds them still. Every test here fails on build 103's code.

import { readFileSync } from "node:fs";
import { join } from "node:path";

import jpeg from "jpeg-js";
import { describe, expect, it } from "vitest";

import { AMBIENCE_STAGE_SIZE, AMBIENCE_TRACKS, stageSrc } from "@/lib/ambience/ambience";

const read = (f: string) => readFileSync(join(process.cwd(), f), "utf8");
const CSS = read("app/globals.css").replace(/\/\*[\s\S]*?\*\//g, "");
const SHEET = read("components/player/AmbienceSheet.tsx");

/** The body of the first rule whose selector is exactly `selector`. */
function rule(selector: string): string {
  for (const m of CSS.matchAll(/([^{}]*)\{([^{}]*)\}/g)) if ((m[1].split("}").pop() ?? "").trim() === selector) return m[2];
  throw new Error(`no rule ${selector}`);
}

describe("the place that plays", () => {
  it("has a wide photograph for every sound, 1200 by 600, its own file", () => {
    expect(AMBIENCE_TRACKS.map((t) => t.id).sort()).toEqual(["bell", "birds", "peal", "rain", "sea", "wind"]);
    expect(AMBIENCE_STAGE_SIZE).toEqual({ width: 1200, height: 600 });
    for (const track of AMBIENCE_TRACKS) {
      const src = stageSrc(track);
      expect(src, track.id).toBe(`/audio/ambience/stage/${track.id}.jpg`);
      const img = jpeg.decode(readFileSync(join(process.cwd(), "public", src)), { useTArray: true });
      expect([img.width, img.height], track.id).toEqual([1200, 600]);
    }
  });

  it("stands over the tiles while a sound plays, and parts into two halves for two sounds", () => {
    expect(SHEET).toMatch(/<Glide open=\{playing\}>[\s\S]{0,400}<AmbienceStage slots=\{slots\} two=\{two\}/);
    expect(SHEET).toContain('data-two={two ? "" : undefined}');
    expect(rule(".amb-stage")).toContain("grid-template-columns: 1fr 0fr;");
    expect(rule(".amb-stage[data-two]")).toContain("grid-template-columns: 1fr 1fr;");
  });

  it("drifts at one slow, steady speed while it sounds: no bounce, no zoom that lands, and still for reduced motion", () => {
    const at = CSS.indexOf("@keyframes amb-drift");
    expect(at).toBeGreaterThan(0);
    const frames = CSS.slice(at, CSS.indexOf("}\n}", at) + 3);
    // Only its two ends, the same scale at both: a move side to side, nothing that overshoots and settles.
    expect(frames.match(/\b(from|to|\d+%)\s*\{/g)).toEqual(["from {", "to {"]);
    expect(frames.match(/scale\(1\.1\)/g)).toHaveLength(2);
    // Linear: one speed from end to end; only where the reader's motion is on.
    expect(CSS).toMatch(/:where\(\[data-motion="full"\]\) \.amb-drift\[data-sounding\] \{\s*animation: amb-drift \d+s linear infinite alternate;/);
    expect(rule(".amb-drift")).not.toMatch(/animation/);
  });
});

describe("the six sounds", () => {
  it("are their photographs, faded at the foot where their names stand", () => {
    expect(SHEET).toContain('<AmbiencePhoto track={track} className="amb-tile-picture !absolute inset-0" />');
    expect(rule(".amb-tile-picture")).toMatch(/mask-image: linear-gradient\(to bottom, #000 \d+%,[^;]*transparent \d+%\);/);
    // The name and its state line keep the house's halo, on every picture.
    expect(SHEET).toContain('className="words-halo relative block font-sans text-detail font-semibold leading-tight">{name}</span>');
  });
});
