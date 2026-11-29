// The tour's place, kept for a minute across a load of the page (2.0, his word
// of 2026-11-29: "mid showcase it hits a wall and then refreshes and fixes
// itself (fix it so that there is no hit a wall bug)"). A silent drop of the
// website can load the page whole between two stops; the tour takes up the
// stop it was going to. What a reader would notice if this broke: the tour
// gone after the page loads again in the middle of it, or a tour from an hour
// ago starting by itself.

import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { reduceTour, IDLE, type TourState } from "@/lib/whatsNew/tour";
import { KEPT_PLACE_MS, keptPlace, placeFrom } from "@/lib/whatsNew/tourStore";

const started = reduceTour(IDLE, { type: "start", version: "1.9", origin: { route: "/whats-new", via: "replay" } });
const third = reduceTour(reduceTour(reduceTour(started, { type: "found", index: 0 }), { type: "next" }), { type: "found", index: 1 });
const moving = reduceTour(third, { type: "next" });

describe("the tour's kept place", () => {
  it("is kept on a stop and taken up at that stop, looked for afresh", () => {
    expect(moving.phase).toBe("step");
    const raw = keptPlace(moving, 1000);
    expect(raw).not.toBeNull();
    const back = placeFrom(raw, 1000 + 5_000) as Extract<TourState, { phase: "step" }>;
    expect(back.phase).toBe("step");
    expect(back.index).toBe((moving as Extract<TourState, { phase: "step" }>).index);
    expect(back.found).toBe(false);
    expect(back.origin).toEqual({ route: "/whats-new", via: "replay" });
  });

  it("is not kept off a stop, and not taken up when too old, from the future, or not a tour's", () => {
    expect(keptPlace(IDLE, 1000)).toBeNull();
    const raw = keptPlace(moving, 1000);
    expect(placeFrom(raw, 1000 + KEPT_PLACE_MS + 1)).toBeNull();
    expect(placeFrom(raw, 999)).toBeNull();
    expect(placeFrom("not json", 1000)).toBeNull();
    expect(placeFrom(JSON.stringify({ at: 1000, version: "0.1", index: 0, origin: { route: "/" } }), 1000)).toBeNull();
    expect(placeFrom(JSON.stringify({ at: 1000, version: "1.9", index: 99, origin: { route: "/" } }), 1000)).toBeNull();
  });

  it("is written on every move and read once a page load, for the tab only", () => {
    const store = fs.readFileSync(path.join(process.cwd(), "lib/whatsNew/tourStore.ts"), "utf8");
    expect(store).toMatch(/state = after;\s*keepPlace\(after\);/);
    expect(store).toContain("window.sessionStorage.getItem(KEPT_PLACE_KEY)");
    expect(store).toMatch(/export function getTourState\(\): TourState \{\s*takeUpKeptPlace\(\);/);
  });
});
