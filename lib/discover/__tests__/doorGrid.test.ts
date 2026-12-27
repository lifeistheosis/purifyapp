// Discover's doors as tiles, on a phone and on a computer alike (components/discover/DoorTiles.tsx).
// His word, 2026-12-24, on the design Testers mode showed him: "can you make this design the standard?
// just remove the text for orthodox christians since they already know it". Before it (2.0), on the
// computer's page: "the https://purifyapp.net/discover design is outdated", so the computer draws the
// phone's own doors and never a list of its own.

import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { createElement, type ComponentProps, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/link", () => ({ default: ({ href, children, ...rest }: { href: string; children: ReactNode }) => createElement("a", { href, ...rest }, children) }));
const said: { level: Level | null; background: Background | null } = { level: null, background: null };
vi.mock("@/lib/onboarding/useSpace", () => ({ useSpace: () => said }));

import { ART } from "@/lib/art/art";
import { ORDER_KEY, orderPrepaint } from "@/lib/discover/doorOrder";
import en from "@/lib/i18n/messages/en.json";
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

  it("keep a long name readable: the words' own shade, under names of more than one line alone", () => {
    // "New here? Start here" in Georgian stood across the lit doorway at 2.6:1 (checkMock, by its pixels, 2026-12-24).
    const css = read("app", "globals.css");
    expect(TILES).toContain('className="tile-foot absolute inset-x-0 bottom-0 flex items-end ');
    expect(css).toMatch(/\.tile-foot::before \{[^}]*height: clamp\(0px, calc\(\(100% - 40px\) \* 100\), calc\(100% \+ 24px\)\);/);
    // One line and its foot come to less than 40px at the largest size, and two lines to more at the smallest.
    const [, small, large] = /text-\[clamp\((\d+)px,[^,]+,(\d+)px\)\] font-bold leading-\[1\.15\]/.exec(TILES)!.map(Number);
    const foot = 12; // pb-3
    expect(Math.max(large * 1.15, 20) + foot).toBeLessThan(40);
    expect(small * 1.15 * 2 + foot).toBeGreaterThan(40);
  });

  it("keep a name whole at a phone's larger letters, and never draw it smaller than at its own", async () => {
    Object.assign(said, { level: null, background: null });
    const { DoorTiles } = await import("@/components/discover/DoorTiles");
    const { MessagesProvider } = await import("@/components/i18n/MessagesProvider");
    const tile = createElement(DoorTiles, { doors: [{ ...DOORS[0]!, titleKey: "nav.discoverMenu.walkthroughs" }] });
    const html = renderToStaticMarkup(createElement(MessagesProvider, { locale: "en", messages: en, children: tile } as ComponentProps<typeof MessagesProvider>));
    // "Walkthroughs", twelve letters: at a phone's own letters the size is the clamp, whatever the room.
    const base = "clamp(15px, 4.15vw, 17px)";
    expect(html).toContain(`font-size:min(${base}, max(${base}, (100cqw - 28px) / 7.68) / var(--letters, 1))`);
    expect(read("components", "mobile", "DiscoverMobile.tsx")).toContain("titleKey: nameKeyOf(e.label),");
  });

  it("never cut a line short", () => {
    expect(TILES).not.toMatch(/line-clamp|truncate|text-ellipsis/);
  });

  it("stand two across on a phone and three on a tablet; three and then four on a computer", async () => {
    expect(await tiles()).toMatch(/data-door-tiles="" class="grid grid-cols-2 gap-3 min-\[700px\]:grid-cols-3 min-\[700px\]:gap-4"/);
    expect(await tiles(true)).toMatch(/data-door-grid="" class="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 xl:grid-cols-4"/);
  });

  it("are dark on every palette, their words in the palette's own tokens", () => {
    expect(TILES).toContain("dark-island");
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
