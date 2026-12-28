// The five icons of the apps' bottom bar, exactly as Ven saw them drawn when he said yes (note 79, 2026-12-28:
// "perfect let's lock that in").
//
// What a reader would notice if this broke: thin or closed-up icons again, an open tab told by its colour alone, or a
// brighter spot where two lines of an icon cross. Section 25 of scripts/export-walk.mjs measures them in the built app.
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { BarIcon, OPEN, RESTING, type BarIconName } from "@/components/ui/icons/tab/BarIcon";
import { LINES, SOLID, svg } from "../../../docs/plans/v2.1/suggestions/notes/65-bottom-bar/icons/icons.mjs";

const bar = readFileSync("components/nav/MobileTabBar.tsx", "utf8");
const names = Object.keys(RESTING) as BarIconName[];
/** The drawing alone, however the head is written. */
const drawn = (markup: string) => markup.replace(/^<svg[^>]*>/, "").replace(/><\/path>/g, "/>").replace(/\s+\/>/g, "/>").replace(/<\/svg>$/, "");
const weight = (markup: string) => /^<svg[^>]*stroke-width="([\d.]+)"/.exec(markup)?.[1];
const ours = (name: BarIconName, open: boolean) => renderToStaticMarkup(createElement(BarIcon, { name, open }));

describe("the bar's five icons", () => {
  it("are the ones he said yes to, at rest and open", () => {
    expect(names).toEqual(Object.keys(LINES));
    for (const name of names) {
      expect(RESTING[name], name).toEqual(LINES[name]);
      expect({ w: 2, ...OPEN[name] }, name).toEqual({ w: 2, ...SOLID[name] });
      for (const open of [false, true]) {
        expect(drawn(ours(name, open)), `${name}, ${open}`).toBe(drawn(svg(name, open)));
        expect(weight(ours(name, open)), `${name}, ${open}`).toBe(weight(svg(name, open)));
      }
    }
  });

  it("at rest are one path each, so no line shines where it crosses another", () => {
    for (const name of names) expect(ours(name, false).match(/<path/g), name).toHaveLength(1);
  });

  it("open are told by their shape: filled, or for the cross a line half again as strong", () => {
    for (const name of names.filter((n) => n !== "discover")) expect(ours(name, true), name).toContain('fill="currentColor"');
    expect(OPEN.discover.w! / RESTING.discover.w!).toBeGreaterThan(1.3);
  });

  it("stand in the bar at 26, solid on the open tab, with an ink and a word as strong as they are", () => {
    expect(ours("today", false)).toMatch(/^<svg width="26" height="26" viewBox="0 0 24 24"/);
    expect(bar).toContain('<BarIcon key={active ? "on" : "off"} name={key} open={active} className={cn(active && key !== stood && "tab-pop")} />');
    expect(bar).toContain('active ? "text-paper" : "text-paper/70 hover:text-paper/80"');
    expect(bar).toContain("font-sans font-semibold transition-colors");
    expect([...bar.matchAll(/^ {6}key: "(\w+)"/gm)].map((m) => m[1])).toEqual(names);
  });

  it("are the bar's own: the drawings other screens use are where they were", () => {
    for (const file of ["Sun", "User", "tab/BookOpen", "tab/OrthodoxCross", "tab/PrayingHands"]) {
      expect(readFileSync(`components/ui/icons/${file}.tsx`, "utf8").length, file).toBeGreaterThan(200);
    }
  });
});
