import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { LOOKS_AFTER, LOOK_GROUPS, looksAtFirst, shelfUpTo } from "@/lib/reader/lookShelf";
import { FREE_THEMES, READING_THEMES, THEME_FAMILIES, isCollectionTheme, themesOfFamily } from "@/lib/reader/readingModes";

/**
 * The reader's settings (components/reader/settings/; the sheets that hold
 * them are components/bible/ReaderSheet.tsx and ReaderSettingsMenu.tsx).
 *
 * His note 23 of 2026-12-29: "better reader settings design and function".
 * What was there: a list under the three dots, whose first row closed it to
 * open a second sheet over the chapter, with four A's, three names of faces,
 * three of spacings and five looks, and a way out to Settings for the other
 * seventeen. A size was three taps away and the chapter it changed was behind
 * the sheet.
 *
 * What a reader would notice if this broke: the page dark or hidden behind
 * the sheet again, so that a change is made without being seen; a look
 * missing or twice; a sweep along the looks that drags the whole sheet, or a
 * pull on them that moves nothing; a book of the Library with other controls
 * than the Bible's.
 *
 * vitest here has no browser: the sums are tested as sums
 * (./textInSight.test.ts, lib/ui/__tests__/sheetGesture.test.ts), and the
 * wiring and the stylesheet are read as source. What a finger does is walked
 * by docs/plans/update-notes/reader/proof/settings.mjs.
 */

const ROOT = process.cwd();
const read = (file: string) => fs.readFileSync(path.join(ROOT, file), "utf8").replace(/\r\n/g, "\n");
/** Without its notes: a word in the prose is not a rule. */
const code = (file: string) => read(file).replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|\s)\/\/[^\n]*/g, "$1");

const DIR = "components/reader/settings";
const LOOKS = code(`${DIR}/Looks.tsx`);
const LETTERS = code(`${DIR}/Letters.tsx`);
const TILES = code(`${DIR}/Tiles.tsx`);
const INSIGHT = code(`${DIR}/PageInSight.tsx`);
const BIBLE = code("components/bible/ReaderSheet.tsx");
const MENU = code("components/bible/ReaderSettingsMenu.tsx");
const OURS = code(`${DIR}/settings.css`);
const HOUSE = code("app/globals.css") + code("app/pieces.css");

/** The declarations of the one rule with exactly this selector. */
function decls(selector: string, css = OURS): Record<string, string> {
  const at = css.indexOf(`\n${selector} {`);
  expect(at, selector).toBeGreaterThan(-1);
  return Object.fromEntries(
    css
      .slice(css.indexOf("{", at) + 1, css.indexOf("}", at))
      .split(";")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => [line.slice(0, line.indexOf(":")).trim(), line.slice(line.indexOf(":") + 1).trim()]),
  );
}
const px = (v: string) => Number(/^(-?[\d.]+)px$/.exec(v)?.[1]);

