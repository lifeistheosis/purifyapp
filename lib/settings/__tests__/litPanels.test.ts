import fs from "node:fs";
import path from "node:path";

import { createElement, type ReactElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { MessagesProvider } from "@/components/i18n/MessagesProvider";
import { SIZE_CLASSES } from "@/components/reader/ReaderPrefs";
import { FirstFocus } from "@/components/settings/FirstFocus";
import { Switch, Track } from "@/components/settings/LitPanel";
import { ReaderSizeControl, ReaderSizeRow } from "@/components/settings/ReaderSize";
import { ModePages } from "@/components/settings/ReadingModePages";
import { getMessages } from "@/lib/i18n";
import { ANSWER_PICTURES } from "@/lib/onboarding/pictures";
import { INTENTS } from "@/lib/onboarding/space";
import { READING_THEMES, isFreeTheme, type ReadingTheme } from "@/lib/reader/readingModes";

import { JOHN_1_OPENING } from "../preview";

import { asWorn } from "@/lib/looks/__tests__/asWorn";

/**
 * Settings as it is drawn from 2.3: his notes 10 and 11 ("settings page full
 * redesign"), on the one design's pieces. From 1.8 to 2.2 it was "Lit panels",
 * his pick of round 3. Each group a card of rows, each choice the one choice,
 * on and off a switch; the size on a verse of John, whole, with a slider; the
 * reading modes as small pages of themselves; First focus as onboarding's
 * picture cards. Which rows there are, and where they lead,
 * is lib/nav/__tests__/oneSettings.test.ts; the slider's rules
 * sizeSlider.test.ts.
 */

type ProviderProps = Parameters<typeof MessagesProvider>[0];
const en = getMessages("en");

function draw(node: ReactElement, locale = "en"): string {
  return renderToString(
    createElement(MessagesProvider, { locale, messages: getMessages(locale) } as ProviderProps, node),
  );
}

const ROOT = process.cwd();
const read = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8").replace(/\r\n/g, "\n");
/** A file's code without its notes. */
const code = (rel: string) =>
  read(rel)
    .replace(/\{\s*\/\*[\s\S]*?\*\/\s*\}/g, "")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "");
const CSS = asWorn().replace(/\/\*[\s\S]*?\*\//g, "");

/** Every rule as [selector, body], in order, at-rules' insides included. */
const RULES: [string, string][] = [...CSS.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => [m[1].trim(), m[2]]);
/** The declarations of every rule this selector is one of, merged in order. */
function decls(selector: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [sel, body] of RULES) {
    if (sel !== selector && !sel.split(",").some((s) => s.trim() === selector)) continue;
    for (const d of body.split(";")) {
      const at = d.indexOf(":");
      if (at > 0) out[d.slice(0, at).trim()] = d.slice(at + 1).trim();
    }
  }
  return out;
}

