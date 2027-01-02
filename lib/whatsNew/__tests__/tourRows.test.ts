// From 2.1 an update's tour is its note's own New rows, so it is never written by hand and never says what the note
// does not (the Herald, docs/HERALD.md; his word of 2026-12-05: "when you update the app, the first thing that they
// should see is the actual update guided visual"; five stops at most, docs/plans/his-notes.md, note 35).

import fs from "node:fs";
import path from "node:path";

import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { MessagesProvider } from "@/components/i18n/MessagesProvider";
import { PrayersHome } from "@/components/prayers/home/PrayersHome";
import manifest from "@/data/library/new.json";
import en from "@/lib/i18n/messages/en.json";
import { WAYS } from "@/lib/prayers/ways";

import { ENTRIES } from "../entries";
import { DOORS, TOUR_MAX, awaitingSteps, highlightSteps, tourFor, tourOfRows } from "../tour";
import { boardOf } from "../updateHierarchy";
import { compareVersions } from "../version";

const ROOT = path.resolve(__dirname, "..", "..", "..");
const rows = boardOf(ENTRIES.find((e) => e.version === manifest.release)?.items ?? [])?.fresh ?? [];

/** Prayers as it is drawn: the door of what has a page of its own there. */
const prayers = renderToStaticMarkup(h(MessagesProvider, { locale: "en", messages: en, children: h(PrayersHome) }));

/** Every file of the app's screens, once. */
function screens(dir: string): string[] {
  return fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? screens(`${dir}/${d.name}`) : d.name.endsWith(".tsx") ? [`${dir}/${d.name}`] : []));
}

describe("an update's tour is its New rows", () => {
  const tour = tourFor(manifest.release)!;

  it("stops where each row opens, in its name and its line, in the note's order", () => {
    expect(manifest.rows, "run node scripts/new-in-release.mjs").toEqual(rows.map((r) => ({ href: r.href, say: r.say })));
    expect(tour.steps.map((s) => [s.target, s.title, s.body])).toEqual(rows.slice(0, TOUR_MAX).map((r) => [r.href, r.say?.[0], r.say?.[1]]));
    for (const s of tour.steps) expect(s.route, s.id).toBe(DOORS[s.target] ?? s.target);
    expect(tour.steps.length).toBeLessThanOrEqual(5);
    expect(highlightSteps(tour).map((s) => s.target)).toEqual(rows.slice(0, 3).map((r) => r.href));
    // No season and nothing still to come: every stop is there for every reader.
    expect(awaitingSteps(tour)).toEqual([]);
  });

  it("finds something to outline on each page: data-tour, by the row's own address", () => {
    const source = [...screens("app"), ...screens("components")].map((f) => fs.readFileSync(path.join(ROOT, f), "utf8")).join("\n");
    for (const s of tour.steps) {
      // Once on its page, or once at its door. Prayers says its door's as it is drawn.
      const where = s.route === "/prayers" ? prayers : source;
      // Said plainly, or by a row that is drawn in two places and is the update's in one (tour={tray ? undefined : "..."}).
      const at = s.target.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      expect([...where.matchAll(new RegExp(`tour=(?:"${at}"|\\{[^{}]*"${at}"\\})`, "g"))].length, `mark what is new on ${s.route}: data-tour="${s.target}"`).toBe(1);
    }
  });

  it("shows the prayer rope at its door, where it says its name, and not on its own page, where the count stands", () => {
    // Its page says "0 of 33": outlined there, it did not say what is new (drawn 2026-12-26).
    const rope = tourOfRows("9.9", [{ href: "/prayers/prayer-rope", say: ["a", "b"] }, { href: "/calendar", say: ["c", "d"] }])!.steps[0];
    expect(rope).toMatchObject({ id: "/prayers/prayer-rope", route: "/prayers", target: "/prayers/prayer-rope" });
    const read = (f: string) => fs.readFileSync(path.join(ROOT, f), "utf8");
    // One of the four ways to pray, on one page for every width.
    expect(/<a [^>]*data-tour="([^"]+)"[^>]*>[\s\S]*?<h3>([^<]+)</.exec(prayers)?.slice(1)).toEqual(["/prayers/prayer-rope", en[WAYS.find((w) => w.id === "rope")!.nameKey as keyof typeof en]]);
    expect(read("components/prayers/PrayerRope.tsx")).not.toContain("data-tour");
    // And the door wears the outline a new thing wears, so what the tour shows is what is marked after it.
    expect(read("components/prayers/home/PrayersHome.tsx")).toMatch(/data-tour=\{[\s\S]{0,900}<NewGlow href=\{way\.href\} \/>/);
  });

  it("has none for an update with fewer than two new things, and keeps the older tours as they were", () => {
    expect(tourOfRows("9.9", [{ href: "/calendar", say: ["a", "b"] }])).toBeNull();
    expect(tourOfRows("9.9", Array.from({ length: 7 }, (_, i) => ({ href: `/p${i}`, say: ["a", "b"] })))?.steps).toHaveLength(5);
    expect(tourFor("2.0")?.steps).toHaveLength(9);
    if ((compareVersions(manifest.release, "2.0") ?? 0) > 0) expect(tour.version).toBe(manifest.release);
  });
});
