// Discover's wall on a phone (2.1, N26 and N30): one great picture, windows three across, and the last door the smallest.
//
// His words, January 1, 2027: the testers find Discover too dark, and "it's fits the purify aesthetic"; of its doors,
// "find a parish should technically be smaller since it's less of a priority then the other buttons". And before that,
// 2026-12-27: "just looks too cramped in". Seen on the screen: four of twelve doors stood on a first screen, and the rest
// were a long way down.

import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/link", () => ({ default: ({ href, children, ...rest }: { href: string; children: ReactNode }) => createElement("a", { href, ...rest }, children) }));
vi.mock("@/lib/onboarding/useSpace", () => ({ useSpace: () => ({ level: null, background: null }) }));

import { ART, carryKey, DOOR_ART } from "@/lib/art/art";
import { mergeOrder, ORDER_KEY, orderPrepaint, PREPAINT_ID } from "@/lib/discover/doorOrder";
import { ARCH, CUTS, cutStyle, placeOf, PLACES_PREPAINT, type Place } from "@/lib/discover/doorWall";

const read = (file: string) => fs.readFileSync(path.join(process.cwd(), file), "utf8").replace(/\r\n/g, "\n");
const CSS = read("components/discover/door-wall.css").replace(/\/\*[\s\S]*?\*\//g, "");
const WALL = read("components/discover/DoorWall.tsx");
const DISCOVER = read("components/mobile/DiscoverMobile.tsx");
/** The doors in their first order, as the page lists them. */
const FIRST = [...DISCOVER.matchAll(/href: "(\/[a-z]+)"/g)].map((m) => m[1]);
const places = (doors: number): Place[] => Array.from({ length: doors }, (_, i) => placeOf(i, doors));

describe("the places of the doors", () => {
  it("are one great picture, nine windows in three rows, a wide door and the smallest", () => {
    expect(FIRST).toHaveLength(12);
    expect(places(12)).toEqual(["great", ...Array(9).fill("arch"), "wide", "small"]);
    // Find a parish is the last of the first order, and so the smallest (N30).
    expect(FIRST.at(-1)).toBe("/parishes");
  });

  it("leave no hole in a row, whatever the number of doors", () => {
    const cells: Record<Place, number> = { great: 0, arch: 1, wide: 2, small: 1 };
    for (let doors = 7; doors <= 16; doors++) {
      const all = places(doors);
      expect(all[0], String(doors)).toBe("great");
      expect(all.at(-1), String(doors)).toBe("small");
      expect(all.filter((p) => p === "arch").length % 3, `${doors} doors: whole rows of windows`).toBe(0);
      expect(all.reduce((n, p) => n + cells[p], 0) % 3, `${doors} doors`).toBe(0);
    }
  });

  it("follow the reader's own order before the page has started: the script lays the places the wall will draw", () => {
    const kept = ["/parishes", "/chants", "/saints"];
    for (const first of [FIRST, FIRST.filter((d) => d !== "/shop"), FIRST.slice(0, 7)]) {
      const style: { id: string; textContent: string; order?: string[] } = { id: "", textContent: "" };
      const doors = first.map((href, i) => {
        const at: Record<string, string> = { "data-door": href, "data-place": placeOf(i, first.length) };
        return { getAttribute: (k: string) => at[k], setAttribute: (k: string, v: string) => void (at[k] = v), at };
      });
      let added = false;
      const sandbox = {
        localStorage: { getItem: (k: string) => (k === ORDER_KEY ? JSON.stringify(kept) : null) },
        document: {
          createElement: () => style,
          head: { appendChild: () => void (added = true) },
          getElementById: (id: string) => (added && id === PREPAINT_ID ? style : null),
          querySelectorAll: (selector: string) => (selector === "[data-door-tiles]>[data-door]" ? doors : []),
        },
      };
      // Nothing kept, nothing touched.
      vm.runInNewContext(PLACES_PREPAINT, sandbox);
      expect(doors.map((d) => d.at["data-place"])).toEqual(places(first.length));
      vm.runInNewContext(orderPrepaint(first) + PLACES_PREPAINT, sandbox);
      const order = mergeOrder(first, kept);
      for (const d of doors) expect(d.at["data-place"], d.at["data-door"]).toBe(placeOf(order.indexOf(d.at["data-door"]), order.length));
    }
    // It runs right after the wall, with the website's nonce.
    expect(DISCOVER).toMatch(/<DiscoverLibrary[\s\S]*\/>\s*<script nonce=\{nonce\} suppressHydrationWarning dangerouslySetInnerHTML=\{\{ __html: PLACES_PREPAINT \}\} \/>/);
  });
});

describe("the drawings in them", () => {
  it("are each cut at their own subject, which stays inside the drawing", () => {
    for (const key of Object.values(DOOR_ART)) expect(CUTS[key], key).toBeTruthy();
    for (const [key, cut] of Object.entries(CUTS)) {
      const style = cutStyle(ART[key as keyof typeof ART]);
      const [across] = String(style["--arch"]).split(" ").map(parseFloat);
      expect(across, key).toBeGreaterThanOrEqual(0);
      expect(across, key).toBeLessThanOrEqual(100);
      // Nearer, and never so near or so high that the drawing ends inside its window.
      expect(Number(style["--near"]), key).toBeGreaterThanOrEqual(1);
      expect(Number(style["--up"]), key).toBeGreaterThanOrEqual(0);
      expect(Number(style["--near"]) - Number(style["--up"]), key).toBeGreaterThanOrEqual(0.94 - 0.001);
      // Sharp: no drawing is stretched past a quarter of its own size in a window on his phone (122 points wide, 2.8125).
      expect((122 * ARCH * cut.near * 2.8125) / ART[key as keyof typeof ART].height, key).toBeLessThan(1.26);
    }
    expect(CSS).toContain(`--tall: max(calc(var(--third) * ${ARCH}), var(--least, 0rem));`);
  });

  it("are the looks' own colors, and the great one melts into the page", () => {
    expect(CSS).toMatch(/html:not\(\[data-reading-mode="parchment"\]\) \.door-wall > \[data-place="great"\] \.door-frame \{\s*--shade: var\(--page\);/);
    expect(CSS).toMatch(/html\[data-reading-mode="parchment"\] \.door-wall > \[data-place="great"\] \.door-frame \{\s*--lit: var\(--page\);/);
    expect(CSS.replace(/^.*mask-image:.*$/gm, "")).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
  });

  it("travel into the page a door opens, and their words with neither page", async () => {
    const { DoorWall } = await import("@/components/discover/DoorWall");
    const html = renderToStaticMarkup(createElement(DoorWall, { doors: [{ href: "/saints", title: "Saints", line: "Lives and writings", art: ART.saints, carry: carryKey("saints") }] }));
    expect(html).toMatch(/data-tile-picture="" data-carry="place:saints"/);
    expect(html).toMatch(/data-carry-over="" class="door-words"/);
    expect(DISCOVER).toContain("carry: carryKey(DOOR_ART[e.href]),");
  });
});

describe("the wall on the screen", () => {
  it("lays ten doors on a phone's first screen: the great picture takes what three rows of windows leave", () => {
    expect(CSS).toContain("--high: clamp(calc(var(--under) + 8.75rem), calc(var(--screen) - var(--tab-bar-h) - var(--inset-bottom, 0px) - 3 * var(--tall) - 4 * var(--gap) - 1.75rem), calc(var(--under) + 13rem));");
    // 1rem is 17px. His phone: 434 by 964, 46 above and 24 below; the tab bar stands 80 high.
    const rem = 17, w = 434, h = 964, under = 3.75 * rem + 1 + 46, gap = 0.75 * rem;
    const tall = ((w - 2 * 1.25 * rem - 2 * gap) / 3) * ARCH;
    const great = Math.min(Math.max(under + 8.75 * rem, h - 80 - 24 - 3 * tall - 4 * gap - 1.75 * rem), under + 13 * rem);
    const wall = great + 3 * (gap + tall);
    expect(wall).toBeLessThanOrEqual(h - 80 - 24);
    // And the tops of the last two show over the tab bar, so that nobody takes the tenth for the last.
    expect(h - 80 - 24 - (wall + gap)).toBeGreaterThan(1.5 * rem);
  });

  it("stands three across on a phone, two with the largest letters, six on a tablet", () => {
    expect(CSS).toContain("grid-template-columns: repeat(auto-fill, minmax(max(calc(5.5rem * var(--letters, 1)), calc((100% - 2 * var(--gap)) / 3 - 0.5px)), 1fr));");
    expect(CSS).toMatch(/@media \(min-width: 768px\) \{\s*\.door-wall \{[^}]*grid-template-columns: repeat\(6, minmax\(0, 1fr\)\);/);
  });

  it("says every name whole, and every line: nothing is cut short", () => {
    expect(CSS).not.toMatch(/line-clamp|text-overflow|ellipsis|white-space: nowrap/);
    expect(WALL).not.toMatch(/line-clamp|truncate|text-ellipsis/);
    expect(CSS).toMatch(/font-size: clamp\(13px, calc\(var\(--third\) \* 0\.134\), var\(--text-ui\)\);/);
  });

  it("parts its lines between words: no word is cut to even two lines, and no small one is left alone on the first", () => {
    // With `hyphens: auto` the browser evened "The faith, explained" into "The / faith, explained", and cut a word to do it in
    // thirteen languages ("Histo-ria ortodoxa"). A word wider than its window parts where it is written to
    // (lib/discover/parted.ts). Each name in every language, measured: scripts/export-walk.mjs, section 93.
    expect(CSS).toMatch(/\.door-line \{\s*overflow-wrap: break-word;\s*hyphens: manual;/);
    expect(CSS).toMatch(/\.door-name > \[data-tile-name\] \{[^}]*hyphens: manual;/);
    expect(CSS).not.toMatch(/hyphens: auto/);
  });

  it("stands the number of what is new beside the name's last word, and over its end where the word fills its window", () => {
    // Beside the whole name it stood at the picture's far edge once a name had two lines, and took a third of a window from the
    // word, which broke in two (the check of Android 126, find 10). Measured: scripts/export-walk.mjs, section 93.
    expect(CSS).toMatch(/\.door-last \{\s*display: inline-flex;\s*flex-wrap: wrap-reverse;/);
    expect(WALL).not.toContain("NewCount");
  });

  it("moves one thing with the finger, the great picture, and nothing with motion off", () => {
    const moving = [...CSS.matchAll(/([^{}]+)\{[^{}]*\banimation:/g)].map((m) => m[1].trim());
    expect(moving).toEqual([':where([data-motion="full"]) [data-place="great"] .door-scene']);
    expect(CSS).toMatch(/@keyframes door-great-away \{\s*to \{\s*transform: translate3d\(0, 18%, 0\);/);
  });

  it("leaves the bar clear over the great picture, and not in a light look", () => {
    // It closes as soon as the page moves: a drawing's brightest came up behind the bar's own name.
    expect(WALL).toContain("useBarOverPicture(picture, edge);");
    expect(CSS).toMatch(/\.door-edge \{[^}]*top: calc\(var\(--under\) \+ 0\.75rem\);/);
    for (const rule of CSS.match(/html:not\([^)]*\):has\(\.door-wall\)[^{]*\{/g) ?? []) expect(rule).toContain('[data-reading-mode="parchment"], [data-bar-solid]');
    expect(CSS).toMatch(/:has\(\.door-wall\) \[data-tab-topbar\] \{\s*background-color: transparent;/);
  });

  it("is what holds its place while it comes", () => {
    const outline = read("app/(app)/discover/loading.tsx");
    expect(outline).toContain('import "@/components/discover/door-wall.css";');
    expect(outline).toContain("data-place={placeOf(i + 1, DOORS)}");
    expect(outline).toContain(`const DOORS = ${FIRST.length};`);
  });
});