/** A name or line as React writes it into HTML. */
const html = (s: string) => s.replace(/&/g, "&amp;").replace(/'/g, "&#x27;").replace(/"/g, "&quot;");

const FREE_ONLY = (theme: ReadingTheme) => isFreeTheme(theme);
const EVERY = () => true;

describe("the reading modes", () => {
  /** Each page's button: its palette, pressed or not, its title, and what is under it. */
  const pages = (drawn: string) =>
    [...drawn.matchAll(/<button type="button" aria-pressed="(true|false)" title="([^"]*)" class="look tap-press">([\s\S]*?)<\/button>/g)].map(
      ([, pressed, title, inner]) => ({
        pressed: pressed === "true",
        title,
        palette: /data-tile="([^"]+)"/.exec(inner)?.[1] ?? null,
        name: /class="look-name"><span>([^<]*)</.exec(inner)?.[1] ?? null,
        checked: inner.includes("look-check"),
        plus: inner.includes("set-mode-plus"),
        inner,
      }),
    );

  it("draws each as a small page of itself over its name, in the order the app lists them", () => {
    const drawn = draw(createElement(ModePages, { theme: "default", font: "serif", allows: EVERY, locked: false, onPick: () => {} }));
    const got = pages(drawn);
    expect(got.map((p) => p.palette)).toEqual(["default", "parchment", "black", "candlelight", "monastery"]);
    expect(got.map((p) => p.name)).toEqual(["Dark", "Light", "True black", "Candlelight", "Monastery"]);
    // John's first words, whole, in the reader's own face, and the look's sign under them: a picture, hidden from a screen reader.
    for (const p of got) expect(p.inner).toMatch(/^<span class="look-tile" data-tile="[a-z]+"[^>]*><span aria-hidden="true" lang="en" dir="ltr" class="look-words font-serif">In the beginning was the Word<\/span><span aria-hidden="true" class="look-sign"><\/span><span class="look-name">/);
    expect(JOHN_1_OPENING[0].text).toBe("In the beginning was the Word, and the Word was with God, and the Word was God.");
    expect(JOHN_1_OPENING.map((v) => v.n)).toEqual([1, 2, 3, 4]);
  });

  it("checks the one applied, and only it", () => {
    const got = pages(draw(createElement(ModePages, { theme: "parchment", font: "serif", allows: EVERY, locked: false, onPick: () => {} })));
    expect(got.filter((p) => p.pressed).map((p) => p.palette)).toEqual(["parchment"]);
    expect(got.filter((p) => p.checked).map((p) => p.palette)).toEqual(["parchment"]);
  });

  it("says Purify Plus under a paid page only once the gate has said no, and keeps each palette's line as its title", () => {
    const open = pages(draw(createElement(ModePages, { theme: "default", font: "serif", allows: EVERY, locked: false, onPick: () => {} })));
    expect(open.some((p) => p.plus)).toBe(false);
    const shut = pages(draw(createElement(ModePages, { theme: "default", font: "serif", allows: FREE_ONLY, locked: true, onPick: () => {} })));
    expect(shut.filter((p) => p.plus).map((p) => p.palette)).toEqual(["candlelight", "monastery"]);
    // The export walk reads each palette's line from here, in the reader's language.
    expect(shut.map((p) => p.title)).toEqual([
      en["settings.paletteDarkHint"],
      en["settings.paletteLightHint"],
      en["settings.paletteTrueBlackHint"],
      `${en["settings.paletteCandlelightHint"]}. Purify Plus.`,
      `${en["settings.paletteMonasteryHint"]}. Purify Plus.`,
    ]);
    // While the gate is still asking, a paid palette that is the reader's own
    // is not lit: the app is in Dark until the answer comes, and the check
    // stands on what the app is wearing (build 93 note 3).
    const asking = pages(draw(createElement(ModePages, { theme: "monastery", font: "serif", allows: FREE_ONLY, locked: false, onPick: () => {} })));
    expect(asking.filter((p) => p.pressed).map((p) => p.palette)).toEqual(["default"]);
    expect(asking.some((p) => p.plus)).toBe(false);
    // Where the page itself says what it is in (after sunset, Candlelight at
    // Vespers over the reader's own Light), the check stands there.
    const night = pages(draw(createElement(ModePages, { theme: "parchment", worn: "candlelight", font: "serif", allows: EVERY, locked: false, onPick: () => {} })));
    expect(night.filter((p) => p.pressed).map((p) => p.palette)).toEqual(["candlelight"]);
  });

  it("stands the two earned palettes on the same row, after the five, as goals with how far the reader is until earned (1.9, rec 79; build 95 note 18)", () => {
    const drawn = draw(createElement(ModePages, { theme: "default", font: "serif", allows: EVERY, locked: false, onPick: () => {} }));
    // The five as ever (pages() reads the buttons that apply a palette), then the two, on ONE row.
    expect(pages(drawn).map((p) => p.palette)).toEqual(["default", "parchment", "black", "candlelight", "monastery"]);
    expect(drawn.match(/role="group"/g)).toHaveLength(1);
    expect(drawn).toMatch(/class="set-mode-row" data-count="7"/);
    expect([...drawn.matchAll(/class="look-tile" data-tile="([^"]+)"/g)].map((m) => m[1])).toEqual(["default", "parchment", "black", "candlelight", "monastery", "councils", "cappadocian"]);
    expect(drawn).not.toContain("set-modes-earned");
    // Nothing is earned in the first draw (the device's reading is read after it): both are goals.
    expect(drawn.match(/data-palette-goal="(councils|cappadocian)"/g)).toHaveLength(2);
    // How far the reader is, as what it is (build 95 note 27): nineteen marks
    // for the councils, three faces for the Fathers, and the count for a screen reader.
    expect(drawn).toContain('<span role="img" aria-label="0 of 19" class="earn-marks">');
    expect(drawn.match(/class="earn-marks">([\s\S]*?)<\/span>/)?.[1].match(/<i/g)).toHaveLength(19);
    expect(drawn).toContain('<span role="img" aria-label="0 of 3" class="earn-faces">');
    expect(drawn.match(/class="earn-faces">([\s\S]*?)<\/span>/)?.[1].match(/<img/g)).toHaveLength(3);
    // Inside the tile, so every look on the row is one height and nothing stands empty under the others (his note 10).
    expect(drawn.match(/<span class="look-marks"><span role="img"/g)).toHaveLength(2);
    // One already applied is a palette, not a goal, so it can be put down again.
    const applied = draw(createElement(ModePages, { theme: "councils", font: "serif", allows: EVERY, locked: false, onPick: () => {} }));
    expect(applied.match(/data-palette-goal="(councils|cappadocian)"/g)).toEqual(['data-palette-goal="cappadocian"']);
    expect(pages(applied).map((p) => p.palette)).toEqual(["default", "parchment", "black", "candlelight", "monastery", "councils"]);
  });

  it("keeps the looks on their own page, and stands the one applied here as a sixth (1.9)", () => {
    // The row is still the five and the two earned: eighteen more would not be a row.
    const five = pages(draw(createElement(ModePages, { theme: "default", font: "serif", allows: EVERY, locked: false, onPick: () => {} })));
    expect(five).toHaveLength(5);
    const worn = draw(createElement(ModePages, { theme: "athos", font: "serif", allows: EVERY, locked: false, onPick: () => {} }));
    const got = pages(worn);
    expect(got.map((p) => p.palette)).toEqual(["default", "parchment", "black", "candlelight", "monastery", "athos"]);
    expect(got.filter((p) => p.pressed).map((p) => p.palette)).toEqual(["athos"]);
    expect(got[5].name).toBe("Holy Mountain");
    expect(worn).toContain('class="set-mode-row" data-count="8"');
  });

  it("writes every name in one of the look's two voices: the quiet, and ink on the one applied", () => {
    // 1.8 drew the names at 60 percent of the ink, 1.9 at 70 and 75, each a share found by measuring. The quiet
    // holds 4.5:1 on a look's page, card and fill (lib/looks/__tests__/looks.test.ts), and nothing overrides it.
    expect(decls(".set-mode-name").color).toBe("var(--quiet)");
    expect(decls('.set-mode[aria-pressed="true"] .set-mode-name').color).toBe("var(--color-paper)");
    for (const [sel, body] of RULES) if (/\.set-mode-name\b/.test(sel) && !/aria-pressed/.test(sel)) expect(/(?:^|[;\s])color: ([^;]*)/.exec(body)?.[1] ?? "var(--quiet)", sel).toBe("var(--quiet)");
  });

  it("casts no shadow, where the row carries a name under the panel's edge (Gate 2.1-2)", () => {
    // On a phone 390 wide the fourth name runs under the panel's edge. The tail of the small page's shadow lay under it there,
    // and "Candlelight" read 4.32:1 on 2026 Christmas (2026-12-18). A swatch has an edge and a ring, and no shadow.
    for (const sel of ['.set-mode-swatch', '.set-mode[aria-pressed="true"] .set-mode-swatch'])
      expect(decls(sel)["box-shadow"], sel).toMatch(/^0 0 0 [12]px [^,]*(?:\([^()]*(?:\([^()]*\)[^()]*)*\))?$/);
  });

  it("wears each look's own ground, by wearing the look, with its ring in the page's own ink", () => {
    expect(decls(".set-mode-swatch").background).toBe("var(--page)");
    // The swatch wears the look it shows, so the ring's color is taken over it, where the page's own ink still stands.
    expect(decls(".set-mode")["--ring"]).toBe("var(--ink)");
    for (const [sel, body] of RULES) if (/\.set-mode-swatch$/.test(sel) && body.includes("0 0 0 2px")) expect(body, sel).toContain("0 0 0 2px var(--ring)");
    expect(code("components/settings/ReadingModePages.tsx").match(/data-tile=\{id\}/g)).toHaveLength(2);
  });
});

