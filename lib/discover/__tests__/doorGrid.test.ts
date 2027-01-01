// Discover's doors as tiles, on a phone and on a computer alike (components/discover/DoorTiles.tsx).
// His word, 2026-12-24, on the design Testers mode showed him: "can you make this design the standard?
// just remove the text for orthodox christians since they already know it". Before it (2.0), on the
// computer's page: "the https://purifyapp.net/discover design is outdated", so the computer draws the
// phone's own doors and never a list of its own.

import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/link", () => ({ default: ({ href, children, ...rest }: { href: string; children: ReactNode }) => createElement("a", { href, ...rest }, children) }));
const said: { level: Level | null; background: Background | null } = { level: null, background: null };
vi.mock("@/lib/onboarding/useSpace", () => ({ useSpace: () => said }));

import { ART } from "@/lib/art/art";
import { ORDER_KEY, orderPrepaint } from "@/lib/discover/doorOrder";
import type { Background, Level } from "@/lib/onboarding/space";

const read = (...p: string[]) => fs.readFileSync(path.join(process.cwd(), ...p), "utf8");
const PAGE = read("app", "(app)", "discover", "page.tsx");
const TILES = read("components", "discover", "DoorTiles.tsx");
const code = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "").replace(/\{\/\*[\s\S]*?\*\/\}/g, "");

const DOORS = [
  { href: "/saints", title: "Saints", line: "The lives of the saints.", art: ART.saints, count: createElement("i", { "data-new-count": "saints" }, "2") },
  { href: "/reading", title: "Reading room", line: "The Fathers, read whole.", art: ART.reading },
  { href: "/community", title: "Community", line: "Talk about the faith.", art: ART.chat, badge: createElement("i", { "data-unread": "" }) },
];

async function tiles(wide = false, level: Level | null = null, background: Background | null = null): Promise<string> {
  Object.assign(said, { level, background });
  const { DoorTiles } = await import("@/components/discover/DoorTiles");
  return renderToStaticMarkup(createElement(DoorTiles, { doors: DOORS, wide }));
}

