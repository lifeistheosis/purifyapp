// Orthodox History is eleven ages, each a door with its own picture (2.2, N16: "i want structure, simplicity, and
// better formatting and flow").
//
// What a reader would notice if this broke: a door with no picture or a wrong one, a door to a page of one event, an
// age missing from the front, an event no age shows, or a page that leads nowhere at its foot.

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { ageEvents, ageHref, AGES_WITH_PAGES, ageYears, frontCut, hasPage, LITURGY_TODAY, nextAge, opening, OPENING_FOCUS, smallCut } from "@/lib/history/ages";
import { HISTORY_ERAS, publishedEvents } from "@/lib/history/events";
import { HISTORY_MEDIA_PREVIEW } from "@/lib/history/mediaPreviews";
import { TILE_PREVIEW } from "@/lib/history/tilePreviews";

const root = join(__dirname, "..", "..", "..");
const file = (path: string) => join(root, "public", path);
const AGES = HISTORY_ERAS.map((e) => e.id);

describe("the ages of Orthodox History", () => {
  it("hold every published event once, in the order of time", () => {
    const all = AGES.flatMap(ageEvents);
    expect(new Set(all.map((e) => e.slug)).size).toBe(all.length);
    expect(all.map((e) => e.slug).sort()).toEqual(publishedEvents().map((e) => e.slug).sort());
    for (const age of AGES) {
      const years = ageEvents(age).map((e) => e.yearStart);
      expect(years, age).toEqual([...years].sort((a, b) => a - b));
    }
  });

  it("are each opened by an event with a picture", () => {
    for (const age of AGES) expect(opening(age).media?.hero, age).toBeTruthy();
  });

  it("have a page each, except an age of one event, whose door opens the event", () => {
    for (const age of AGES) {
      const events = ageEvents(age);
      expect(hasPage(age), age).toBe(events.length > 1);
      expect(ageHref(age), age).toBe(events.length > 1 ? `/history/ages/${age}` : `/history/${events[0].slug}`);
    }
    expect(AGES_WITH_PAGES).toEqual(AGES.filter(hasPage));
    // The website sends the address of an age without a page to its one event.
    const config = readFileSync(join(root, "next.config.ts"), "utf8");
    for (const age of AGES.filter((a) => !hasPage(a))) expect(config, age).toContain(`{ source: "/history/ages/${age}", destination: "${ageHref(age)}", permanent: false }`);
  });

  it("lead on, each to the next, and the last to today", () => {
    const walked = [AGES[0]];
    for (let next = nextAge(AGES[0]); next; next = nextAge(next)) walked.push(next);
    expect(walked).toEqual(AGES);
    expect(ageYears(AGES[AGES.length - 1]).to).toBeNull();
    for (const age of AGES.slice(0, -1)) expect(ageYears(age).to, age).toBe(HISTORY_ERAS.find((e) => e.id === nextAge(age))!.from);
  });

  it("answer the addresses the one long timeline wrote: an age's and an event's", () => {
    const config = readFileSync(join(root, "next.config.ts"), "utf8");
    expect(config).toContain('{ source: "/history", has: [{ type: "query", key: "e", value: "(?<event>[a-z0-9-]+)" }], destination: "/history/:event", permanent: false }');
    expect(config).toContain('{ source: "/history", has: [{ type: "query", key: "era", value: "(?<age>[a-z-]+)" }], destination: "/history/ages/:age", permanent: false }');
    for (const e of publishedEvents()) expect(e.slug, e.slug).toMatch(/^[a-z0-9-]+$/);
  });
});

describe("their pictures", () => {
  const cuts = (at: string) => [`${at}.avif`, `${at}.webp`];
  /** Every cut the pages ask for. */
  const fronts = [...AGES.slice(1).map((age) => frontCut(opening(age).slug)), LITURGY_TODAY.picture];
  // An event is a row on its age's page, and at the foot of the events it stands beside.
  const rows = publishedEvents().filter((e) => e.media);

  it("are there in both forms, each with its preview, and light", () => {
    for (const at of fronts) for (const f of cuts(at)) {
      expect(existsSync(file(f)), f).toBe(true);
      expect(statSync(file(f)).size, f).toBeLessThan(160 * 1024);
    }
    for (const e of rows) for (const f of cuts(smallCut(e.slug))) {
      expect(existsSync(file(f)), f).toBe(true);
      expect(statSync(file(f)).size, f).toBeLessThan(40 * 1024);
    }
    for (const age of AGES.slice(1)) expect(TILE_PREVIEW[`front/${opening(age).slug}`], age).toMatch(/^data:image\//);
    expect(TILE_PREVIEW["front/liturgy-today"]).toMatch(/^data:image\//);
    for (const e of rows) expect(TILE_PREVIEW[`small/${e.slug}`], e.slug).toMatch(/^data:image\//);
    for (const age of AGES) expect(HISTORY_MEDIA_PREVIEW[opening(age).media!.hero], age).toMatch(/^data:image\//);
  });

  it("are no more than the pages ask for, so the apps and the website carry nothing nobody sees", () => {
    const there = (dir: string) => readdirSync(file(`/history/media/${dir}`)).map((f) => `/history/media/${dir}/${f}`).sort();
    expect(there("front")).toEqual(fronts.flatMap(cuts).sort());
    expect(there("small")).toEqual(rows.flatMap((e) => cuts(smallCut(e.slug))).sort());
  });

  it("are cut where the faces are, only for an event that opens an age", () => {
    const openings = AGES.map((age) => opening(age).slug);
    for (const slug of Object.keys(OPENING_FOCUS)) expect(openings, slug).toContain(slug);
    for (const focus of Object.values(OPENING_FOCUS)) expect(focus).toMatch(/^\d{1,3}% \d{1,3}%$/);
  });

  it("that stand as themselves say whose they are, by what licence, and where from", () => {
    const { credit } = LITURGY_TODAY;
    expect(credit.says).toMatch(/Photograph by /);
    expect(credit.licence).toMatch(/^CC BY(-SA)? \d/);
    expect(credit.deed).toMatch(/^https:\/\/creativecommons\.org\/licenses\//);
    const front = readFileSync(join(root, "components", "history", "HistoryFront.tsx"), "utf8");
    for (const part of ["{credit.says}", "{credit.licence}", "href={credit.deed}", "href={credit.source}"]) expect(front).toContain(part);
    // And every cut made from an event's picture stands in the record of their rights.
    const rights = readFileSync(join(root, "docs", "licensing", "HISTORY_MEDIA.md"), "utf8");
    for (const word of ["/history/media/front/", "/history/media/small/", "liturgy-today", "Vmenkov"]) expect(rights, word).toContain(word);
  });
});
