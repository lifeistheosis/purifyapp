import fs from "node:fs";
import path from "node:path";

import { createElement, type ReactElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { MessagesProvider } from "@/components/i18n/MessagesProvider";
import { GalleryShelves } from "@/components/settings/ReadingModeGallery";
import { getMessages } from "@/lib/i18n";
import { LOCALES } from "@/lib/i18n/locales";
import { longestWord } from "@/lib/onboarding/longestWord";
import { FREE_THEMES, READING_THEMES, THEME_FAMILIES, isFreeTheme, themesOfFamily, type ReadingTheme } from "@/lib/reader/readingModes";

/**
 * The reading modes' own page (1.9), as it is drawn. The owner's words of
 * 2026-11-10: "make a lot more designs ... and a nice scrollable theme system
 * in the settings when picking a theme". Settings' Reading mode row opens it
 * (lib/settings/__tests__/litPanels.test.ts holds the row).
 *
 * What a reader sees, and what this holds: the three every reader has, first;
 * then a shelf for each family of Purify Plus palettes, swept sideways, the
 * family's looks before the palette it shelters; last the two earned by
 * reading, as goals. Purify Plus is said once by a family's name, and only
 * where the gate has said no, so it is never promised to a reader who has it
 * and never repeated on eighteen tiles. The one applied is lit and checked,
 * and only it. Every name is asked of the catalog.
 *
 * What it does not hold: how a look reads on a phone. That is
 * scripts/mock-check.mjs on the export, and the colours' arithmetic is
 * lib/ui/__tests__/faintText.test.ts and litPalette.test.ts.
 */

type ProviderProps = Parameters<typeof MessagesProvider>[0];

function draw(node: ReactElement, locale = "en"): string {
  return renderToString(createElement(MessagesProvider, { locale, messages: getMessages(locale) } as ProviderProps, node));
}

const ROOT = process.cwd();
const read = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8").replace(/\r\n/g, "\n");
const CSS = (read("app/globals.css") + read("app/pieces.css")).replace(/\/\*[\s\S]*?\*\//g, "");
/** The declarations of the first rule whose selector is exactly this. */
function decls(selector: string): Record<string, string> {
  for (const m of CSS.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (m[1].trim() !== selector) continue;
    const out: Record<string, string> = {};
    for (const d of m[2].split(";")) {
      const at = d.indexOf(":");
      if (at > 0) out[d.slice(0, at).trim()] = d.slice(at + 1).trim();
    }
    return out;
  }
  throw new Error(`no rule for ${selector}`);
}

const FREE_ONLY = (theme: ReadingTheme) => isFreeTheme(theme);
const EVERY = () => true;
const shelves = (props: { theme?: ReadingTheme; worn?: ReadingTheme; allows?: (theme: ReadingTheme) => boolean; locked?: boolean }, locale = "en") =>
  draw(createElement(GalleryShelves, { theme: props.theme ?? "default", worn: props.worn, font: "serif", allows: props.allows ?? EVERY, locked: props.locked ?? false, onPick: () => {} }), locale);

/** Each section of the page: its heading, whether it says Purify Plus, and its tiles in order. */
function sections(drawn: string) {
  return drawn
    .split('<section class="set-fam')
    .slice(1)
    .map((part) => ({
      season: /^[^>]*data-season-shelf=""/.test(part),
      family: /^[^>]*data-family="([a-z]+)"/.exec(part)?.[1] ?? null,
      heading: /<h2 class="set-h">([^<]*)</.exec(part)?.[1] ?? null,
      hint: /<p class="set-hint">([^<]*)</.exec(part)?.[1] ?? null,
      plus: /<div class="set-fam-head">[\s\S]*?<span class="set-mode-plus">Purify Plus<\/span>[\s\S]*?<\/div>/.test(part),
      shelf: /<div role="group" aria-label="([^"]*)" data-sweep="[^"]*" class="set-shelf">/.exec(part)?.[1] ?? null,
      tiles: [...part.matchAll(/<button type="button"([^>]*)class="look tap-press">([\s\S]*?)<\/button>/g)].map(([, attrs, inner]) => ({
        palette: /data-tile="([^"]+)"/.exec(inner)?.[1] ?? null,
        pressed: /aria-pressed="true"/.test(attrs),
        title: /title="([^"]*)"/.exec(attrs)?.[1] ?? null,
        goal: /data-palette-goal=/.test(attrs),
        checked: inner.includes("look-check"),
        name: /class="look-name"><span>([^<]*)</.exec(inner)?.[1] ?? null,
        plus: inner.includes("set-mode-plus"),
      })),
    }));
}