describe("Discover's doors", () => {
  it("are one list and one tile, on a phone and on a computer", () => {
    expect(code(PAGE)).toContain("<DoorTiles wide doors={discoverTiles()} />");
    expect(read("components", "mobile", "DiscoverMobile.tsx")).toMatch(/<DiscoverLibrary\s+tiles=\{discoverTiles\(\)\}/);
    expect(read("components", "discover", "DiscoverLibrary.tsx")).toContain("<DoorTiles doors={tiles} />");
  });

  it("each open their place, with its own picture, its name, and what is new or unread beside it", async () => {
    for (const wide of [false, true]) {
      const html = await tiles(wide);
      expect(html).toContain(wide ? 'data-door-grid=""' : 'data-door-tiles=""');
      expect(html).not.toContain(wide ? 'data-door-tiles=""' : 'data-door-grid=""');
      for (const door of DOORS) {
        expect(html, door.href).toContain(`data-door="${door.href}"`);
        expect(html, door.href).toContain(`href="${door.href}"`);
        expect(html, door.href).toContain(door.title);
        expect(html, door.href).toContain(`srcSet="${door.art.avif}"`);
        expect(html, door.href).toContain(`src="${door.art.webp}"`);
      }
      // The first look at this design had lost both marks: the new counts and Community's unread dot.
      expect(html).toContain('data-new-count="saints"');
      expect(html).toContain("data-unread");
    }
  });

  it("carry the app's line for everyone but a reader who has said they are Orthodox", async () => {
    const lines = async (level: Level | null, background: Background | null) => ((await tiles(false, level, background)).match(/data-door-line=""/g) ?? []).length;
    // "since they already know it": baptized Orthodox, or Orthodox with nothing said after it.
    expect(await lines("practicing", "orthodox")).toBe(0);
    expect(await lines("practicing", "prefer-not")).toBe(0);
    expect(await lines(null, "orthodox")).toBe(0);
    // A learner, a newcomer, one preparing to be received, and a stranger who has said nothing.
    expect(await lines("learning", "prefer-not")).toBe(DOORS.length);
    expect(await lines("learning", "orthodox")).toBe(DOORS.length);
    expect(await lines("inquirer", "catholic")).toBe(DOORS.length);
    expect(await lines(null, null)).toBe(DOORS.length);
    for (const door of DOORS) expect(await tiles(true)).toContain(door.line);
  });

  it("keep their words inside the picture, the line under the name", async () => {
    // Note 66, his words: "put the text in the box and then make the box bigger rather than under".
    for (const wide of [false, true]) {
      const html = await tiles(wide);
      for (const door of DOORS) {
        const tile = html.slice(html.indexOf(`data-door="${door.href}"`)).split("</li>")[0];
        expect(tile, door.href).toMatch(/data-tile-picture=""[\s\S]*class="tile-foot [\s\S]*data-tile-name=""[\s\S]*data-door-line=""[^>]*>[^<]+<\/span><\/span><\/span><\/a>$/);
      }
    }
  });

  it("keep long words readable: their own shade, under more than a name and one line alone", () => {
    // "New here? Start here" in Georgian stood across the lit doorway at 2.6:1 (checkMock, by its pixels, 2026-12-24).
    const css = read("app", "globals.css");
    expect(TILES).toContain('className="tile-foot absolute inset-x-0 bottom-0 block px-5 pb-[18px]"');
    const past = Number(/\.tile-foot::before \{[^}]*height: clamp\(0px, calc\(\(100% - (\d+)px\) \* 100\), calc\(100% \+ 24px\)\);/.exec(css)![1]);
    // A tile's name is 22 and its line 15 (app/globals.css, "Letters").
    const letter = (name: string) => Number(new RegExp(`--text-${name}: (\\d+)px;`).exec(css)![1]);
    const name = letter(/text-(title-sm) font-semibold leading-\[1\.15\]/.exec(TILES)![1]) * 1.15;
    const says = /mt-1\.5 block font-sans text-(ui) leading-\[([\d.]+)\]/.exec(TILES)!;
    const [size, leading] = [letter(says[1]), Number(says[2])];
    const [foot, gap, line] = [18, 6, size * leading]; // pb-[18px], mt-1.5
    expect(foot + name + gap + line).toBeLessThan(past - 4);
    expect(foot + name + gap + 2 * line).toBeGreaterThan(past + 4);
    expect(foot + 2 * name + gap + line).toBeGreaterThan(past + 4);
  });

  it("never cut a line short", () => {
    expect(TILES).not.toMatch(/line-clamp|truncate|text-ellipsis/);
  });

  it("stand one across on a phone, two on a tablet and three on a computer, and so does what holds their place", async () => {
    // Of the three ways drawn for him, 2026-12-27: "b for discovers design".
    const grid = "grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5 lg:grid-cols-3";
    expect(await tiles()).toContain(`data-door-tiles="" class="${grid}"`);
    expect(await tiles(true)).toContain(`data-door-grid="" class="${grid}"`);
    const outline = read("app", "(app)", "discover", "loading.tsx");
    expect(outline).toContain(`className="${grid}"`);
    for (const shape of ["aspect-[11/5]", "md:aspect-[16/9]", "rounded-[22px]"]) {
      expect(TILES).toContain(shape);
      expect(outline).toContain(shape);
    }
  });

  it("melt into the look's own card, their words in the look's own ink", () => {
    // Until January 1, 2027 a door was Dark's own in every look (dark-island), a black box on pink paper.
    expect(TILES).not.toContain("dark-island");
    expect(TILES).toContain('className="tile relative block aspect-[11/5]');
    expect(TILES).not.toMatch(/#[0-9a-fA-F]{3,8}\b|text-white|text-black/);
  });

  it("keep no row of pills and no icon cards for the library (his floating pills rule, 2026-11-10)", () => {
    const page = code(PAGE);
    expect(page).not.toMatch(/rounded-pill/);
    expect(page).not.toMatch(/ICON_TILE|STUDY_MODES|QUICK/);
    expect(page).not.toMatch(/components\/ui\/icons\//);
  });

  it("take the reader's own order before the first paint, the computer's by the phone's script", () => {
    const added: { textContent: string }[] = [];
    const sandbox = {
      localStorage: { getItem: (k: string) => (k === ORDER_KEY ? JSON.stringify(["/community", "/saints", "/reading"]) : null) },
      document: { createElement: () => ({ id: "", textContent: "" }), head: { appendChild: (el: { textContent: string }) => added.push(el) } },
    };
    vm.runInNewContext(orderPrepaint(DOORS.map((d) => d.href)), sandbox);
    expect(added[0].textContent).toContain('[data-door-grid])>[data-door="/community"]{order:0}');
    expect(added[0].textContent).toContain('[data-door-grid])>[data-door="/reading"]{order:2}');
  });
});
