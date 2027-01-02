// A whole screen pulled away by a finger (lib/ui/pullDown.ts; 2.2, N49): the full player, from its top row, its picture and
// its name, as every music player is.
//
// What a reader would notice if this broke: a player that will not come down with the thumb, one that goes at a touch, or
// one that leaves when they meant to move the line of time or to read the words.

import fs from "node:fs";

import { describe, expect, it } from "vitest";

import { letGoOfPull, pulledAway } from "@/lib/ui/pullDown";

const HIGH = 964;

describe("let go, it leaves or springs back", () => {
  it("leaves past a quarter of its height, however slow the finger", () => {
    expect(pulledAway(HIGH * 0.24, HIGH, 0)).toBe(false);
    expect(pulledAway(HIGH * 0.26, HIGH, 0)).toBe(true);
    expect(pulledAway(HIGH * 0.9, HIGH, 0.1)).toBe(true);
  });

  it("leaves at a flick down, however short, but never at a touch", () => {
    expect(pulledAway(40, HIGH, 0.8)).toBe(true);
    expect(pulledAway(40, HIGH, 0.4)).toBe(false);
    expect(pulledAway(4, HIGH, 2)).toBe(false);
  });

  it("stays for a finger that has turned back up, wherever it let go", () => {
    expect(pulledAway(HIGH * 0.6, HIGH, -0.8)).toBe(false);
    expect(pulledAway(HIGH * 0.6, HIGH, -0.2)).toBe(true);
  });
});

describe("the finger's hold", () => {
  it("is taken off whole, so the screen's own place and movement are the stylesheet's again", () => {
    const off: string[] = [];
    letGoOfPull({ style: { removeProperty: (p: string) => off.push(p) } } as unknown as HTMLElement);
    expect(off.sort()).toEqual(["transform", "transition"]);
    expect(() => letGoOfPull(null)).not.toThrow();
  });

  const src = fs.readFileSync("lib/ui/pullDown.ts", "utf8");
  const sheet = fs.readFileSync("lib/ui/useDraggableSheet.ts", "utf8");

  it("reads a finger as every sheet does: one slop, one flick, one speed", () => {
    const of = (code: string, name: string) => new RegExp(`const ${name} = ([\\d.]+);`).exec(code)?.[1];
    for (const name of ["SLOP_PX", "FLICK_PX_MS"]) {
      expect(of(src, name), name).toBeTruthy();
      expect(of(src, name), name).toBe(of(sheet, name));
    }
    expect(src).toContain('import { addMark, liftSpeed, type Finger } from "./useDraggableSheet";');
  });

  it("is only of what it may be taken by: never the line of time, the words or a control at the foot", () => {
    const player = fs.readFileSync("components/player/NowPlayingSheet.tsx", "utf8");
    expect(player).toContain('const PULLED_BY = ".np-top, .np-art, .np-said";');
    // Not while a sheet stands over it, nor where it is a card beside the page.
    expect(player).toContain("usePullDown({ on: up && !covered, notWhere: BESIDE, panel: panelRef, holds: PULLED_BY, onPull, onAway: closeNowPlaying });");
    // And the phone leaves those to the finger, where the player is not taller than the screen.
    const css = fs.readFileSync("components/player/now-playing.css", "utf8");
    for (const part of [".np-top", ".np-head", ".np-art", ".np-said"]) expect(css).toMatch(new RegExp(`\\n\\${part} \\{[^}]*touch-action: none;`));
    expect(css).toMatch(/\.np-panel\[data-scrolls\] :is\(\.np-top, \.np-head, \.np-art, \.np-said\) \{\s*touch-action: auto;/);
    expect(src).toContain("if (el.scrollHeight > el.clientHeight + 1) return;");
  });
});