describe("the reading modes' own page", () => {
  it("shelves every palette once: the free three, each family, then the two earned by reading", () => {
    // The season's shelf (2.0, 2026 Christmas) stands apart, under the free three; its own test is below.
    const every = sections(shelves({}));
    const got = every.filter((s) => !s.season);
    expect(got).toHaveLength(2 + THEME_FAMILIES.length);
    expect(got[0].tiles.map((t) => t.palette)).toEqual(FREE_THEMES.filter((id) => !READING_THEMES.find((t) => t.id === id)?.season));
    expect(got[0].heading).toBeNull();
    expect(got.slice(1, -1).map((s) => s.family)).toEqual(THEME_FAMILIES.map((f) => f.id));
    for (const [i, family] of THEME_FAMILIES.entries()) {
      const section = got[1 + i];
      expect(section.heading).toBe(family.label);
      expect(section.hint).toBe(family.line);
      expect(section.shelf).toBe(family.label);
      expect(section.tiles.map((t) => t.palette)).toEqual(themesOfFamily(family.id).map((t) => t.id));
    }
    expect(got.at(-1)?.tiles.map((t) => t.palette)).toEqual(["councils", "cappadocian"]);
    // Every palette the app has, each on exactly one shelf.
    const all = every.flatMap((s) => s.tiles.map((t) => t.palette));
    expect([...all].sort()).toEqual(READING_THEMES.map((t) => t.id as string).sort());
    expect(new Set(all).size).toBe(all.length);
  });

  it("puts a family's looks before the palette it shelters, Night sky first of all", () => {
    const got = sections(shelves({})).filter((s) => !s.season);
    expect(got[1].tiles.map((t) => t.palette)).toEqual(["nightsky", "dawn", "incense", "candlelight"]);
    expect(got[4].tiles.map((t) => t.palette)).toEqual(["mosaic", "stone", "damask", "linen", "monastery"]);
  });

  it("draws no tile of the sea's two looks or Desert: Land and sea keeps its other three (build 95 note 16)", () => {
    // His word, 2026-11-13: "remove the sea theme from the app", and of Galilee and Patmos, "Both"; Desert by his "all recs" the same day.
    // lib/reader/__tests__/retiredThemes.test.ts holds where a reader who had chosen one is sent.
    const drawn = shelves({});
    expect(sections(drawn).filter((s) => !s.season)[2].tiles.map((t) => t.palette)).toEqual(["athos", "forest", "jordan"]);
    expect(drawn).not.toMatch(/data-(?:tile|palette)="(galilee|patmos|desert)"/);
    expect(drawn).not.toMatch(/Galilee|Patmos|Desert/);
  });

  it("says Purify Plus once by each family's name where the gate has said no, and nowhere for a reader who has it", () => {
    const locked = sections(shelves({ allows: FREE_ONLY, locked: true })).filter((s) => !s.season);
    expect(locked.map((s) => s.plus)).toEqual([false, true, true, true, true, false]);
    // Never on a tile: eighteen marks would be a wall of them. The title a
    // screen reader hears keeps it, palette by palette.
    for (const section of locked) expect(section.tiles.filter((t) => t.plus)).toEqual([]);
    for (const tile of locked.slice(1, -1).flatMap((s) => s.tiles)) expect(tile.title, tile.palette ?? "").toMatch(/\. Purify Plus\.$/);
    for (const tile of locked[0].tiles) expect(tile.title, tile.palette ?? "").not.toContain("Purify Plus");

    const open = shelves({ allows: EVERY, locked: false });
    expect(open).not.toContain("Purify Plus");
    // And not while the gate is still asking: a subscriber's page must not flash it.
    expect(shelves({ allows: FREE_ONLY, locked: false })).not.toContain("Purify Plus");
  });

  it("lights and checks the one applied, and only it", () => {
    for (const theme of ["default", "athos", "linen", "candlelight"] as const) {
      const tiles = sections(shelves({ theme })).flatMap((s) => s.tiles);
      expect(tiles.filter((t) => t.pressed).map((t) => t.palette), theme).toEqual([theme]);
      expect(tiles.filter((t) => t.checked).map((t) => t.palette), theme).toEqual([theme]);
    }
    // A look held in storage by a reader the gate refuses is not shown as
    // applied: the app is in Dark, and the check stands on what the app is
    // wearing (build 93 note 3 was a check on a look the app was not in).
    const refused = sections(shelves({ theme: "athos", allows: FREE_ONLY, locked: true })).flatMap((s) => s.tiles);
    expect(refused.filter((t) => t.pressed).map((t) => t.palette)).toEqual(["default"]);
    expect(refused.filter((t) => t.checked).map((t) => t.palette)).toEqual(["default"]);
    // Where the page itself says what it is in (after sunset, Candlelight at
    // Vespers over the reader's own Dawn), the check stands there and only there.
    const night = sections(shelves({ theme: "dawn", worn: "candlelight" })).flatMap((s) => s.tiles);
    expect(night.filter((t) => t.pressed).map((t) => t.palette)).toEqual(["candlelight"]);
    expect(night.filter((t) => t.checked).map((t) => t.palette)).toEqual(["candlelight"]);
  });

  it("shelves the looks that are given on their own, under the free three, each for who has it", () => {
    // His words, 2026-12-06 (lib/reader/christmas.ts): on by itself through December 2026, and theirs for good.
    // The root's attributes show the shelf and one of its two sets of words (app/globals.css).
    const every = sections(shelves({}));
    expect(every.map((s) => s.season)).toEqual([false, true, false, false, false, false, false]);
    const season = every[1];
    expect(season.tiles.map((t) => t.palette)).toEqual(["christmas2026", "marble2026"]);
    const en = getMessages("en");
    expect(season.shelf).toBe(en["settings.keptShelf"]);
    const drawn = shelves({});
    expect(drawn).toContain(`<div data-season-words=""><h2 class="set-h">${en["settings.seasonShelf"]}</h2>`);
    expect(drawn).toContain(`<div data-kept-words=""><h2 class="set-h">${en["settings.keptShelf"]}</h2>`);
  });

  it("shows the two earned by reading as goals until they are earned", () => {
    const last = sections(shelves({})).at(-1);
    expect(last?.heading).toBe(getMessages("en")["settings.paletteEarnedRow"]);
    expect(last?.tiles.map((t) => t.goal)).toEqual([true, true]);
  });

  it("speaks the reader's language: every family and every palette from the catalog", () => {
    const el = getMessages("el");
    const got = sections(shelves({}, "el")).filter((s) => !s.season);
    for (const [i, family] of THEME_FAMILIES.entries()) {
      expect(got[1 + i].heading).toBe(el[family.labelKey]);
      expect(got[1 + i].hint).toBe(el[family.lineKey]);
      expect(got[1 + i].heading).not.toBe(family.label);
    }
    const holy = got[2].tiles.find((t) => t.palette === "athos");
    expect(holy?.name).toBe(el["settings.paletteHolyMountain"]);
    expect(holy?.name).not.toBe("Holy Mountain");
  });
});

