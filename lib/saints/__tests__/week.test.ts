// The Saints page's second layer, the coming week (his yes of 2026-12-18 to the page in three layers: "one big one
// ... rows ... the vertical that just keeps going down"). The drawing's first try showed St. Elias of Murom as an
// empty plate among the faces and St. Ignatius twice on one screen; these hold the row to what it became.

import { describe, expect, it } from "vitest";

import { SAINTS } from "@/lib/saints/saints";
import { WEEK_AHEAD, weekSaints } from "@/lib/saints/week";

const DAY = 86_400_000;
// Friday 18 December 2026, the evening it was built.
const today = new Date(2026, 11, 18);
const ahead = (d: Date) => Math.round((d.getTime() - today.getTime()) / DAY);
const slugs = (week: ReturnType<typeof weekSaints>) => week.flatMap((d) => d.saints.map((s) => s.slug));

describe("the Saints page's week", () => {
  const week = weekSaints(SAINTS, today, "new", null);

  it("looks six days ahead, and never reaches today's weekday again", () => {
    expect(WEEK_AHEAD).toBe(6);
    expect(week.length).toBeGreaterThanOrEqual(4);
    for (const { day } of week) {
      expect(ahead(day)).toBeGreaterThanOrEqual(1);
      expect(ahead(day)).toBeLessThanOrEqual(6);
      expect(day.getDay()).not.toBe(today.getDay());
    }
  });

  it("keeps the days in order and drops a day with no saint of its own", () => {
    const at = week.map((d) => ahead(d.day));
    expect([...at].sort((a, b) => a - b)).toEqual(at);
    expect(new Set(at).size).toBe(at.length);
    for (const d of week) expect(d.saints.length).toBeGreaterThan(0);
  });

  it("shows each saint once, every one with an icon, and none of the featured", () => {
    const all = week.flatMap((d) => d.saints);
    expect(new Set(all.map((s) => s.slug)).size).toBe(all.length);
    for (const s of all) {
      expect(s.iconUrl, s.slug).toBeTruthy();
      expect(s.featured, s.slug).toBeFalsy();
    }
  });

  it("leaves out today's saint, who is the big card above it", () => {
    const first = slugs(week)[0];
    expect(first).toBeTruthy();
    expect(slugs(weekSaints(SAINTS, today, "new", first))).not.toContain(first);
  });

  it("leaves out a saint still waiting on an icon, who keeps his place in the list", () => {
    const elias = SAINTS.find((s) => s.slug === "elias-of-murom");
    expect(elias).toBeTruthy();
    // On 19 December in the drawing, an empty plate among the faces. Should his icon come, this changes.
    if (!elias?.iconUrl) expect(slugs(week)).not.toContain("elias-of-murom");
  });

  it("follows the reader's calendar: on the old one, Saturday the 19th is St. Nicholas's day", () => {
    const old = weekSaints(SAINTS, today, "old", null);
    const saturday = old.find((d) => ahead(d.day) === 1);
    expect(saturday?.saints.map((s) => s.slug)).toContain("nicholas-the-wonderworker");
    expect(slugs(old)).not.toEqual(slugs(week));
  });
});