describe("reader size", () => {
  const slider = (drawn: string) => {
    const tag = /<div role="slider"[^>]*>/.exec(drawn)?.[0] ?? "";
    return {
      now: /aria-valuenow="(\d+)"/.exec(tag)?.[1],
      text: /aria-valuetext="([^"]*)"/.exec(tag)?.[1],
      max: /aria-valuemax="(\d+)"/.exec(tag)?.[1],
      said: /<span class="ui-line">([^<]*)<\/span>/.exec(drawn)?.[1],
      // The stops passed, of the four.
      past: [...drawn.matchAll(/<i( data-past="")?/g)].map((m) => Boolean(m[1])),
    };
  };

  const verses = (drawn: string) =>
    [...drawn.matchAll(/<p lang="en" dir="ltr" class="col-start-1 row-start-1 self-center ([^"]*)"(?: style="([^"]*)")?>/g)].map(([, cls, style]) => ({ cls, style: style ?? null }));

  it("shows a reader who never chose one the size the Bible opens them at: Large", () => {
    // Rendered as a server renders it: nothing on the device, nothing chosen.
    // The Bible starts such a reader at Large (BIBLE_START_SIZE); this row lit
    // Medium until 1.8, a size that reader had never seen.
    const drawn = draw(createElement(ReaderSizeRow));
    expect(slider(drawn)).toEqual({ now: "2", text: en["settings.sizeLarge"], max: "3", said: en["settings.sizeLarge"], past: [true, true, true, false] });
    expect(verses(drawn)).toEqual([
      { cls: `invisible font-serif ${SIZE_CLASSES.xl}`, style: null },
      { cls: `font-serif ${SIZE_CLASSES.lg}`, style: null },
    ]);
    expect(drawn).toContain(`>${en["ui.readerSize"]}<`);
  });

  it("sets the verse of John at the size chosen, in the reader's face and spacing", () => {
    const drawn = draw(createElement(ReaderSizeControl, { size: "sm", font: "display", leading: 2.15, onChange: () => {} }));
    expect(slider(drawn)).toEqual({ now: "0", text: en["settings.sizeSmall"], max: "3", said: en["settings.sizeSmall"], past: [true, false, false, false] });
    // Whole, over the room it takes at the largest size: no line of it is cut, and the slider never moves from under
    // the finger that drags it (his note 10: "the preview text is cut off").
    expect(verses(drawn)).toEqual([
      { cls: `invisible font-display-serif ${SIZE_CLASSES.xl}`, style: "line-height:2.15" },
      { cls: `font-display-serif ${SIZE_CLASSES.sm}`, style: "line-height:2.15" },
    ]);
    expect(drawn.split(html(JOHN_1_OPENING[0].text))).toHaveLength(3);
    expect(drawn).toContain(">John 1<");
  });

  it("names its stops in the reader's language", () => {
    const el = getMessages("el");
    const drawn = draw(createElement(ReaderSizeControl, { size: "xl", font: "serif", onChange: () => {} }), "el");
    expect(slider(drawn).text).toBe(el["settings.sizeExtraLarge"]);
    expect(drawn).toContain(`>${el["bible.books.john"]} 1<`);
  });

  it("is the Settings row, and the same slider in the reader's own sheet (his note 23)", () => {
    expect(code("components/settings/SettingsClient.tsx")).toMatch(/<ReaderSizeRow \/>/);
    expect(code("components/settings/ReaderSize.tsx")).toMatch(/useReaderPrefs\(BIBLE_START_SIZE\)/);
    // One slider: the same stops under the same names, so a size chosen in one place stands in the other.
    expect(code("components/settings/ReaderSize.tsx")).toContain("export function SizeSlider(");
    expect(code("components/reader/settings/Letters.tsx")).toContain('import { SIZE_KEYS, SizeSlider } from "@/components/settings/ReaderSize";');
  });
});

