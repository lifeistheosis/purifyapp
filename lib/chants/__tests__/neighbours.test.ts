// The chant card's previous and next go chant to chant, in the list's order,
// and a chant opened by them plays as it arrives (his word, 2026-11-30:
// "music player options (replay etc skip)").

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { chantNeighbours, openedToPlay, stepHref } from "../neighbours";

const rows = [{ slug: "a" }, { slug: "b" }, { slug: "c" }];

describe("the chant before and after", () => {
  it("are the list's neighbours, and nothing past either end", () => {
    expect(chantNeighbours(rows, "b")).toEqual({ previous: { slug: "a" }, next: { slug: "c" } });
    expect(chantNeighbours(rows, "a").previous).toBeNull();
    expect(chantNeighbours(rows, "c").next).toBeNull();
    expect(chantNeighbours(rows, "zz")).toEqual({ previous: null, next: null });
  });

  it("open the chant asked to play, once", () => {
    expect(stepHref("agni-parthene")).toBe("/chants/agni-parthene?play=1");
    expect(openedToPlay("?play=1")).toBe(true);
    expect(openedToPlay("?v=en")).toBe(false);
  });

  it("stand on the card with Repeat, and the page starts a stepped-to chant", () => {
    const dock = readFileSync(join(process.cwd(), "components/chants/ChantPlay.tsx"), "utf8");
    expect(dock).toContain("steps={steps}");
    expect(dock).toContain('onClick={() => setLoopMode(looping ? "off" : "inf")}');
    const page = readFileSync(join(process.cwd(), "components/chants/ChantPage.tsx"), "utf8");
    expect(page).toContain("slug={chant.slug}");
    expect(page).toContain("if (stepped.current || !openedToPlay(window.location.search)) return;");
  });
});
