import { readFileSync } from "node:fs";
import { join } from "node:path";

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Segmented } from "@/components/admin/daily/parts";
import { HeatMap, nearestTo } from "@/components/admin/map/HeatMap";
import { ReaderCard, type Session } from "@/components/admin/tabs/TrafficViews";
import { EachDay } from "@/components/admin/traffic/TrafficPhone";

import { rollupArrivals } from "../arrivals";
import { countedFrom, countriesLine, countriesOver, daysOver, namesHeld, namesUnder, usualWords, whoIsHere } from "../trafficPhone";

// The eight mends of the checker's list, and the three breaks no test saw (docs/plans/v2.1/desktop/traffic/check.md).

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");
const PHONE = read("components/admin/traffic/TrafficPhone.tsx");
afterEach(() => vi.unstubAllGlobals());

describe("1. the names under a bar are the bar's own visits", () => {
  const CHROME = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";
  const ANDROID_APP = "Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0 Mobile Safari/537.36 PurifyNative";
  const visit = (referrer: string | null, app = false) => ({ referrer, user_agent: app ? ANDROID_APP : CHROME });
  const rows = [visit("https://mail.google.com/"), visit("https://mail.google.com/"), visit("https://mail.google.com/", true), visit("https://mail.google.com/", true), visit("https://mail.google.com/", true)];

  it("a visit in an app that kept an email's name is counted in the place, and not in its website visits", () => {
    const { places, websiteSources } = rollupArrivals(rows);
    expect(places).toEqual([{ key: "Gmail", label: "Gmail", kind: "email", count: 5, website: { count: 2 } }]);
    const bar = websiteSources.find((s) => s.key === "email")!.count;
    expect(bar).toBe(2);
    expect(namesUnder("email", places, bar, false)).toBe("Gmail 2");
  });

  it("a computer's share of the website's visits, and the file on both, count the same ones", () => {
    expect(read("components/admin/tabs/SourcesTab.tsx").match(/share\(p\.website\.count, data\.websiteSessions\)/g)).toHaveLength(2);
    expect(PHONE).toContain("share(p.website.count, data.websiteSessions)");
  });

  const place = (label: string, count: number, kind = "site") => ({ label, kind, website: { count } });
  const many = Array.from({ length: 16 }, (_, i) => place(`site-${i + 1}.example`, 20 - i));
  const sum = many.reduce((s, p) => s + p.website.count, 0);

  it("more names than stand there are said to be more, and all of them can be opened", () => {
    expect(namesUnder("site", many, sum, false)).toBe("site-1.example 20 · site-2.example 19 · site-3.example 18 · site-4.example 17 · 12 more");
    expect(namesUnder("site", many, sum, true)!.split(" · ")).toHaveLength(16);
    expect(namesHeld(["site", "direct"], many)).toBe(16);
    expect(namesHeld(["site"], many.slice(0, 5))).toBeNull();
    expect(namesUnder("site", many.slice(0, 5), 90, false)!.split(" · ")).toHaveLength(5);
  });

  it("what the route does not name is said as a count", () => {
    expect(namesUnder("site", [place("a.example", 3)], 5, false)).toBe("a.example 3 · others 2");
    expect(namesUnder("site", [], 5, false)).toBeUndefined();
  });

  it("the route names every place, not the first twelve", () => {
    expect(read("app/api/admin/sources/route.ts")).toContain("rollupArrivals(rows, MOST_PLACES)");
  });
});

describe("2. who is here, when it could not be read", () => {
  it("no count is no list, and never an empty site", () => {
    expect(whoIsHere({ liveCount: null, sessions: [] })).toBeNull();
    expect(whoIsHere(null)).toBeNull();
    expect(whoIsHere({ liveCount: 0, sessions: [] })).toEqual([]);
    expect(PHONE).toContain("const sessions = whoIsHere(stats.data);");
  });
});

describe("3. a length of time that is slow, or cannot be read, leaves the way to another", () => {
  it("the lengths of time and the lines stand before a single day was read", () => {
    const html = renderToStaticMarkup(createElement(EachDay));
    expect(html).toContain("Reading the days.");
    for (const word of ["7 days", "30 days", "90 days", "All time", "Visitors", "Page views", "Sign-ups", "Day by day"]) expect(html, word).toContain(word);
  });
});

describe("4. a reader's card ends over the bottom bar", () => {
  it("it stands on the bar as a country's sheet does, and in the middle on a computer", () => {
    vi.stubGlobal("window", { location: { origin: "https://purifyapp.net" } });
    const s: Session = { id: "a", city: null, region: null, country: "Greece", countryCode: "GR", lat: null, lng: null, path: "/", lastSeen: "2026-12-27T00:00:00Z" };
    const card = renderToStaticMarkup(createElement(ReaderCard, { s, now: 0, onClose: () => {} })).match(/<div role="dialog"[^>]*class="([^"]*)"/)![1].split(" ");
    expect(card).toContain("bottom-[calc(82px+env(safe-area-inset-bottom,0px))]");
    expect(card).not.toContain("bottom-0");
    expect(card).toContain("lg:bottom-auto");
    // 82 px is the country's own: 74 of the bar and 8 of air.
    expect(read("components/admin/map/HeatMap.tsx")).toContain('bottom: "calc(74px + env(safe-area-inset-bottom, 0px) + 8px)"');
  });
});

