// From 2.1 an update's tour is its note's own New rows, so it is never written by hand and never says what the note
// does not (the Herald, docs/HERALD.md; his word of 2026-12-05: "when you update the app, the first thing that they
// should see is the actual update guided visual"; five stops at most, docs/plans/his-notes.md, note 35).

import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import manifest from "@/data/library/new.json";

import { ENTRIES } from "../entries";
import { TOUR_MAX, awaitingSteps, highlightSteps, tourFor, tourOfRows } from "../tour";
import { boardOf } from "../updateHierarchy";
import { compareVersions } from "../version";

const ROOT = path.resolve(__dirname, "..", "..", "..");
const rows = boardOf(ENTRIES.find((e) => e.version === manifest.release)?.items ?? [])?.fresh ?? [];

/** Every file of the app's screens, once. */
function screens(dir: string): string[] {
  return fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? screens(`${dir}/${d.name}`) : d.name.endsWith(".tsx") ? [`${dir}/${d.name}`] : []));
}

describe("an update's tour is its New rows", () => {
  const tour = tourFor(manifest.release)!;

  it("stops where each row opens, in its name and its line, in the note's order", () => {
    expect(manifest.rows, "run node scripts/new-in-release.mjs").toEqual(rows.map((r) => ({ href: r.href, say: r.say })));
    expect(tour.steps.map((s) => [s.route, s.title, s.body])).toEqual(rows.slice(0, TOUR_MAX).map((r) => [r.href, r.say?.[0], r.say?.[1]]));
    expect(tour.steps.length).toBeLessThanOrEqual(5);
    expect(tour.look).toBe("welcome");
    expect(highlightSteps(tour).map((s) => s.route)).toEqual(rows.slice(0, 3).map((r) => r.href));
    // No season and nothing still to come: every stop is there for every reader.
    expect(awaitingSteps(tour)).toEqual([]);
  });

  it("finds something to light on each page: data-tour, by the row's own address", () => {
    const source = [...screens("app"), ...screens("components")].map((f) => fs.readFileSync(path.join(ROOT, f), "utf8")).join("\n");
    for (const s of tour.steps) expect(source.split(`tour="${s.target}"`).length - 1, `mark what is new on ${s.route}: data-tour="${s.target}"`).toBe(1);
  });

  it("has none for an update with fewer than two new things, and keeps the older tours as they were", () => {
    expect(tourOfRows("9.9", [{ href: "/calendar", say: ["a", "b"] }])).toBeNull();
    expect(tourOfRows("9.9", Array.from({ length: 7 }, (_, i) => ({ href: `/p${i}`, say: ["a", "b"] })))?.steps).toHaveLength(5);
    expect(tourFor("2.0")?.steps).toHaveLength(9);
    if ((compareVersions(manifest.release, "2.0") ?? 0) > 0) expect(tour.version).toBe(manifest.release);
  });
});
