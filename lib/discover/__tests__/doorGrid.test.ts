// Discover's doors on a computer, as tiles (components/discover/DoorTiles.tsx), and what they share with the phone's
// wall (components/discover/DoorWall.tsx; ./doorWall.test.ts): the doors, their pictures, names, lines and marks.
// His word, 2026-12-24, on the design Testers mode showed him: "can you make this design the standard?
// just remove the text for orthodox christians since they already know it". Before it (2.0), on the
// computer's page: "the https://purifyapp.net/discover design is outdated", so the computer draws the
// phone's own doors and never a list of its own.

import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { createElement, Fragment, type ReactNode } from "react";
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
  // Its name with what is new beside the last word, as DoorName draws it (./parted.test.ts).
  { href: "/saints", says: "Saints", title: createElement(Fragment, null, "Saints", createElement("i", { "data-new-count": "saints" }, "2")), line: "The lives of the saints.", art: ART.saints },
  { href: "/reading", says: "Reading room", title: "Reading room", line: "The Fathers, read whole.", art: ART.reading },
  { href: "/community", says: "Community", title: "Community", line: "Talk about the faith.", art: ART.chat, badge: createElement("i", { "data-unread": "" }) },
];

/** The doors as the computer draws them, or as a phone does. */
async function tiles(phone = false, level: Level | null = null, background: Background | null = null): Promise<string> {
  Object.assign(said, { level, background });
  const { DoorTiles } = await import("@/components/discover/DoorTiles");
  const { DoorWall } = await import("@/components/discover/DoorWall");
  return renderToStaticMarkup(createElement(phone ? DoorWall : DoorTiles, { doors: DOORS }));
}

describe("Discover's doors", () => {
  it("are one list, on a phone and on a computer", () => {
    expect(code(PAGE)).toContain("<DoorTiles doors={discoverTiles()} />");
    expect(read("components", "mobile", "DiscoverMobile.tsx")).toMatch(/<DiscoverLibrary\s+tiles=\{discoverTiles\(\)\}/);
    expect(read("components", "discover", "DiscoverLibrary.tsx")).toContain("<DoorWall doors={tiles} />");
  });

  it("each open their place, with its own picture, its name, and what is new or unread beside it", async () => {
    for (const phone of [false, true]) {
      const html = await tiles(phone);
      expect(html).toContain(phone ? 'data-door-tiles=""' : 'data-door-grid=""');
      expect(html).not.toContain(phone ? 'data-door-grid=""' : 'data-door-tiles=""');
      for (const door of DOORS) {
        expect(html, door.href).toContain(`data-door="${door.href}"`);
        expect(html, door.href).toContain(`href="${door.href}"`);
        expect(html, door.href).toContain(door.says);
        expect(html, door.href).toContain(`srcSet="${door.art.avif}"`);
        expect(html, door.href).toContain(`src="${door.art.webp}"`);
      }
      // The first look at this design had lost both marks: the new counts and Community's unread dot.
      expect(html).toContain('data-new-count="saints"');
      expect(html).toContain("data-unread");
    }
  });

  it("carry the app's line for everyone but a reader who has said they are Orthodox", async () => {
    const lines = async (level: Level | null, background: Background | null) => {
      const [computer, phone] = await Promise.all([tiles(false, level, background), tiles(true, level, background)].map(async (html) => ((await html).match(/data-door-line=""/g) ?? []).length));
      expect(phone).toBe(computer);
      return computer;
    };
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
    for (const phone of [false, true]) {
      const html = await tiles(phone);
      for (const door of DOORS) {
        const tile = html.slice(html.indexOf(`data-door="${door.href}"`)).split("</li>")[0];
        expect(tile, door.href).toMatch(/data-tile-picture=""[\s\S]*class="(?:tile-foot |door-words")[\s\S]*data-tile-name=""[\s\S]*data-door-line=""[^>]*>[^<]+<\/span><\/span><\/span><\/a>$/);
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

  it("stand two across on the computer, and three from 1024", async () => {
    expect(await tiles()).toContain('data-door-grid="" class="grid grid-cols-2 gap-5 lg:grid-cols-3"');
  });

  it("melt into the look's own card, their words in the look's own ink", () => {
    // Until January 1, 2027 a door was Dark's own in every look (dark-island), a black box on pink paper.
    expect(TILES).not.toContain("dark-island");
    expect(TILES).toContain('className="tile relative block aspect-[16/9]');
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