describe("5. no count can be read while the eye is on", () => {
  it("the count in a button is hidden though the button is not", () => {
    expect(PHONE).toContain("All <span className={SENSITIVE}>{n(count)}</span>");
    expect(PHONE).not.toMatch(/`All \$\{/);
  });
  it("so are a picked day and the open country's visits", () => {
    expect(read("components/admin/daily/parts.tsx")).toMatch(/font-sans text-eyebrow tabular-nums \$\{SENSITIVE\}`\}/);
    expect(read("components/admin/map/HeatMap.tsx")).toMatch(/<span className=\{SENSITIVE\}[^>]*>\s*\{byCode\.get\(zoom!\)/);
  });
});

describe("6. a point's readers can be reached on a tablet", () => {
  const map = (key: string, hereIn?: () => string) =>
    renderToStaticMarkup(createElement(HeatMap, { countries: [], total: 0, live: [], periodWord: "today", zoom: null, onZoom: () => {}, regions: null, zoomTotal: 0, chosen: key, onChoose: () => {}, hereIn }));
  it("a country with no land on the map opens as the sheet there too, with who is in it", () => {
    const html = map("MT", () => "Here now");
    expect(html).toContain("Here now");
    expect(html.match(/<div role="dialog"[^>]*class="([^"]*)"/)![1]).not.toContain("md:hidden");
  });
  it("a computer's map keeps its sheet for a phone alone", () => {
    expect(map("MT").match(/<div role="dialog"[^>]*class="([^"]*)"/)![1]).toContain("md:hidden");
  });
  it("the card beside a country names them, as the sheet does", () => {
    expect(read("components/admin/map/HeatMap.tsx").match(/\{hereIn\?\.\(chosen\)\}/g)).toHaveLength(2);
  });
});

describe("7. what a list was counted from", () => {
  it("the countries say so past the most the route reads", () => {
    expect(countriesLine("7d", null)).toBe("Every visit, the apps too.");
    expect(countriesLine("30d", { rows: 40_000 })).toBe("The first 40,000 visits only, the apps too.");
    expect(countriesLine("all", { rows: 40_000 })).toBe("The first 40,000 visits of the last 30 days only, the apps too.");
    expect(PHONE).toContain("desc={countriesLine(span, map.partial)}");
  });
  it("and so do the languages, the browsers and the regions", () => {
    expect(countedFrom(7012, null)).toBe("The last 30 days, counted from 7,012 visits.");
    expect(countedFrom(51_130, { rows: 1000 })).toBe("The last 30 days, counted from 1,000 visits only, so every figure is short.");
  });
});

describe("8. a usual day", () => {
  it("is a computer's own figure: whole as it is, else one decimal", () => {
    expect([1.5, 0.7, 2, 0, 1234.5, null].map(usualWords)).toEqual(["1.5", "0.7", "2", "0", "1,234.5", ""]);
    expect(PHONE).toContain("const usual = usualWords(mid);");
  });
});

describe("three breaks no test saw", () => {
  it("the nearest point answers, not the farthest and not the last drawn", () => {
    const points = [{ id: "far", x: 90, y: 90 }, { id: "near", x: 11, y: 10 }, { id: "last", x: 14, y: 10 }];
    expect(nearestTo(points, [10, 10], "last")).toBe("near");
    expect(nearestTo([], [10, 10], "last")).toBe("last");
  });
  it("the countries are the chosen time's own", () => {
    expect((["1d", "7d", "30d", "all"] as const).map(countriesOver)).toEqual(["1d", "7d", "30d", "30d"]);
    expect(PHONE).toContain("useMapData(countriesOver(span), null, null)");
    expect(PHONE).toContain("span={countriesOver(span)}");
  });
  it("the chart holds every day of its time, today's with them", () => {
    const days = Array.from({ length: 120 }, (_, i) => i);
    expect(daysOver(days, 7)).toEqual([113, 114, 115, 116, 117, 118, 119]);
    expect(daysOver(days, "all")).toHaveLength(120);
    expect(PHONE).toContain("daysOver(read.data?.points ?? [], choice)");
  });
});

describe("Money's lengths of time on a phone", () => {
  it("each button is as wide as its own word, so This month stands inside its own", () => {
    const html = renderToStaticMarkup(createElement(Segmented, { label: "Period", options: [["month", "This month"], ["all", "All"]], value: "month", onChange: () => {}, stretch: "words", tall: true }));
    expect(html.match(/flex-auto !px-1\.5/g)).toHaveLength(2);
    expect(read("components/admin/tabs/MoneyOverviewTab.tsx")).toContain('stretch="words"');
  });
});