describe("one low sheet, and the page over it is its preview", () => {
  it("stands over a page in full light, as high as what it shows first", () => {
    for (const [name, src] of [["the Bible's", BIBLE], ["a work's", MENU]]) {
      expect(src, name).toMatch(/<Sheet open=\{open\} onClose=\{onClose\} title=\{[^\n]*\} rest=\{restOf\} clear panelClassName="rs-sheet" bodyClassName="rs-body">/);
      expect(src, name).toContain("<PageInSight open={open} rest={restOf} stay={stay} />");
    }
    // Nothing darkens the page over a sheet that is `clear`, and a tap on the page still closes it.
    const house = code("components/ui/Sheet.tsx");
    expect(house).toContain('className={clear ? "absolute inset-0" : "absolute inset-0 bg-[var(--scrim)]"}');
    expect(house).toMatch(/aria-label=\{t\("common\.close"\)\}\s*onClick=\{onClose\}\s*className=\{clear/);
    // So its own edge says where it begins: the card's color in every look, and the one shadow.
    expect(decls(".rs-sheet.rs-sheet")).toMatchObject({ "--sheet-on": "var(--card)", "box-shadow": "var(--shadow-float)" });
  });

  it("opens to the foot of the looks, and where the chapter has the Greek, of its switch", () => {
    const marks = (src: string) => [...src.matchAll(/<div data-rs-rest="">\s*<(\w+)/g)].map((m) => m[1]);
    expect(marks(BIBLE)).toEqual(["Looks", "ToggleRow"]);
    // A work has no tiles, so the looks stand higher, and Focus under them is in sight.
    expect(marks(MENU)).toEqual(["ToggleRow"]);
    expect(code(`${DIR}/rest.ts`)).toContain("const mark = marks[marks.length - 1];");
  });

  it("has the same letters and looks for a chapter, a work and the computer", () => {
    expect(BIBLE.match(/<Letters /g)).toHaveLength(1);
    expect(BIBLE.match(/<Looks \/>/g)).toHaveLength(1);
    expect(MENU.match(/<Letters /g)).toHaveLength(2);
    expect(MENU.match(/<Looks \/>/g)).toHaveLength(1);
    expect(MENU.match(/<Looks grid \/>/g)).toHaveLength(1);
  });

  it("is opened with the four things its callers know, and holds no sound: that is the pill's", () => {
    expect(MENU).toMatch(/export function ReaderSettingsSheet\(\{\s*open,\s*onClose,\s*showInterlinear,\s*startSize,\s*\}/);
    for (const src of [BIBLE, MENU]) expect(src).not.toMatch(/Ambience|openAmbience/);
    expect(code("components/bible/MobileChapterPill.tsx")).toContain('<AmbienceButton variant="pill" />');
    expect(code("components/saints/MobileWorkPill.tsx")).toContain("<AmbienceButton");
  });

  it("the page goes to the words as the sheet rises, and back as it leaves, unless Focus was chosen", () => {
    // Only the page is moved, never by an element's own pull into view, which takes the sheet with it.
    expect(INSIGHT).not.toContain("scrollIntoView");
    expect(INSIGHT).toContain("if (!moved || stay.current || !own.el.isConnected) return;");
    for (const src of [BIBLE, MENU]) expect(src).toMatch(/stay\.current = true;\s*onClose\(\);/);
    // With motion off it is there at once, and no change comes up through a fade.
    expect(INSIGHT.match(/behavior: scrollBehavior\(\)/g)).toHaveLength(2);
    expect(INSIGHT).toContain("if (!prefersReducedMotion()) words.animate?.(");
  });
});

describe("the tiles: what a reader does with the chapter", () => {
  it("are four, in two pairs, so long words turn them two and two and never three and one", () => {
    expect(TILES).toContain("children: readonly [ReactNode, ReactNode, ReactNode, ReactNode]");
    expect(TILES.match(/className="rs-pair"/g)).toHaveLength(2);
    expect(decls(".rs-pair")).toMatchObject({ "min-width": "max-content", flex: "1 1 calc(50% - 4px)", "grid-template-columns": "1fr 1fr" });
    expect(px(decls(".rs-tile")["min-height"])).toBeGreaterThanOrEqual(44);
  });

  it("say what they are, whether they are on and what they open", () => {
    expect(TILES).toContain('aria-label={label} aria-pressed={on} aria-haspopup={opens ? "dialog" : undefined}');
    expect(decls('.rs-tile[aria-pressed="true"]')).toMatchObject({ "background-color": "var(--accent)", color: "var(--on)" });
  });
});

describe("the letters", () => {
  it("are one slider between a small A and a large one, and each step is a finger's", () => {
    expect(LETTERS).toContain("<SizeSlider at={at}");
    expect(LETTERS.match(/onClick=\{\(\) => step\((?:-1|1)\)\}/g)).toHaveLength(2);
    // The slider answers the keys and a screen reader; the two A's are a finger's alone.
    expect(LETTERS.match(/<button type="button" aria-hidden tabIndex=\{-1\}/g)).toHaveLength(2);
    expect(decls(".rs-size")["grid-template-columns"]).toBe("44px minmax(0, 1fr) 44px");
    expect(px(decls(".rs-a").height)).toBe(44);
  });

  it("show a face as itself and a spacing as its lines, each with its name for a screen reader", () => {
    expect(LETTERS.match(/aria-pressed=\{(?:font === face|leading === space)\} aria-label=\{t\(name\)\} title=\{t\(name\)\}/g)).toHaveLength(2);
    expect(LETTERS).toContain('role="group" aria-label={t("bible.fontLabel")} className="ui-choice"');
    expect(LETTERS).toContain('role="group" aria-label={t("bible.lineSpacing")} className="ui-choice"');
  });
});

describe("the looks: every one, on one shelf", () => {
  const ids = LOOK_GROUPS.flatMap((g) => g.looks.map((look) => look.id));

  it("has each look once, and none is left on another page", () => {
    expect(new Set(ids).size).toBe(ids.length);
    expect([...ids].sort()).toEqual(READING_THEMES.map((m) => m.id).sort());
  });

  it("begins with what every reader has, then the season's, the families in their page's order, and the two earned", () => {
    expect(LOOK_GROUPS.map((g) => g.id)).toEqual(["free", "season", ...THEME_FAMILIES.map((f) => f.id), "earned"]);
    expect(LOOK_GROUPS[0].looks.every((look) => FREE_THEMES.includes(look.id) && !look.season)).toBe(true);
    expect(LOOK_GROUPS.at(-1)?.looks.every((look) => isCollectionTheme(look.id))).toBe(true);
    for (const family of THEME_FAMILIES) expect(LOOK_GROUPS.find((g) => g.id === family.id)?.looks, family.id).toEqual(themesOfFamily(family.id));
    for (const group of LOOK_GROUPS) expect(group.looks.length, group.id).toBeGreaterThan(0);
  });

  it("is swept sideways from edge to edge of the sheet, and a pull up or down on it is the sheet's", () => {
    expect(LOOKS).toMatch(/<div ref=\{shelf\} role="group" aria-label=\{t\("ui\.readingMode"\)\} className="rs-shelf" data-grid=\{grid \? "" : undefined\} data-sheet-sweep="">/);
    const shelf = decls(".rs-shelf");
    // "auto" alone would make the other way scroll too, and the sheet would leave every pull to it.
    expect(shelf.overflow).toBe("auto hidden");
    expect(shelf["scroll-snap-type"]).toBe("x proximity");
    expect(shelf["scrollbar-width"]).toBe("none");
    expect(shelf["margin-inline"]).toBe("calc(var(--spacing) * -5)");
    expect(shelf["padding-inline"]).toBe("calc(var(--spacing) * 5)");
    // No part of the sheet keeps a pull from it here.
    for (const src of [LOOKS, LETTERS, TILES, BIBLE]) expect(src).not.toContain("data-sheet-nodrag");
  });

  it("stands at the look that is worn as the sheet opens, and moves the shelf alone", () => {
    expect(LOOKS).toContain('all.findIndex((el) => el.getAttribute("aria-pressed") === "true")');
    expect(LOOKS).toContain("inSightBy({");
    expect(LOOKS).toContain('row.scrollBy({ left: by, behavior: placed.current ? scrollBehavior() : "instant" })');
    expect(LOOKS).not.toContain("scrollIntoView");
    // Where nothing sweeps nothing is moved.
    expect(LOOKS).toContain("if (!row || grid) return;");
  });

  it("rises with the looks the sheet shows, and the rest come once it stands: nearly half of what the tap drew was out of sight", () => {
    for (const worn of ids) {
      const first = ids.slice(0, looksAtFirst(worn));
      // The one that is worn and all before it, so the shelf stands where it will stay.
      expect(first, worn).toContain(worn);
      // After it, more than the widest sheet has room for; the season's may be hidden, so they do not count.
      const after = first.slice(first.indexOf(worn) + 1).filter((id) => !READING_THEMES.find((m) => m.id === id)?.season);
      const left = ids.slice(ids.indexOf(worn) + 1).filter((id) => !READING_THEMES.find((m) => m.id === id)?.season);
      expect(after.length, worn).toBe(Math.min(LOOKS_AFTER, left.length));
    }
    // The one before it, itself and these: 560 px of a tablet's sheet, 72 to a page and 10 between two.
    expect((1 + 1 + LOOKS_AFTER) * 82).toBeGreaterThan(560);
    // A look no shelf has is as the first.
    expect(looksAtFirst("none")).toBe(looksAtFirst(ids[0]));
    expect(looksAtFirst(ids[0])).toBeLessThan(ids.length / 2);
    for (const n of [1, 4, 9, ids.length]) {
      const shelf = shelfUpTo(n);
      expect(shelf.flatMap((g) => g.looks.map((look) => look.id)), String(n)).toEqual(ids.slice(0, n));
      for (const group of shelf) expect(group.looks.length, group.id).toBeGreaterThan(0);
    }
    expect(shelfUpTo(ids.length)).toEqual(LOOK_GROUPS);
    // A computer's panel has all of them in sight.
    expect(LOOKS).toContain("{(grid || risen ? LOOK_GROUPS : shelfUpTo(looksAtFirst(worn))).map((group) => (");
    expect(code(`${DIR}/useRisen.ts`)).toMatch(/window\.setTimeout\(\(\) => \{\s*callOff = whenFree\(\(\) => startTransition\(\(\) => setRisen\(true\)\)\);\s*\}, SHEET_RISE_MS\);/);
  });

  it("is a small page in the look's own colors with its sign and its name, each more than a finger wide and tall", () => {
    expect(LOOKS).toContain('className="rs-page set-mode-swatch"');
    expect(LOOKS).toContain("data-tile={look.id}");
    expect(LOOKS).toContain('<span className="rs-name">{name}</span>');
    expect(px(decls(".rs-page.rs-page").height)).toBeGreaterThanOrEqual(44);
    expect(decls(".rs-look")["--wide"]).toBe("calc(72px * min(var(--letters, 1), 1.4))");
    // The sign stands under the letters, whole, and never behind them.
    const [top, size] = [px(decls(".rs-page.rs-page")["padding-top"]), 24];
    expect(px(decls(".rs-page.rs-page::before").top)).toBeGreaterThanOrEqual(top + size);
    // The one with a room behind its page asks for it by name.
    expect(LOOKS).toContain('data-try-look={look.id === "nightsky" ? look.id : undefined}');
    expect(decls(".rs-page.rs-page[data-try-look]").background).toBe("var(--room)");
  });

  it("is never hidden from a reader without Plus: it has a small lock, and a tap opens the one sheet that says more", () => {
    expect(LOOKS).toContain("const { pick, worn, allows, locked } = usePalettePick();");
    expect(LOOKS).toContain("const paid = locked && !allows(look.id);");
    expect(LOOKS).toMatch(/\{paid && !left \? <PlusLock size=\{13\} className="rs-lock" \/> : null\}/);
    expect(LOOKS).toContain('paid && !left ? "Purify Plus" : null');
  });

  it("says how far a reader has come on the two that are earned, and a tap opens what is left to read", () => {
    expect(LOOKS).toContain("<EarnSheet goal={goal} locked={locked} onClose={() => setGoal(null)} />");
    expect(LOOKS).toContain('aria-haspopup={left ? "dialog" : undefined}');
    // Earned, or the reader's own already: a look like the rest, which can be put down again.
    expect(LOOKS).toContain("const left = progress && !progress.earned && theme !== look.id ? progress : null;");
    const sheet = read("components/reader/EarnSheet.tsx");
    expect(sheet).toContain('<p className="earn-sheet-plus">{t("settings.palettePlusNote")}</p>');
    expect(sheet).toContain("data-earn-doors={goal}");
    expect(read("components/reader/EarnMarks.tsx")).toContain('t("settings.paletteProgress", { count: progress.read, total: progress.of })');
  });

  it("on a computer stands six to a row, none alone, with the name of the one worn or pointed at over them", () => {
    expect(decls(".rs-shelf[data-grid]")["grid-template-columns"]).toBe("repeat(6, minmax(0, 1fr))");
    // With the season's look and without it.
    for (const count of [ids.length, ids.length - READING_THEMES.filter((m) => m.season).length]) expect(count % 6, String(count)).not.toBe(1);
    expect(LOOKS).toContain("look.id === (pointed ?? worn)");
    expect(LOOKS).toContain("title={grid ? name : undefined}");
  });
});

describe("drawn with the one system", () => {
  it("writes no color and no picture's address: every one is the look's own name for it", () => {
    for (const file of fs.readdirSync(path.join(ROOT, DIR))) {
      const src = code(`${DIR}/${file}`);
      expect(src, file).not.toMatch(/#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(|\boklch\(|color-mix|\/themes\//);
      expect(src, file).not.toContain("style={");
    }
  });

  it("draws no dashed box, here or on the two that are earned, anywhere", () => {
    for (const src of [LOOKS, OURS, code("components/settings/ReadingModePages.tsx")]) expect(src).not.toMatch(/dashed/);
    // A goal is the look's own tile in Settings, lit as it will be (build 95 note 27): what is unfilled is the progress itself.
    expect(read("components/settings/ReadingModePages.tsx")).toMatch(/export function GoalTile[\s\S]*?<LookTile id=\{mode\.id\} name=\{name\} font=\{font\} marks=\{inside \? <EarnMarks [\s\S]*?\{inside \? null : <EarnMarks /);
    for (const rule of [".look", ".look-tile", ".set-mode", ".set-mode-swatch"]) expect(JSON.stringify(decls(rule, HOUSE)), rule).not.toMatch(/dashed|outline|"opacity"/);
    // The marks that fill and the faces that light: the move is the house's and stops for a reader who asked for stillness.
    expect(decls(".earn-marks > i[data-on]", HOUSE)["background-color"]).toBe("var(--color-paper)");
    expect(decls(".earn-faces > img[data-on]", HOUSE).filter).toBe("none");
    expect(decls(".set-root[data-live] .earn-marks > i", HOUSE).transition).toContain("var(--ease-house)");
    expect(decls(".set-root[data-live] .earn-faces > img", HOUSE).transition).toContain("var(--ease-house)");
    expect(HOUSE).toContain(':where([data-motion="reduce"]) .set-root[data-live] .earn-marks > i {');
  });

  it("moves in the house's motion, and stands still for a reader who asked for it", () => {
    expect(decls(".rs-page.rs-page").transition).toBe("box-shadow 200ms var(--ease-house)");
    expect(decls(':where([data-motion="reduce"]) .rs-page.rs-page').transition).toBe("none");
    // A choice read from the device stands where it is as the sheet rises, and glides only when it is changed.
    for (const src of [BIBLE, MENU]) expect(src).toContain('data-rs="" data-live={live ? "" : undefined}');
  });

  it("on a phone on its side stands at the page's end, whole, with the chapter beside it", () => {
    const side = OURS.slice(OURS.indexOf("@media (max-height: 499.98px) and (orientation: landscape)"));
    expect(side).toMatch(/\.rs-sheet\.rs-sheet \{\s*inset-inline-start: auto;\s*width: min\(400px, 52vw\);\s*max-height: 100dvh;/);
  });
});