describe("first focus", () => {
  const cards = (drawn: string) =>
    [...drawn.matchAll(/<button type="button" aria-pressed="(true|false)"[^>]*data-intent="([^"]+)"[^>]*class="([^"]*)"[^>]*>([\s\S]*?)<\/button>/g)].map(
      ([, pressed, intent, cls, inner]) => ({
        pressed: pressed === "true",
        intent,
        cls,
        src: /<img[^>]*src="([^"]+)"/.exec(inner)?.[1] ?? null,
        checked: inner.includes("set-focus-check"),
      }),
    );

  it("is onboarding's own picture cards, every answer in its order, the reader's one lit and checked", () => {
    const drawn = draw(createElement(FirstFocus, { intent: "saints", level: "learning", again: false, label: "First focus", onPick: () => {} }));
    const got = cards(drawn);
    expect(got.map((c) => c.intent)).toEqual([...INTENTS]);
    expect(got.map((c) => c.src)).toEqual(INTENTS.map((i) => ANSWER_PICTURES[i].src));
    expect(got.every((c) => c.cls.split(" ").includes("ob-pick"))).toBe(true);
    expect(got.filter((c) => c.pressed).map((c) => c.intent)).toEqual(["saints"]);
    expect(got.filter((c) => c.checked).map((c) => c.intent)).toEqual(["saints"]);
    for (const intent of INTENTS) expect(drawn, intent).toContain(`>${html(en[`onboard.intent.${intent}`])}<`);
  });

  it("says under the cards the Day 1 the answer gives", () => {
    const drawn = draw(createElement(FirstFocus, { intent: "saints", level: "learning", again: false, label: "First focus", onPick: () => {} }));
    expect(drawn).toContain(`>${en["onboard.day1.eyebrow"]}<`);
    expect(drawn).toContain(`>${en["onboard.day1.saintsLives.title"]}<`);
    // The step follows the level as Today's card does: Daily quiet is the Jesus
    // Prayer at every level; the Liturgy is a first Liturgy for the new.
    const quiet = draw(createElement(FirstFocus, { intent: "liturgy", level: "inquirer", again: false, label: "First focus", onPick: () => {} }));
    expect(quiet).toContain(`>${en["onboard.day1.firstLiturgy.title"]}<`);
  });

  it("calls it the next step for a reader who was back when they answered, as Today's card does", () => {
    const drawn = draw(createElement(FirstFocus, { intent: "prayer", level: "practicing", again: true, label: "First focus", onPick: () => {} }));
    expect(drawn).toContain(`>${en["onboard.returning.nextEyebrow"]}<`);
    expect(drawn).not.toContain(`>${en["onboard.day1.eyebrow"]}<`);
    expect(drawn).toContain(`>${en["onboard.day1.morningPrayers.title"]}<`);
  });

  it("lights nothing and promises no step to a reader who never answered", () => {
    const drawn = draw(createElement(FirstFocus, { intent: null, level: null, again: false, label: "First focus", onPick: () => {} }));
    expect(cards(drawn).some((c) => c.pressed)).toBe(false);
    expect(drawn).not.toContain("set-day");
  });

  // The Themes chat's sweep (1.9, notes/themes-fable.md section 25): on Light
  // the wash over each picture is paper and the name the ink, and a dark
  // picture showed through where the wash was still thin, 2.14:1 by the
  // pixels. Light's own wash (and so every light look's) holds the first line
  // of a name three lines long to 4.5:1 even over a black picture.
  it("stands every line of a name on paper on Light and every light look, over the darkest picture", () => {
    const drawn = draw(createElement(FirstFocus, { intent: null, level: null, again: false, label: "First focus", onPick: () => {} }));
    expect([...drawn.matchAll(/<span aria-hidden="true" class="set-focus-wash [^"]*to-night\/90 pointer-events-none"/g)]).toHaveLength(INTENTS.length);
    // The name as the arithmetic below takes it: 12px type at 1.2, 8px up from the card's foot. A label inside its
    // picture, it keeps 12px under the 13px floor of 2.1 (lib/ui/__tests__/textFloor.test.ts).
    const names = [...drawn.matchAll(/<span class="(relative px-2\.5 pb-2 [^"]*)">/g)].map((m) => m[1].split(" "));
    expect(names).toHaveLength(INTENTS.length);
    for (const cls of names) expect(cls).toEqual(expect.arrayContaining(["pb-2", "text-[12px]", "leading-[1.2]"]));
    const height = parseFloat(decls(".set-focus-card").height);
    const top = (height - 8 - 3 * 12 * 1.2) / height;

    const wash = decls('html[data-reading-mode="parchment"] .set-focus-wash')["background-image"] ?? "";
    const stops = [...wash.matchAll(/(transparent|color-mix\(in srgb, var\(--color-night\) (\d+)%, transparent\)) (\d+)%/g)].map((m) => ({
      alpha: m[1] === "transparent" ? 0 : Number(m[2]) / 100,
      at: Number(m[3]) / 100,
    }));
    expect(stops.length, wash).toBeGreaterThanOrEqual(2);
    const after = stops.findIndex((s) => s.at >= top);
    expect(after, "the wash ends above the name").toBeGreaterThan(0);
    const [a, b] = [stops[after - 1], stops[after]];
    const alpha = a.alpha + ((b.alpha - a.alpha) * (top - a.at)) / (b.at - a.at);

    const hex = (raw: string) => [1, 3, 5].map((i) => parseInt(raw.slice(i, i + 2), 16));
    const lin = (c: number) => (c / 255 <= 0.03928 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4);
    const lum = ([r, g, b]: number[]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
    const lights = [
      { id: "Light", own: decls('html[data-reading-mode="parchment"]') },
      ...READING_THEMES.filter((theme) => theme.look === "light").map((theme) => ({ id: theme.id, own: decls(`html[data-look="${theme.id}"]`) })),
    ];
    expect(lights.length).toBeGreaterThan(1);
    const short = lights
      .map(({ id, own }) => {
        const night = hex(own["--color-night"] ?? "");
        const ink = hex(own["--color-paper"] ?? "");
        // The wash over black, the darkest a picture can be.
        const ground = night.map((v) => v * alpha);
        const r = (Math.max(lum(ink), lum(ground)) + 0.05) / (Math.min(lum(ink), lum(ground)) + 0.05);
        return { id, r };
      })
      .filter(({ r }) => !(r >= 4.5))
      .map(({ id, r }) => `${id}: ${r.toFixed(2)}:1 at ${(alpha * 100).toFixed(0)} percent of the page`);
    expect(short, short.join("\n")).toEqual([]);
  });

  it("writes the one answer as the intent, the others staying behind it", () => {
    const space = code("components/settings/SettingsClient.tsx");
    const at = space.indexOf("function SpaceSection(");
    const section = space.slice(at, space.indexOf("\nfunction ", at + 10));
    // Inside the move that grows the row (Gate 6c; lib/settings/__tests__/spaceChoicesMove.test.ts), in the same order.
    expect(section).toMatch(/<FirstFocus[\s\S]*?onPick=\{\(i\) =>\s*movePage\(\s*\(\) => \{\s*writeIntent\(i\);\s*writeFocus\(\[focusFor\(i\)\]\);\s*refreshDayOne\(\);\s*void saveSpaceToAccount\(\);/);
    expect(section).not.toMatch(/writeIntents\(/);
  });
});

describe("the material", () => {
  it("every choice is the one choice, a row of radios, the chosen one checked", () => {
    const drawn = draw(
      createElement(Track<"a" | "b" | "c">, {
        value: "b",
        options: [
          { value: "a", label: "One" },
          { value: "b", label: "Two" },
          { value: "c", label: "Three" },
        ],
        onChange: () => {},
        label: "Count",
      }),
    );
    expect(drawn).toMatch(/^<div role="radiogroup" aria-label="Count" class="ui-choice flex-wrap">/);
    // No part is narrower than its longest word, and they take a second row where the words do not fit beside each other.
    expect(drawn.match(/class="min-w-min"/g)).toHaveLength(3);
    expect([...drawn.matchAll(/role="radio" aria-checked="(true|false)"/g)].map((m) => m[1])).toEqual(["false", "true", "false"]);
    // Never answered: none raised.
    const none = draw(createElement(Track<"a">, { value: null, options: [{ value: "a", label: "One" }], onChange: () => {}, label: "Count" }));
    expect(none).toContain('aria-checked="false"');
    expect(none).not.toContain('aria-checked="true"');
  });

  it("on and off is a switch", () => {
    expect(draw(createElement(Switch, { on: true, onChange: () => {}, label: "Interlinear" }))).toMatch(
      /^<button type="button" role="switch" aria-checked="true" aria-label="Interlinear" class="ui-switch shrink-0"><\/button>$/,
    );
  });

  it("raises and lights the chosen choice, and slides a switch on", () => {
    // A choice is lit when it is checked, pressed, selected or the page one is on: Settings' radios, and the doors'
    // tabs and links.
    const pieces = fs.readFileSync(path.join(process.cwd(), "app/pieces.css"), "utf8");
    expect(pieces).toMatch(/:is\(\.ui-choice, \.ui-choice > li\) > :is\(\[aria-selected="true"\], \[aria-pressed="true"\], \[aria-checked="true"\], \[aria-current\]:not\(\[aria-current="false"\]\)\) \{\s*background-color: var\(--accent\);\s*color: var\(--on\);/);
    // The knob is placed by start and end, so it mirrors in Arabic by itself.
    expect(pieces).toMatch(/\.ui-switch:is\(\[aria-checked="true"\], \[data-on\]\)::after \{[^}]*inset-inline-start: 26px;/);
    expect(decls('.set-mode[aria-pressed="true"] .set-mode-swatch').translate).toBe("0 -3px");
  });

  it("is built on the page's tokens, so every palette carries it", () => {
    for (const sel of [".set-plate"]) {
      const body = Object.values(decls(sel)).join(";");
      expect(body, sel).toMatch(/var\(--(page|card|fill)\)/);
      expect(body, sel).not.toMatch(/#[0-9a-f]{3,6}\b/i);
    }
  });

  it("stands on the look's own card, the same in every look", () => {
    const pieces = fs.readFileSync(path.join(process.cwd(), "app/pieces.css"), "utf8");
    expect(pieces).toMatch(/\n \.ui-card,\n \.ui-group \{[^}]*background: var\(--card\);/);
    // The stylesheet may set what stands in a group (the red edge of what is new), never the group.
    expect(RULES.filter(([sel]) => sel.split(",").some((one) => /\.ui-group(?:\[[^\]]*\])*$/.test(one.trim())))).toEqual([]);
  });

  it("gives a look's tile the look's own fine line, and no look a light of its own", () => {
    expect(decls(".set-mode-swatch")["box-shadow"]).toBe("0 0 0 1px var(--line)");
    expect(RULES.filter(([sel]) => /^html\[data-[^ ]+ \.set-(?:mode|well|plate)/.test(sel)).map(([sel]) => sel)).toEqual([]);
  });

  it("opens still: every transition waits for the screen to be up, and each has its escape", () => {
    const moving = RULES.filter(([sel, body]) => sel.includes(".set-") && /transition:(?!\s*none\b)/.test(body)).map(([sel]) => sel);
    expect(moving.length).toBeGreaterThan(4);
    const reduce = RULES.filter(([sel]) => sel.includes('[data-motion="reduce"]')).map(([sel]) => sel).join(",");
    for (const sel of moving) {
      // The one exception: a picture that arrives fades in whenever it arrives.
      if (sel === ".set-root .set-focus-card img") {
        expect(reduce).toContain(':where([data-motion="reduce"]) .set-root .set-focus-card img');
        continue;
      }
      expect(sel, sel).toMatch(/^\.set-root\[data-live\] /);
      expect(reduce, sel).toContain(`:where([data-motion="reduce"]) ${sel}`);
    }
    // The cards' own light (.ob-pick) waits too.
    expect(decls(".set-root:not([data-live]) .set-focus-card").transition).toBe("none");
    expect(decls(".set-root:not([data-live]) .set-focus-card::after").transition).toBe("none");
    // The slider is a piece: its knob glides once the screen is up, and never with motion off.
    const pieces = read("app/pieces.css");
    for (const part of ["> *::after", "b"]) expect(pieces, part).toMatch(new RegExp(`\\n \\[data-live\\] \\.ui-slider ${part.replace("*", "\\*")} \\{\\s*transition: [a-z-]+ 260ms var\\(--ease-house\\);`));
    expect(pieces).toMatch(/:where\(\[data-motion="reduce"\]\) \[data-live\] \.ui-slider > \*::after,\s*:where\(\[data-motion="reduce"\]\) \[data-live\] \.ui-slider b \{\s*transition: none;/);
    // And the screen sets the mark a frame after it is drawn.
    expect(code("components/settings/SettingsClient.tsx")).toMatch(/requestAnimationFrame\(\(\) => \{\s*frame = requestAnimationFrame\(\(\) => setLive\(true\)\);/);
    expect(code("components/settings/SettingsClient.tsx")).toMatch(/<div className="set-root" data-live=\{live \? "" : undefined\}[^>]*>/);
  });
});