describe("the page and its way in", () => {
  it("is a server shell with its own bar, whose way back is Settings, and a client child", () => {
    const page = read("app/(app)/settings/reading-mode/page.tsx");
    expect(page).not.toMatch(/^"use client"/);
    expect(page).toContain("export const metadata");
    expect(page).toContain('<MobileTopBar titleKey="ui.readingMode" back backFallback="/settings" />');
    expect(page).toContain("<ReadingModeGallery />");
    // Nothing read on the server: under the static export there is no device to read.
    expect(page).not.toMatch(/cookies\(|headers\(|force-dynamic/);
    expect(read("components/settings/ReadingModeGallery.tsx").trimStart().startsWith('"use client";')).toBe(true);
  });

  it("is opened by the head of Settings' Reading mode row, which names the palette applied", () => {
    const settings = read("components/settings/SettingsClient.tsx");
    expect(settings).toContain('label={t("ui.readingMode")} description={modeName} href="/settings/reading-mode/"');
    const panel = read("components/settings/LitPanel.tsx");
    expect(panel).toMatch(/\{href \? \(\s*<Link href=\{href\} className="ui-row">/);
    // A chevron from the app's own icons, turned for a reader of Arabic.
    expect(panel).toMatch(/<ChevronRight[^>]*className="rtl:-scale-x-100"/);
    // The reader's own sheet has no way in, because it has every look on its own shelf (2.1, his note 23).
    expect(read("components/reader/settings/Looks.tsx")).not.toContain("/settings/reading-mode");
  });

  it("is a shelf of pictures swept sideways, not a row of pills", () => {
    const shelf = decls(".set-shelf");
    expect(shelf.display).toBe("flex");
    expect(shelf["overflow-x"]).toBe("auto");
    expect(shelf["scroll-snap-type"]).toBe("x proximity");
    // A look is a piece of its own page, taller than a finger needs, cut off at the screen's edge.
    expect(decls(".look-tile")["min-height"]).toBe("var(--look-h, 208px)");
    expect(decls(".look-tile")["border-radius"]).toBe("14px");
    expect(decls(".look")["scroll-snap-align"]).toBe("start");
    // The row's head is a target of its own: 44px or more.
    expect(Number.parseInt(decls(".ui-row")["min-height"], 10)).toBeGreaterThanOrEqual(44);
  });

  it("moves nothing of its own: no keyframes, and its tiles' motion is Settings', which reduced motion stills", () => {
    const css = read("app/globals.css");
    const from = css.indexOf("The reading modes' own page (1.9)");
    expect(from).toBeGreaterThan(0);
    // Its own block, to the next section's heading: the sections after it
    // (the order gift's claim, for one) move in their own ways.
    const next = css.indexOf("/* ── ", from + 1);
    const section = css.slice(from, next > 0 ? next : undefined);
    expect(section).not.toMatch(/@keyframes|animation:/);
  });
});

// The builds' checker, on 123: with larger letters a look's name of one long word was cut at its tile's edge, in 17 of 21 languages.
describe("a look's name in its tile", () => {
  it("tells the tile how wide its longest word is, in every language", () => {
    for (const { code: locale } of LOCALES) {
      const tiles = [...shelves({}, locale).matchAll(/<span class="look-tile"[^>]*style="--longest:([\d.]+)"[\s\S]*?class="look-name"><span>([^<]*)</g)];
      expect(tiles.length, locale).toBeGreaterThan(20);
      for (const [, longest, name] of tiles) expect(Number(longest), `${locale}: ${name}`).toBe(longestWord(name.replaceAll("&#x27;", "'").replaceAll("&amp;", "&")));
    }
  });

  it("grows with the phone's letters as far as that word stands whole beside the check, and never under 13px", () => {
    expect(decls(".look-tile")["container-type"]).toBe("inline-size");
    expect(CSS).toMatch(/@supports \(width: 1cqw\) \{\s*\.look-name \{\s*--beside: 22px;\s*font-size: clamp\(13px \/ var\(--letters, 1\), \(100cqw - var\(--beside\)\) \/ \(var\(--longest, 1\) \+ 0\.2\) \/ var\(--letters, 1\), 13px\);\s*\}\s*\.look-name:has\(\.look-check\) \{\s*--beside: 43px;/);
    // An older phone that cannot measure the tile keeps the plain size.
    expect(CSS).toMatch(/\.look-name \{[^}]*font-size: 13px;/);
    // 22 is the name's own padding, and 43 that, the gap and the check.
    expect(decls(".look-name").padding).toBe("4px 11px");
    expect(decls(".look-name").gap).toBe("6px");
  });
});
