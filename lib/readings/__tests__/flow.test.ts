import { afterEach, beforeEach, describe, expect, it } from "vitest";

import daily from "@/data/calendar/daily-readings.json";
import movable from "@/data/calendar/movable-readings.json";
import official from "@/data/calendar/official-readings.json";
import { localDay } from "@/lib/player/chantAsk";
import {
  READINGS_RULE,
  finishReadingsFlow,
  goToReading,
  hrefOf,
  leadsOn,
  leaveReadingsFlow,
  placeHere,
  startReadingsFlow,
  type FlowItem,
  type ReadingsFlow,
} from "@/lib/readings/flow";
import { inRanges, placesOf } from "@/lib/readings/places";

type Ref = { book: string; chapter: number; from: number; to: number; label: string };

function refsIn(node: unknown, out: Ref[] = []): Ref[] {
  if (Array.isArray(node)) node.forEach((n) => refsIn(n, out));
  else if (node && typeof node === "object") {
    const r = node as Partial<Ref>;
    if (typeof r.book === "string" && Number.isInteger(r.chapter) && Number.isInteger(r.from) && typeof r.label === "string") out.push(r as Ref);
    Object.values(node).forEach((n) => refsIn(n, out));
  }
  return out;
}

describe("the verses a reading covers in its chapter", () => {
  it("starts every reading the calendar holds at its first verse", () => {
    const refs = [...refsIn(daily), ...refsIn(movable), ...refsIn(official)];
    expect(refs.length).toBeGreaterThan(300);
    const wrong = refs.filter((r) => placesOf(r.label, r)[0].ranges[0][0] !== r.from).map((r) => r.label);
    expect(wrong).toEqual([]);
  });

  it("says whether a verse is one of them", () => {
    const spans: [number, number][] = [
      [9, 13],
      [24, 28],
    ];
    expect([8, 9, 13, 14, 23, 24, 28, 29].map((v) => inRanges(v, spans))).toEqual([false, true, true, false, false, true, true, false]);
  });
});

describe("the walk through today's readings", () => {
  const local = new Map<string, string>();
  const session = new Map<string, string>();
  const store = (m: Map<string, string>) => ({
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
    removeItem: (k: string) => void m.delete(k),
  });
  beforeEach(() => {
    local.clear();
    session.clear();
    Object.defineProperty(globalThis, "window", {
      configurable: true,
      value: { localStorage: store(local), sessionStorage: store(session), dispatchEvent: () => true },
    });
    Object.defineProperty(globalThis, "CustomEvent", { configurable: true, value: class { constructor(public type: string) {} } });
  });
  afterEach(() => {
    // @ts-expect-error -- the node test environment has no window of its own.
    delete globalThis.window;
  });

  const items: FlowItem[] = [
    { places: [{ book: "1-thessalonians", chapter: 5, ranges: [[9, 13], [24, 28]] }], label: "1 Thessalonians 5:9-13, 24-28", kind: "epistle" },
    { places: [{ book: "luke", chapter: 13, ranges: [[31, 35]] }], label: "Luke 13:31-35", kind: "gospel" },
  ];

  it("opens each reading at its first verse", () => {
    expect(items.map(hrefOf)).toEqual(["/bible/1-thessalonians/5#v9", "/bible/luke/13#v31"]);
  });

  it("goes on reading by reading, keeps the day when done, and forgets the walk", () => {
    startReadingsFlow(items);
    expect(JSON.parse(session.get("purify:readings.walk")!)).toMatchObject({ at: 0, part: 0, day: localDay() });
    goToReading(1);
    expect(JSON.parse(session.get("purify:readings.walk")!).at).toBe(1);
    goToReading(9);
    expect(JSON.parse(session.get("purify:readings.walk")!).at).toBe(1);
    finishReadingsFlow();
    expect(session.has("purify:readings.walk")).toBe(false);
    // The day is kept as a prayer rule keeps it, so the streak counts it.
    const dates = JSON.parse(local.get(`purify.prayers.${READINGS_RULE}.dates`)!) as string[];
    expect(dates).toHaveLength(1);
    expect(dates[0]).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  // Hebrews 12:25-26, 13:22-25: the Epistle of 29 December 2026, read in two chapters.
  const runsOn: FlowItem = {
    places: [
      { book: "hebrews", chapter: 12, ranges: [[25, 26]] },
      { book: "hebrews", chapter: 13, ranges: [[22, 25]] },
    ],
    label: "Hebrews 12:25-26, 13:22-25",
    kind: "epistle",
  };

  it("goes through each chapter of a reading that runs on, before the next reading", () => {
    startReadingsFlow([runsOn, items[1]]);
    const at = () => JSON.parse(session.get("purify:readings.walk")!) as ReadingsFlow;
    expect([at().at, at().part]).toEqual([0, 0]);
    goToReading(0, 1);
    expect([at().at, at().part]).toEqual([0, 1]);
    goToReading(0, 7);
    expect(at().part).toBe(1);
    goToReading(1);
    expect([at().at, at().part]).toEqual([1, 0]);
  });

  it("has somewhere to lead when there is one reading in two chapters, and nowhere when it is one passage", () => {
    expect(leadsOn([runsOn])).toBe(true);
    expect(leadsOn(items)).toBe(true);
    expect(leadsOn([items[1]])).toBe(false);
    expect(leadsOn([])).toBe(false);
  });

  it("knows which part of the reading a chapter shows, also when the page was turned by hand or the reading comes back to it", () => {
    const flow = (part: number, item = runsOn): ReadingsFlow => ({ day: localDay(), items: [item], at: 0, part });
    expect(placeHere(flow(0), "hebrews", 12)).toBe(0);
    expect(placeHere(flow(0), "hebrews", 13)).toBe(1);
    expect(placeHere(flow(1), "hebrews", 12)).toBe(0);
    expect(placeHere(flow(0), "hebrews", 11)).toBe(-1);
    expect(placeHere(null, "hebrews", 12)).toBe(-1);
    const holyThursday: FlowItem = { label: "Matthew 26:2-20; John 13:3-17; Matthew 26:21-39", kind: "gospel", places: placesOf("Matthew 26:2-20; John 13:3-17; Matthew 26:21-39", { book: "matthew", chapter: 26, from: 2, to: 20 }) };
    expect(placeHere(flow(1, holyThursday), "matthew", 26)).toBe(2);
    expect(placeHere(flow(0, holyThursday), "matthew", 26)).toBe(0);
  });

  it("does not take up a walk kept before readings had places", () => {
    session.set("purify:readings.flow", JSON.stringify({ day: localDay(), at: 0, items: [{ book: "luke", chapter: 13, ranges: [[31, 35]], label: "Luke 13:31-35", kind: "gospel" }] }));
    goToReading(0);
    expect(session.has("purify:readings.walk")).toBe(false);
    // Nor one that lost its places on the way.
    session.set("purify:readings.walk", JSON.stringify({ day: localDay(), at: 0, items: [{ label: "Luke 13:31-35", kind: "gospel" }] }));
    goToReading(0);
    expect(JSON.parse(session.get("purify:readings.walk")!).part).toBeUndefined();
  });

  it("can be left without keeping the day", () => {
    startReadingsFlow(items);
    leaveReadingsFlow();
    expect(session.has("purify:readings.walk")).toBe(false);
    expect(local.has(`purify.prayers.${READINGS_RULE}.dates`)).toBe(false);
  });
});
