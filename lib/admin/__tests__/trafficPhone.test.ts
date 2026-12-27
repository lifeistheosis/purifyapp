import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { ADMIN_PAGES, phoneViewOf, phoneViews, searchViews, tabViews } from "../pages";

// Traffic on a phone (docs/plans/v2.1/traffic-phone/README.md): seven views become four, and none of the seven is lost.

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");
const TRAFFIC = ADMIN_PAGES.find((p) => p.id === "traffic")!;

describe("the views of a page on a phone", () => {
  it("Traffic's are four words, which 360 px holds uncut", () => {
    expect(phoneViews(TRAFFIC).map((v) => v.label)).toEqual(["Now", "Where from", "New readers", "In use"]);
  });

  it("each view the rail has is held by one of them, so every link to it still opens it", () => {
    for (const view of tabViews(TRAFFIC)) {
      const by = phoneViews(TRAFFIC).filter((v) => v.tab === view.tab || v.holds.includes(view.tab));
      expect(by.map((v) => v.label), view.tab).toHaveLength(1);
      expect(phoneViewOf(TRAFFIC, view.tab)).toBe(by[0].tab);
    }
  });

  it("the search says a phone's own names, and still finds each view by the rail's", () => {
    const listed = searchViews(TRAFFIC, true);
    expect(listed.map((v) => v.label)).toEqual(["Traffic: Now", "Traffic: Where from", "Traffic: New readers", "Traffic: In use"]);
    for (const view of tabViews(TRAFFIC)) expect(listed.filter((v) => v.also?.includes(view.label)), view.label).toHaveLength(1);
    expect(searchViews(TRAFFIC, false).map((v) => v.label)).toContain("Traffic: Sources");
  });

  it("every other page keeps its own", () => {
    for (const page of ADMIN_PAGES.filter((p) => p.id !== "traffic")) {
      expect(phoneViews(page).map((v) => v.tab), page.id).toEqual(tabViews(page).map((v) => v.tab));
    }
  });
});

describe("the bar over every page on a phone", () => {
  // His word, 2026-12-25: "the top bar should always stay consistent throughout the app."
  it("is the app's own bar: its height, the name's letter, then search and the bell last", () => {
    const APP = read("components/mobile/MobileHeader.tsx");
    const BAR = read("components/admin/PhoneFrame.tsx");
    // If the app's bar changes, this one follows it: 0.5rem, a 2.75rem row and 0.5rem are 3.75rem.
    expect(APP).toContain("border-b border-paper/8 bg-night py-2");
    expect(APP).toContain("flex h-11 items-center gap-2");
    expect(APP).toMatch(/<SearchTrigger iconSize=\{24\}[^>]*>\s*<NotificationsButton \/>/);
    expect(BAR).toContain("flex h-15 items-center gap-2");
    expect(BAR).toContain('style={{ ...ink, fontWeight: 600, letterSpacing: "-0.01em" }}');
    const order = ["<AdminStreamerToggle compact", "<Search size={24}", "<ActivityFeed strip={false} bar"].map((b) => BAR.indexOf(b));
    expect(order.every((at, i) => at > 0 && (i === 0 || at > order[i - 1]))).toBe(true);
    expect(read("components/admin/ActivityFeed.tsx")).toContain("<Bell size={24} filled={unseen > 0} />");
  });
});

describe("what a phone draws", () => {
  const VIEWS = read("components/admin/traffic/TrafficPhone.tsx");

  it("a figure that could not be read says so, and is never a 0", () => {
    expect(VIEWS).toContain('known ? n(value) : reading ? "Reading" : "Not read"');
  });

  it("a finger on a point opens its country, and the nearest point answers", () => {
    expect(VIEWS).toContain("onLive={pressed}");
    expect(read("components/admin/map/HeatMap.tsx")).toContain("onLive(e.detail ? nearest(e.clientX, e.clientY, p.id) : p.id)");
  });
});
