// The Scripture chapter screen on a phone and a tablet (1.8, "The page").
//
// The owner's pick B of round 2, locked 2026-10-27 (Homebase/boards/
// purify-master/variants/02-bible.png, INDEX.md): "No bar at all, only two
// round buttons over the page. The chapter opens like a book. The floating
// pill comes back when you scroll up, with Listen." And from 1.7 (his notes 1
// to 8 of 2026-10-16, r17/BRAINSTORM.md), what the page keeps: the
// translation, the book and the settings each in a movable sheet, the slim
// chapter strip with the current chapter lit, on a tablet one centred column
// with the Fathers in the sheet, and focus mode's way out at the foot.
//
// His pick B of 2026-10-28 (r18/choose/4-bible-buttons, "Two (Aa inside
// •••)"): the two round buttons are the way back and •••. With it, "add
// everything we left out": the tab bar steps away with the buttons and the
// pill, on this screen alone. Until 2.1 the reader's settings were the first
// row of the ••• sheet and a second sheet over the chapter; his note 23 of
// 2026-12-29 ("better reader settings design and function") made the two one
// low sheet, whose page is its preview. What is in it, and how each part is
// drawn, is lib/reader/__tests__/readerSettings.test.ts.
//
// What a reader would notice if this broke: a bar back over the chapter, the
// first verse at the foot of the first screen again under a row of pills, a
// control of the old bar or row with nowhere to be found, the pill and the
// round buttons that never leave or never come back, the words under the
// clock, the iPad's text pushed left, or "Exit focus" back in the top right.
// This reads the source; the built screens are measured by sections 33, 35
// and 43 of scripts/export-walk.mjs.

import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = join(__dirname, "..", "..", "..");
const read = (path: string) => readFileSync(join(root, path), "utf8").replace(/\r\n/g, "\n");
/** A file's code without its notes, so a note about the old screen is not read as the screen. */
const code = (path: string) =>
  read(path)
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, "")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "");
/** The stylesheet's rules without its notes. */
const rules = () => read("app/globals.css").replace(/\/\*[\s\S]*?\*\//g, "");

const SCREEN = "components/bible/ChapterScreen.tsx";
const PAGE = "app/(app)/bible/[book]/[chapter]/page.tsx";
const BAR = "components/nav/MobileTopBar.tsx";
const ACTIONS = "components/bible/MobileReaderActions.tsx";
const SHEET = "components/bible/ReaderSheet.tsx";
const PILL = "components/bible/MobileChapterPill.tsx";

describe("the parts the chapter page hands its screen", () => {
  it("each carry a key, so one that reaches the browser late is never warned of as an unkeyed list", () => {
    const page = code(PAGE);
    expect(page).toMatch(/<MobileTopBar\s+key="top-bar"/);
    expect(page).toMatch(/<LicensedChapterReader\s+key="reader"/);
    expect(page).toMatch(/<ChapterReader\s+key="reader"/);
    expect(page).toContain('<LazyStudyRail key="rail"');
    expect(page).toContain('<StudyRail key="rail"');
  });
});

describe("no bar: round buttons over the page", () => {
  it("mounts the page's top as plates, the way back to the Bible on one side and ••• on the other", () => {
    const page = code(PAGE);
    const bar = /<MobileTopBar\b[\s\S]*?\/>\s*\}/.exec(page)?.[0] ?? "";
    expect(bar).toMatch(/<MobileTopBar\s+key="top-bar"\s+plates\b/);
    expect(bar).toContain('back="/bible"');
    expect(bar).toMatch(/trailing=\{\s*<MobileReaderActions\b[\s\S]*configuredLicensed=\{configuredLicensed\}/);
    // The page names itself: no title in the bar, no verse line under it.
    expect(bar).not.toMatch(/\btitleKey=|\bsubtitle=/);
    expect(page).not.toContain("ChapterVerseStatus");
  });

  it("draws no bar in plates mode: no ground, no title and no search of its own", () => {
    const bar = code(BAR);
    const plates = bar.slice(bar.indexOf("if (plates) {"), bar.indexOf("return (", bar.indexOf("if (plates) {") + 40));
    expect(plates).toContain("data-mobile-topbar");
    expect(plates).toContain("data-plates");
    expect(plates).toContain("data-plates-row");
    expect(plates).toContain('style={{ paddingTop: "env(safe-area-inset-top, 0px)" }}');
    expect(plates).toMatch(/pointer-events-none fixed inset-x-0 top-0 z-30/);
    for (const gone of ["<h1", "<SearchTrigger", "bg-night", "backdrop-blur", "border-b"]) {
      expect(plates, gone).not.toContain(gone);
    }
    // The site's menu stays on the web, where a phone has no tab bar.
    expect(plates).toMatch(/<WebOnly>\s*<SiteMenuButton \/>\s*<\/WebOnly>/);
  });

  it("holds one round button opposite the way back, •••, and it opens one sheet (his pick B of 2026-10-28, and his note 23)", () => {
    const actions = code(ACTIONS);
    const buttons = [...actions.matchAll(/<button\b[\s\S]*?<\/button>/g)].map((m) => m[0]);
    expect(buttons).toHaveLength(1);
    expect(buttons[0]).toContain('aria-label={t("bible.moreActions")}');
    expect(buttons[0]).toContain("<More size={TOP_ICON.size} />");
    expect(buttons[0]).toContain('aria-haspopup="dialog"');
    // The way back's own size, painted, not a 40px box with a 44px reach (build 89 note 15).
    expect(buttons[0]).toContain("className={`tap-press ${TOP_PLATE}`}");
    // No round Aa of its own any more.
    expect(actions).not.toContain('t("bible.readerSettings")');
    expect(actions).not.toMatch(/<span>A<\/span>\s*<span>a<\/span>/);
    // One sheet and one state: how the page looks is in it, never a second sheet over the chapter it changes.
    expect(actions).toContain("const [open, setOpen] = useState(false);");
    expect(actions.match(/<[A-Z]\w*Sheet\b/g)).toEqual(["<ReaderSheet"]);
    expect(actions).toMatch(/<ReaderSheet\s+open=\{open\}\s+onClose=\{\(\) => setOpen\(false\)\}/);
  });

  it("gives the plates the design's look in every palette: opaque, inside a hairline, never blurred", () => {
    const css = rules();
    const plate = /\[data-mobile-topbar\]\[data-plates\] :is\(a, button\) \{([^}]*)\}/.exec(css)?.[1] ?? "";
    // Each takes a touch, unless its row is stepping away (the bar's word,
    // --bar-touch: lib/ui/__tests__/awayTakesNoTouch.test.ts).
    expect(plate).toContain("pointer-events: var(--bar-touch, auto);");
    expect(plate).toContain("border-radius: 9999px;");
    expect(plate).toContain("background-color: var(--card);");
    expect(plate).toContain("border-color: var(--line);");
    const section = css.slice(css.indexOf("[data-mobile-topbar][data-plates] {"), css.indexOf("@keyframes page-open-rise"));
    expect(section).not.toMatch(/backdrop-filter|blur\(/);
  });
});

describe("the safe areas", () => {
  it("keeps the strip under the clock covered, and the page starting under the plates", () => {
    const css = rules();
    expect(css).toMatch(/\[data-mobile-topbar\]\[data-plates\] \{\s*background: linear-gradient\(var\(--color-night\), var\(--color-night\)\) top \/ 100% env\(safe-area-inset-top, 0px\) no-repeat;/);
    // On the web the page pads for a notch as the bar did; in the apps <main> does (.safe-pt).
    // The plates' row and the design's 20px, in step with the row (build 89 note 15).
    expect(css).toMatch(/html:not\(\.is-native\) \.under-plates \{\s*padding-top: calc\(var\(--plates-row-h\) \+ 20px \+ env\(safe-area-inset-top, 0px\)\);/);
    expect(css).toMatch(/html\.is-native \.under-plates \{\s*padding-top: calc\(var\(--plates-row-h\) \+ 20px\);/);
    expect(code(SCREEN)).toMatch(/<section className="[^"]*\bunder-plates md:pt-16\b[^"]*\bsafe-pb-reader\b/);
    expect(code("app/(app)/bible/[book]/[chapter]/loading.tsx")).toContain("under-plates md:pt-16");
    // The tablet's 16px under a sticky bar went with the bar.
    expect(css).not.toContain("native-md-pt-4");
  });

  it("runs the reading line along the top, under the status bar, and on the computer under its header", () => {
    const css = rules();
    expect(css).toMatch(/\.reader-progress \{\s*top: env\(safe-area-inset-top, 0px\);/);
    expect(css).toMatch(/html:not\(\.is-native\) \.reader-progress \{\s*top: 72px;/);
    const bar = code("components/bible/ReadingProgressBar.tsx");
    expect(bar).toContain('className="reader-progress fixed left-0 right-0 z-50"');
    expect(bar).not.toContain("below-topbar");
    // Focus lifts it to the top on the computer too, after the rule that sets it under the header.
    expect(css.indexOf("html.reader-focus .reader-progress")).toBeGreaterThan(css.indexOf("html:not(.is-native) .reader-progress"));
  });

  it("keeps the pill clear of the tab bar, the player, today's readings bar and the home indicator", () => {
    expect(code(PILL)).toContain(
      '"calc(var(--tab-bar-h) + var(--now-playing-h) + var(--readings-flow-h, 0px) + env(safe-area-inset-bottom, 0px) + 12px)"',
    );
  });
});

describe("the chapter opens like a book", () => {
  const screen = code(SCREEN);
  const column = screen.indexOf('<div className="min-w-0 mx-auto w-full max-w-[680px] xl:max-w-[clamp(680px,calc(465px+17.1vw),794px)]">');
  const title = screen.indexOf('<header id="chapter-title"');
  const header = screen.slice(title, screen.indexOf("</header>", title));

  it("opens on its words: nothing stands above the title in the text's column", () => {
    expect(column).toBeGreaterThan(-1);
    expect(title).toBeGreaterThan(column);
    expect(screen.slice(column, title).replace(/<div className="min-w-0 mx-auto w-full max-w-\[680px\] xl:max-w-\[clamp\(680px,calc\(465px\+17\.1vw\),794px\)\]">/, "").trim()).toBe("");
    // The 1.7 row, the field and the strip are not on the page.
    for (const gone of ["<MobileTranslationPill", "<MobileBookPill", "<MobileChapterStrip", "<BibleSearch layer", '<div className="md:hidden native-md-block" data-reader-chrome>']) {
      expect(screen, gone).not.toContain(gone);
    }
  });

  it("names the book, large, over its chapter, in one heading, with a short rule under it", () => {
    const h1 = /<h1[^>]*>([\s\S]*?)<\/h1>/.exec(header)?.[1] ?? "";
    expect(h1).toMatch(/<span className="page-open-title [^"]*text-\[40px\][^"]*min-\[380px\]:text-\[44px\]">\s*<T k=\{`bible\.books\.\$\{slug\}`\} \/>\s*<\/span>\{" "\}/);
    // On a computer the wheel wraps the words (2.0, ChapterWheel), its note above it.
    expect(h1).toMatch(/<span className="page-open-sub [^"]*text-paper\/55">\s*(?:(?:\{\/\*[^]*?\*\/\}\s*)?<ChapterWheel slug=\{slug\} chapter=\{chapter\}>\s*)?<T k="bible\.chapterN" replacements=\{\{ n: chapter \}\} \/>/);
    expect(header).toContain('className="mb-5 text-center"');
    expect(header).toMatch(/<span aria-hidden className="page-open-rule mx-auto mt-5 block h-px w-7 bg-paper\/25" \/>/);
    // No Listen on the title's line, and no rule across the column under it.
    expect(header).not.toContain("ListenButton");
    expect(screen).not.toMatch(/<hr\b/);
  });

  it("its opening, where words come in on a screen already there: the name, the chapter, the rule and the first lines, one after another (a page arrives whole: lib/ui/__tests__/arrivesWhole.test.ts)", () => {
    const css = rules();
    expect(css).toMatch(/@keyframes page-open-rise \{\s*from \{ opacity: 0; transform: translateY\(var\(--rise-title, 6px\)\); \}/);
    expect(css).toMatch(/@keyframes page-open-fade \{\s*from \{ opacity: 0; \}/);
    expect(css).toMatch(/@keyframes page-open-draw \{\s*from \{ transform: scaleX\(0\); \}/);
    for (const [selector, keyframes] of [
      [".page-open-title", "page-open-rise"],
      [".page-open-sub", "page-open-fade"],
      [".page-open-rule", "page-open-draw"],
      [".page-open-after", "page-open-fade"],
      [".page-open-words > :nth-child(-n + 8)", "page-open-fade"],
    ]) {
      const body = new RegExp(`(^|\\})\\s*${selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*\\{([^}]*)\\}`, "m").exec(css)?.[2] ?? "";
      expect(body, selector).toContain(`animation: ${keyframes} `);
      // Filled backwards, so nothing keeps a transform or a stacking context.
      expect(body, selector).toMatch(/\bbackwards;/);
      expect(body, selector).not.toMatch(/\b(both|forwards)\b/);
    }
    // The verses arrive in reading order, a tight step apart.
    expect(css).toContain("var(--nth, 0) * var(--stagger-step-tight)");
    expect(css).toMatch(/\.page-open-words > :nth-child\(8\) \{ --nth: 7; \}/);
    const reader = code("components/bible/ChapterReader.tsx");
    // 1.9: Candlelight adds its own class to the same container.
    expect(reader).toContain('cn("page-open-words space-y-2", flowable && "reading-flow", candle && "candle-reading")');
    // The first verse wears its number as every verse does: no drop cap.
    expect(reader).not.toContain("dropCap");
  });

  it("has its escape: with motion off the page is simply there", () => {
    const css = rules();
    for (const selector of [".page-open-title", ".page-open-sub", ".page-open-rule", ".page-open-after", ".page-open-words > :nth-child(-n + 8)"]) {
      expect(css, selector).toContain(`:where([data-motion="reduce"]) ${selector}`);
    }
    const escape = /:where\(\[data-motion="reduce"\]\) \.page-open-words > :nth-child\(-n \+ 8\) \{\s*animation: none;/.exec(css);
    expect(escape).not.toBeNull();
  });

  it("folds Before you read to one line under the title, opening in place", () => {
    const intro = screen.slice(screen.indexOf("{intro && introFacts ? ("), screen.indexOf("{intro && !introFacts"));
    expect(intro).toMatch(/^\{intro && introFacts \? \(\s*<details className="ui-card p-0 page-open-after group\/intro /);
    expect(intro).toMatch(/<summary[^>]*>\s*<T k="bible\.beforeYouRead" \/>/);
    // Closed until a tap: no `open` on either fold.
    expect(intro).not.toMatch(/<details\b[^>]*\sopen[\s>=]/);
    // Everything it held is still in it: what the book is, who wrote it and
    // when, and the longer word with its sources.
    for (const part of ["{introFacts.about}", '<T k="bible.introBy" />', '<T k="bible.introWhen" />', '<T k="bible.aboutThisBook" />', "marked(intro, introSources, INTRO_SOURCE)", '<SourceList id="intro-sources"']) {
      expect(intro, part).toContain(part);
    }
    expect(screen.indexOf("{intro && introFacts ? (")).toBeGreaterThan(screen.indexOf("</header>"));
    // The verses: the page's reader, or a Bible the reader downloaded in its place (1.9).
    expect(screen.indexOf(" : reader}")).toBeGreaterThan(screen.indexOf("{intro && introFacts ? ("));
    // "Psalm 52 in most Bibles" is the Septuagint numbering's line: a Bible
    // numbered as the Hebrew (the Van Dyck's Psalm 51 is Psalm 51) has none.
    expect(screen).toContain('const psalmLine = slug === "psalms" && downloaded?.bible.psalms !== "hebrew" ? hebrewLine(chapter) : null;');
  });
});

describe("the ••• sheet: what stood above the title and in the bar, one tap away", () => {
  const sheet = code(SHEET);

  it("holds Focus, the one search, the version and the bookmark as four tiles, and the Greek after the looks", () => {
    const tiles = [...sheet.slice(sheet.indexOf("<Tiles>"), sheet.indexOf("</Tiles>")).matchAll(/<Tile\b[\s\S]*?\/>\s*(?=<Tile|\{\/\*|$)/g)].map((m) => m[0]);
    expect(tiles.map((tile) => /name="(\w+)"/.exec(tile)?.[1])).toEqual(["focus", "search", "version", "bookmark"]);
    const [focus, search, version, bookmark] = tiles;
    expect(focus).toContain('word={t("ui.focus")} label={t("bible.focusReading")} onClick={focus}');
    expect(search).toContain('word={t("common.search")}');
    // What the chapter is read in: the English's name, or a downloaded Bible's (1.9).
    expect(version).toContain('word={label}');
    expect(version).toContain('label={t("bible.switchTranslationCurrentAria", { name: label })}');
    expect(bookmark).toContain('word={t("prayers.reader.bookmark")} label={t("bible.bookmarkThisChapter")} on={saved} onClick={toggleSaved}');
    // The bookmark is the same one the computer's Save writes.
    expect(sheet).toMatch(/kind: "bible-chapter",\s*book,\s*bookName,\s*chapter,/);
    expect(sheet).toMatch(/\{showInterlinear \? \(\s*<div data-rs-rest="">\s*<ToggleRow on=\{greek\} label=\{t\("bible\.interlinearGreek"\)\} onClick=\{toggleGreek\} \/>/);
    const order = ["<Tiles>", "<Letters ", "<Looks />", 't("bible.interlinearGreek")', "<NightReadingRow", 't("bible.paragraphs.setting")', 't("bible.keepScrolling.setting")', "<SettingsRow "].map((part) => sheet.indexOf(part));
    expect(order.every((at, i) => at > -1 && (i === 0 || at > order[i - 1])), order.join(", ")).toBe(true);
    // No row of chapters (the fifty, 21, his yes of 2026-12-14): the title opens them as a grid, the
    // pill turns them, and the strip here was a third way to do one thing.
    expect(sheet).not.toContain("<MobileChapterStrip");
  });

  it("has one search, opened on the Bible, and no row doing the title's job (the owner's note 82 of build 86)", () => {
    // "2 search bars here and they do the same thing": the tile opens the
    // one search on the Bible, and Everything is a door away on it.
    expect(sheet.split('openSearch("bible")').length - 1).toBe(1);
    expect(sheet).not.toMatch(/<BibleSearch\b|<SearchDoor\b|<SearchTrigger\b/);
    expect(code("components/bible/BibleSearch.tsx")).toContain('place="bible"');
    // The Book row did what the chapter's title does since r3-20 A: it opens
    // the books sheet, which the pill holds for both.
    expect(sheet).not.toContain('t("bible.bookLabel")');
    expect(sheet).not.toContain("BookPicker");
    expect(code(SCREEN)).toContain("function TitleOpensBooks");
  });

  it("goes first when it opens the search, the versions or Settings, so one sheet never opens over another", () => {
    expect(sheet).toMatch(/onClick=\{\(\) => \{\s*onClose\(\);\s*openSearch\("bible"\);/);
    expect(sheet).toMatch(/onClick=\{\(\) => \{\s*onClose\(\);\s*setTranslations\(true\);/);
    expect(sheet).toContain("<SettingsRow onLeave={onClose} />");
    expect(sheet).toMatch(/<Sheet open=\{translations\} onClose=\{\(\) => setTranslations\(false\)\}/);
  });

  it("opens the translations in a movable sheet, from the same list as the computer's popover", () => {
    expect(sheet).toMatch(/<TranslationList\b/);
    expect(sheet).toContain("useTranslationChoice(book, configuredLicensed)");
    const popover = code("components/bible/TranslationSwitcher.tsx");
    expect(popover).toMatch(/<TranslationList\b/);
    // One list, in lib/bible/translations.ts; no copy of it, and no badges.
    for (const file of ["components/bible/TranslationSwitcher.tsx", "components/bible/TranslationList.tsx", SHEET]) {
      const src = code(file);
      expect(src, file).not.toMatch(/const TRANSLATIONS\b/);
      expect(src, file).not.toMatch(/translationBadge/);
    }
  });

  it("a toggle is the house's switch, and a choice the house's track", () => {
    const settings = code("components/bible/ReaderSettingsMenu.tsx");
    expect(settings).toContain('className="ui-switch"');
    expect(code("components/reader/settings/Letters.tsx").match(/className="ui-choice"/g)).toHaveLength(2);
    expect(settings).not.toMatch(/border-gold text-night bg-gold/);
  });

  it("opens the one search as a screen of its own, turned to the Bible, over the pill, down to the keyboard", () => {
    // The owner, 1.7.1: search on the Bible screen "conflicts with the bottom
    // and the Matthew one, or like the pill". From 1.8 (his pick of r3-12,
    // "C, with the mix of B") it is the app's one search, turned to the
    // Bible, on a phone, a tablet and a computer alike.
    const screen = code("components/search/CommandPalette.tsx");
    // Over the pill (z-40 and fixed) and the tab bar, mounted in the root frame.
    const sheet = read("components/search/search.css");
    expect(sheet).toMatch(/\n\.search-screen \{[^}]*position: fixed;[^}]*z-index: 120;/);
    expect(code(PILL)).toMatch(/fixed inset-x-0 z-40 /);
    // It keeps its height as the keys come up over its foot (N18), and the list lets them go when it is moved.
    expect(screen).toContain("root.style.height = `${window.innerHeight}px`;");
    expect(screen).toContain("onDrag={onDrag}");
    // The tab bar and the way out of focus step aside, the page holds still,
    // and the plate and the back button leave it (the back button while it
    // covers the page: once it begins to leave, Back is the page's; build 95
    // note 5, lib/search/__tests__/searchMotion.test.ts).
    expect(screen).toContain("setOverlayOpen(true);");
    expect(screen).toContain("lockBodyScroll();");
    expect(screen).toContain("useAndroidBack(covering, close);");
    expect(screen).toMatch(/onClick=\{close\}\s*aria-label=\{t\("common\.close"\)\}/);
  });
});

describe("the floating pill, with Listen", () => {
  const pill = code(PILL);

  it("turns the chapter, names it, and says the verse and the minutes left in a line over it", () => {
    expect(pill).toMatch(/<Arrow\s+target=\{prev\}/);
    expect(pill).toMatch(/<Arrow\s+target=\{next\}/);
    // One label for the pill's name and the reader's dock's (1.9).
    expect(pill).toContain('const pickLabel = t("bible.pickChapterCurrentAria", {');
    expect(pill).toContain("aria-label={pickLabel}");
    // Over the pill, not in it, so the pill keeps its width as the line opens.
    // Bound again when the chapter is shown in a downloaded Bible (1.9), whose verses are its own.
    expect(pill).toMatch(/<ChapterVerseStatus chapterKey=\{textKey \? `\$\{slug\}\/\$\{chapter\}\/\$\{textKey\}` : `\$\{slug\}\/\$\{chapter\}`\} totalVerses=\{totalVerses\} \/>\s*<div\s+className=\{cn\(\s*"flex h-14 /);
    expect(pill).toContain("flex flex-col items-center gap-1.5 px-4");
    // The pill never runs past the screen, and the name is shown whole (lib/bible/__tests__/dockNamesWhole.test.ts):
    // the chapter's number stands after it whatever room it takes.
    expect(pill).toMatch(/\{bookName\}\s*<\/span>\s*<span className="ms-1 shrink-0 tabular-nums">\{chapter\}<\/span>/);
    expect(pill).toContain("min-w-0 max-w-full");
    // Not over a downloaded Bible, nor over a licensed translation on the website, as the toolbar has it
    // (Updates 15's finding: the pill offered the English reading over the NIV's words at a phone's width).
    expect(code(SCREEN)).toMatch(/<MobileChapterPill\s+slug=\{slug\}\s+chapter=\{chapter\}\s+totalVerses=\{verses\}\s+listen=\{listens\}\s+bible=\{downloaded\?\.bible \?\? null\}/);
    expect(code(SCREEN)).toContain("const listens = !usingLicensed && !(downloaded?.text.state === \"ready\" && downloaded.text.page.elsewhere);");
  });

  it("ends in Listen, after the sound button, only where the chapter has a reading", () => {
    // The English where Heart's recording is, and never over a downloaded Bible: Heart is the only voice (his word of 2026-11-16).
    expect(pill).toContain("const reads = listen && !bible && recorded;");
    // Its word gives way where the name needs the room (lib/bible/__tests__/dockNamesWhole.test.ts).
    expect(pill).toMatch(/<AmbienceButton variant="pill" \/>\s*\{reads \? <ReadAloudPillButton book=\{slug\} chapter=\{chapter\} title=\{`\$\{bookName\} \$\{chapter\}`\} bible=\{bible\} \/> : null\}\s*<\/span>/);
    const read = code("components/bible/ReadAloud.tsx");
    const button = read.slice(read.indexOf("export function ReadAloudPillButton"), read.indexOf("export function ReadAloudFollow"));
    // No reading, no button: never a dead one.
    expect(button).toContain("const available = useListens(book, chapter, bible);");
    expect(button).toContain("if (!available) return null;");
    // The same reading as the toolbar's Listen, played and paused through the one player.
    // In a chapter opened for the day's reading, that reading's verses (lib/readings/__tests__/listen.test.ts).
    expect(button).toContain("await (day ? day.start() : listenToChapter({ book, chapter, title, t, bible }));");
    expect(button).toMatch(/if \(playing\) pause\(\);\s*else play\(\);/);
    expect(button).toContain('const word = playing ? t("readAloud.pause") : t("readAloud.listen");');
    expect(button).toContain("aria-label={word}");
    // On the accent, its word giving way on the narrowest phones, and wherever the name needs the room.
    expect(button).toMatch(/className="[^"]*\bui-quiet ui-on\b/);
    expect(button).toMatch(/<span aria-hidden className=\{cn\("max-\[390px\]:hidden group-data-\[fit=1\]:hidden", wordGivesWay && "hidden"\)\}>\s*\{word\}/);
    // The verse being read is lit by the follower the screen already mounts.
    expect(code(SCREEN)).toContain("<ReadAloudFollow book={slug} chapter={chapter} bible={downloaded?.bible ?? null} />");
    // On the computer Listen joins the toolbar, as the reader's own pill.
    const toolbar = code(SCREEN).slice(code(SCREEN).indexOf('"hidden md:block native-md-hidden"'), code(SCREEN).indexOf("<RestoreTranslation"));
    // Not over a chapter shown in a downloaded Bible, which has no reading (1.9).
    expect(toolbar).toMatch(/\{listens \? <ListenButton book=\{slug\} chapter=\{chapter\} bookName=\{book\.name\} bible=\{downloaded\?\.bible \?\? null\} \/> : null\}\s*<AmbienceButton variant="toolbar" \/>/);
    expect(read).toMatch(/<ReaderPill onClick=\{start\}/);
  });

  it("floats over the page with no fade under it: the last lines are read to the bar, and the page's end clears the pill", () => {
    // His N14 (December 29, 2026): "certain themes create a shadow at the bottom that should be removed". The fade the
    // pill stood on took the last 164px of every page's words. What is read is not covered but by the pill itself.
    for (const file of ["components/bible/MobileChapterPill.tsx", "components/bible/ReaderDock.tsx", "components/saints/MobileWorkPill.tsx", "components/reading/TextPill.tsx"]) {
      const src = code(file);
      expect(src, file).not.toMatch(/-fade\b|--pill-lift/);
      expect(src, file).toMatch(/bottom: "calc\(var\(--tab-bar-h\)/);
    }
    expect(rules()).not.toMatch(/pill-fade|dock-fade|--pill-lift/);
    // No blur behind the pill: it would be redrawn on every frame of a scroll.
    expect(pill).not.toMatch(/backdrop-blur/);
  });
});

describe("the plates, the pill and the tab bar step away as the reader reads on", () => {
  it("is watched once, by the screen, through lib/ui/scrollAway.ts", () => {
    expect(code(SCREEN)).toContain("useScrollAway();");
    expect(code("lib/ui/scrollAway.ts")).toContain('export const AWAY_ATTR = "data-reader-away";');
  });

  it("puts them away together, hidden once faded, and brings them back", () => {
    const css = rules();
    // The pill and the plates stand whole until the bars are past half way, then go by themselves (2.1, N22: held half way by a thumb they were see-through).
    expect(css).toMatch(
      /body\[data-reader-away\] \[data-mobile-topbar\]\[data-plates\] \[data-plates-row\],\s*body\[data-reader-away\] \[data-reader-pill\] \{\s*opacity: 0;\s*visibility: hidden;\s*transition:\s*opacity var\(--reader-turn\) var\(--reader-away-ease\),\s*transform var\(--reader-turn\) var\(--reader-away-ease\),\s*visibility 0s linear var\(--reader-turn\);/,
    );
    expect(css).toMatch(/body\[data-reader-away\] \[data-mobile-topbar\]\[data-plates\] \[data-plates-row\] \{\s*transform: translateY\(-8px\);/);
    // The pill sinks a little; the tab bar goes down off the screen whole, never through a fade (2.1, N22).
    expect(css).toMatch(/body\[data-reader-away\] \[data-reader-pill\] \{\s*transform: translateY\(12px\);/);
    // It goes with the finger, from the moment the bars set out.
    // Visible at once on the way back; hidden only once it is down.
    expect(css).toMatch(
      /\[data-mobile-topbar\]\[data-plates\] \[data-plates-row\],\s*\[data-reader-pill\] \{\s*transition:\s*opacity var\(--reader-turn\) var\(--reader-away-ease\),\s*transform var\(--reader-turn\) var\(--reader-away-ease\),\s*visibility 0s;/,
    );
    expect(css).toMatch(
      /body\[data-reader-screen\] \[data-tab-bar\] \{\s*transition:\s*opacity var\(--reader-back-duration\) var\(--ease-house\),\s*transform var\(--reader-back-duration\) var\(--ease-house\),\s*visibility 0s;/,
    );
    expect(css).toMatch(
      /body\[data-reader-screen\]\[data-reader-going\] \[data-tab-bar\] \{\s*visibility: hidden;\s*transform: translateY\(100%\);\s*transition:\s*opacity var\(--reader-away-duration\) var\(--reader-away-ease\),\s*transform var\(--reader-away-duration\) var\(--reader-away-ease\),\s*visibility 0s linear var\(--reader-away-duration\);/,
    );
    expect(css).toMatch(/:root \{\s*--reader-away-duration: 560ms;\s*--reader-back-duration: 320ms;\s*--reader-turn: 340ms;\s*--reader-away-ease: cubic-bezier\(0\.37, 0, 0\.63, 1\);\s*\}/);
  });

  it("takes everything else that rides the attribute at the same pace: the dock and its faces, its fall to the foot, the chapter's title and the mini player's lift", () => {
    const css = rules();
    const away = (selector: string) => {
      const at = css.indexOf(`${selector} {`);
      expect(at, selector).toBeGreaterThan(-1);
      return css.slice(at, css.indexOf("}", at));
    };
    for (const selector of [
      "body[data-reader-going] [data-reader-dock]",
      "body[data-reader-screen][data-reader-going] .now-playing-lift",
    ]) {
      expect(away(selector), selector).toContain("var(--reader-away-duration) var(--reader-away-ease)");
    }
    // What changes its shape or fades does it by itself, past half way, at one pace both ways.
    for (const selector of ["body[data-reader-away] .reader-dock-ground", "body[data-reader-away] [data-dock-title]"]) {
      expect(away(selector), selector).toContain("var(--reader-turn) var(--reader-away-ease)");
    }
    // The card's face goes over the first part of the shrinking, the pill's comes as the two meet, ending with it.
    expect(away("body[data-reader-away] .reader-dock-card")).toMatch(/opacity calc\(var\(--reader-turn\) \* 0\.43\) var\(--reader-away-ease\),\s*visibility 0s linear calc\(var\(--reader-turn\) \* 0\.43\)/);
    expect(away("body[data-reader-away] .reader-dock-pill")).toMatch(/opacity calc\(var\(--reader-turn\) \* 0\.46\) var\(--reader-away-ease\) calc\(var\(--reader-turn\) \* 0\.26\),\s*visibility 0s/);
    // And each with its escape for reduced motion, at its weight.
    for (const selector of [
      "body[data-reader-away] .reader-dock,",
      "body[data-reader-going] [data-reader-dock],",
      "body[data-reader-away] .reader-dock-card,",
      "body[data-reader-away] .reader-dock-pill,",
      "body[data-reader-away] [data-dock-title]",
      "body[data-reader-screen][data-reader-going] .now-playing-lift,",
    ]) {
      expect(css, selector).toContain(`:where([data-motion="reduce"]) ${selector}`);
    }
  });

  it("keeps a control the keyboard is on in sight, in a rule an old WebView may drop alone", () => {
    // A tapped button keeps the focus on Android; only the keyboard's holds them up.
    expect(rules()).toMatch(
      /body\[data-reader-away\] \[data-mobile-topbar\]\[data-plates\] \[data-plates-row\]:has\(:focus-visible\),\s*body\[data-reader-away\] \[data-reader-pill\]:has\(:focus-visible\),\s*body\[data-reader-screen\]\[data-reader-going\] \[data-tab-bar\]:has\(:focus-visible\) \{\s*opacity: 1;\s*visibility: visible;\s*transform: none;\s*\}/,
    );
    expect(rules()).not.toMatch(/data-reader-away[^{]*:focus-within/);
  });

  it("has its escape at the weight of each rule it quiets", () => {
    const css = rules();
    for (const selector of [
      "[data-mobile-topbar][data-plates] [data-plates-row],",
      "[data-reader-pill],",
      "body[data-reader-screen] [data-tab-bar],",
      "body[data-reader-screen] .now-playing-lift,",
      "body[data-reader-screen][data-reader-going] .now-playing-lift,",
      "body[data-reader-away] [data-mobile-topbar][data-plates] [data-plates-row],",
      "body[data-reader-away] [data-reader-pill],",
      "body[data-reader-screen][data-reader-going] [data-tab-bar] {\n transition: none;",
    ]) {
      expect(css, selector).toContain(`:where([data-motion="reduce"]) ${selector}`);
    }
  });
});

// From 2.1 (round 12, 20, his yes of 2026-12-20) the bars step aside on every long page in the apps as well, by
// their own watcher (useBarsAway) and their own attributes, which stand down on the reading screens.
describe("the tab bar steps away on the reading screens, and on the apps' long pages", () => {
  it("is marked for it, and has no way of leaving of its own", () => {
    const bar = code("components/nav/MobileTabBar.tsx");
    expect(bar).toMatch(/<nav\s+aria-label=\{t\("nav\.tabBarLabel"\)\}\s+data-tab-bar\b/);
    // It mounts the long pages' watcher, which only says on <body> whether the bars are away; the stylesheet moves it.
    expect(bar).toContain('import { useBarsAway } from "@/lib/ui/scrollAway";');
    expect(bar).toContain("useBarsAway(pathname);");
    expect(bar).not.toMatch(/useScrollAway|data-reader-away|data-bars-away/);
  });

  it("is keyed in the stylesheet on the reader's screen being open, in every rule that moves it", () => {
    const css = rules();
    // A rule that names the tab bar only to leave it out (":not([data-tab-bar])",
    // what steps aside for a toast, build 95 note 7) does not move it.
    // Nor does the rule by which the bar's controls read its word on touch
    // (build 103 note 6): it moves nothing, and the word turns to none only in
    // the leave, which is keyed (lib/ui/__tests__/awayTakesNoTouch.test.ts).
    const reads = "[data-tab-bar] .pointer-events-auto";
    expect(css).toMatch(/\[data-reader-pill\] \.pointer-events-auto,\s*\[data-tab-bar\] \.pointer-events-auto \{\s*pointer-events: var\(--bar-touch, auto\);\s*\}/);
    const selectors = [...css.matchAll(/([^{}]+)\{/g)]
      .flatMap((m) => m[1].split(",").map((s) => s.trim()))
      .filter((s) => s.replace(/:not\([^()]*\)/g, "").includes("[data-tab-bar]"))
      .filter((s) => s !== reads);
    expect(selectors.length).toBeGreaterThan(0);
    for (const s of selectors) expect(s, s).toMatch(/^(:where\(\[data-motion="reduce"\]\) )?body\[data-(?:reader|bars)-screen\]/);
  });

  it("which only the reader's screen says, while it is open", () => {
    const away = code("lib/ui/scrollAway.ts");
    expect(away).toContain('export const SCREEN_ATTR = "data-reader-screen";');
    expect(away).toMatch(/body\.setAttribute\(SCREEN_ATTR, ""\);/);
    expect(away).toMatch(/return \(\) => \{\s*stop\(\);\s*if \(bringBack === back\) bringBack = null;\s*if \(standBack === stand\) standBack = null;\s*body\.removeAttribute\(GOING_ATTR\);\s*body\.removeAttribute\(AWAY_ATTR\);\s*body\.removeAttribute\(SCREEN_ATTR\);/);
    // The hook is mounted by the reading screens and nowhere else: the
    // chapter's, and since round 3 r3-13 a theology study read part by part,
    // where "the tab bar steps away, as in the Bible"; and since round 6
    // (r3-29 A, "As the Bible reads") a Father's work and a council's
    // document, each chapter as the Bible's page; and since build 98 note 2
    // a life and an event, while their foot pill stands (TextPill's screen,
    // "make the listen system the same as the Bible listening system");
    // and since 2.1 (N27) a part of Your first Liturgy, which is read under
    // its plan of the church, so the words have the room the bars leave.
    const mounts = execFileSync("git", ["grep", "-l", "useScrollAway();", "--", "app", "components", "lib"], { cwd: root, encoding: "utf8" })
      .split("\n")
      .filter(Boolean)
      .filter((f) => !f.includes("__tests__"));
    expect(mounts.sort()).toEqual([SCREEN, "components/theology/StudyReader.tsx", "components/saints/WritingReader.tsx", "components/councils/CouncilReader.tsx", "components/reading/TextPill.tsx", "components/start/walk/WalkPage.tsx"].sort());
  });

  it("brings what stands on it to the foot while it is away, in the apps alone, as focus mode does", () => {
    expect(rules()).toMatch(
      /html\.is-native:not\(\.reader-focus\) body\[data-reader-screen\]\[data-reader-going\] \.now-playing-lift \{\s*translate: 0 calc\(var\(--tab-bar-h\) - 0\.375rem\);/,
    );
  });
});

describe("the reader's pill and what rises over it", () => {
  // The owner, 1.7.1, a screenshot from the Android app: "pill buttons
  // colliding here", a hold's Copy pill on top of a work's section pill. A
  // hold's Copy pill, a verse's tools and the search screen all stand where
  // the pill is, so the pill steps aside while one is up, as the tab bar does.
  const pills = ["components/bible/MobileChapterPill.tsx", "components/saints/MobileWorkPill.tsx"];
  const PLACE = '"calc(var(--tab-bar-h) + var(--now-playing-h) + var(--readings-flow-h, 0px) + env(safe-area-inset-bottom, 0px) + 12px)"';

  it("steps aside while anything is up over the reader, and comes back after", () => {
    for (const file of pills) {
      const pill = code(file);
      // A Father's pill waits for the words too, where a book begins with its own page (N24, useBeforeTheWords).
      expect(pill, file).toMatch(/const covered = useOverlayOpen\(\)(?: \|\| waiting)?;/);
      expect(pill, file).toContain("aria-hidden={covered || undefined}");
      expect(pill, file).toMatch(/motion-safe:transition-opacity motion-safe:duration-200",\s*covered && "opacity-0",/);
      expect(pill, file).toContain('covered ? "pointer-events-none" : "pointer-events-auto"');
      expect(pill, file).toContain(PLACE);
    }
    // The tab bar has stepped aside the same way since the sheets.
    expect(code("components/nav/MobileTabBar.tsx")).toContain("overlayOpen && \"opacity-0\"");
  });

  it("fades a work's pill in as it arrives, on its face, on the motion switch (build 80, note 14)", () => {
    // The owner, 2026-10-29: opening the Conferences, "Section 1 of 603"
    // appeared at once. It comes with the work's text, which the apps read
    // from the bundle after the page has opened, so it landed after the
    // page's own fade with none of its own.
    // Since r3-29 A the Bible's own face (1.8, round 6).
    expect(code("components/saints/MobileWorkPill.tsx")).toMatch(/"reader-pill-in flex h-14 min-w-0 max-w-full items-center gap-0.5 rounded-pill/);
    const css = rules();
    expect(css).toMatch(/@keyframes reader-pill-in \{\s*from \{ opacity: 0; \}\s*\}/);
    expect(css).toMatch(/\.reader-pill-in \{\s*animation: reader-pill-in var\(--duration-slow\) var\(--ease-house\) backwards;\s*\}/);
    expect(css).toMatch(/:where\(\[data-motion="reduce"\]\) \.reader-pill-in \{\s*animation: none;\s*\}/);
    // Never on [data-reader-pill] itself, whose opacity is the away and the
    // covered fades: an animation there would show a pill that should be gone.
    expect(css).not.toMatch(/\[data-reader-pill\][^{]*\{[^}]*\banimation\b/);
  });

  it("is what the Copy pill, a verse's tools and search raise the flag for", () => {
    // Each stands in the pill's place, or over the whole screen.
    const copy = code("components/native/PressToCopy.tsx");
    expect(copy).toContain("setOverlayOpen(true);");
    expect(copy).toContain(PLACE);
    const tools = code("components/bible/MobileVerseToolbar.tsx");
    expect(tools).toContain("setOverlayOpen(true);");
    expect(tools).toContain(PLACE);
    expect(code("components/search/CommandPalette.tsx")).toContain("setOverlayOpen(true);");
  });
});

describe("a tablet in the apps", () => {
  it("reads one centred column: no rail beside the text, the Fathers in the sheet", () => {
    const screen = code(SCREEN);
    expect(screen).toMatch(/"reader-grid native-md-block"/);
    expect(screen).toMatch(/railShown && "lg:grid /);
    expect(screen).toMatch(/<aside className="hidden lg:block native-md-hidden" data-reader-chrome>/);
    // The computer's toolbar stays the computer's.
    expect(screen).toContain('<div className="hidden md:block native-md-hidden" data-reader-chrome>');
    const verse = code("components/bible/VerseRow.tsx");
    expect(verse.match(/hidden lg:inline-flex native-md-hidden/g)?.length).toBe(2);
    expect(verse.match(/lg:hidden native-md-inline-flex/g)?.length).toBe(2);
    expect(code("components/bible/MobileCommentarySheet.tsx")).toMatch(/lg:hidden native-md-block fixed inset-0/);
    expect(code("components/bible/LazyStudyRail.tsx")).toMatch(/if \(empty \|\| isNativeClient\(\)\) return;/);
  });

  it("keeps the phone's round buttons and pill, as a phone does", () => {
    expect(code(BAR)).toMatch(/className="md:hidden native-md-flex pointer-events-none fixed/);
    expect(code(PILL)).toMatch(/"md:hidden native-md-flex fixed inset-x-0 z-40 /);
  });

  it("lets the verses fill the column: no toolbar laid out beside each verse, on a tablet or a computer", () => {
    // The owner's iPad, 1.7 on TestFlight: the column stood in the middle, but
    // the toolbar beside every verse (hidden md:flex, at opacity 0 until a
    // mouse hovers) was laid out unseen, about 170px wide, and the words
    // filled only the left of the column, 90px left of the screen's middle.
    // Section 43 of scripts/export-walk.mjs measures the words on every iPad.
    // From 2.0 a computer has no circles beside the verse either (his word, 2026-11-29: "make the
    // text appear in the center and lets redo the desktop editorial tools system to match similar to
    // mobile"): unseen, they pushed the words left on the website as they had on the iPad.
    const verse = code("components/bible/VerseRow.tsx");
    expect(verse).not.toMatch(/md:(?:pointer-fine:)?flex/);
    expect(verse).not.toMatch(/h-11 w-11 pointer-fine:h-7/);
    // A Father's work, whose paragraphs mirror the verses, has none either from 2.0 (his word, 2026-11-29:
    // "we have to update the reading design for the saints works too. and the editorial tools here also").
    const paragraph = code("components/saints/ParagraphRow.tsx");
    expect(paragraph).not.toMatch(/md:(?:pointer-fine:)?flex/);
    expect(paragraph).not.toMatch(/h-11 w-11 pointer-fine:h-7/);
    // A tablet in the apps has the long-press toolbar instead, as a phone
    // does: the popup is shown whenever a hold opens it.
    expect(code("components/bible/MobileVerseToolbar.tsx")).toMatch(/<div className="fixed inset-0 z-\[55\]" role="dialog"/);
  });

  it("is a tablet's browser's too: the hold a finger's at any width, and from 2.0 a mouse's click opens the same window", () => {
    // Measured on the export at 820, served as the website with touch: a
    // tablet's browser has no hover, so the toolbar's circles stood unseen
    // (Tailwind's group-hover holds only where a hover is) beside every
    // verse, and a hold dimmed the verse and opened nothing, the window being
    // md:hidden. Opening the circles to 44 with room between cost the words
    // 64px on the website and was reverted (456400e86). Now the toolbar
    // shows only to a fine pointer, and the two windows whenever a hold
    // opens them, which a mouse never does. Section 64 of
    // scripts/export-walk.mjs walks it at 820 with a finger and at 1280 with
    // a mouse.
    const verse = code("components/bible/VerseRow.tsx");
    const paragraph = code("components/saints/ParagraphRow.tsx");
    // A paragraph: a mouse's click opens its menu, a keyboard has its door (from 2.0, as a verse).
    expect(paragraph).toContain("onClick={onWordsClick}");
    expect(paragraph).toContain('data-paragraph-door=""');
    expect(code("components/bible/VerseFocus.tsx")).toContain('className="verse-focus fixed inset-0 z-[60]"');
    expect(code("components/bible/VerseFocus.tsx")).not.toMatch(/verse-focus[^"]*md:hidden/);
    expect(code("components/bible/MobileVerseToolbar.tsx")).not.toMatch(/"md:hidden native-md-block fixed inset-0/);
    // The verse's door stands on every screen: a computer's keyboard has no hover circles to land on now.
    expect(verse).toContain('className="verse-door"');
    // A hold, the door and, from 2.0, a mouse's click (once a double click has had its moment) open the window.
    expect(verse.match(/setShowTools\(true\)/g)?.length).toBe(3);
    expect(verse).toMatch(/clickOpenRef\.current = window\.setTimeout\(\(\) => \{\s*clickOpenRef\.current = null;\s*setShowTools\(true\);\s*\}, CLICK_OPEN_MS\);/);
    // A double click highlights, as a phone's double tap does, and the window its first click would have opened does not open.
    expect(verse).toMatch(/if \(clickOpenRef\.current !== null\) \{\s*window\.clearTimeout\(clickOpenRef\.current\);\s*clickOpenRef\.current = null;\s*\}\s*quickHighlight\(\);/);
    // A press that moves across the words still marks just those words; a click marks none.
    expect(verse).toMatch(/if \(Math\.hypot\(m\.clientX - from\.x, m\.clientY - from\.y\) > MOUSE_DRAG_PX \|\| \(there !== null && there !== idx\)\) \{\s*dragged = true;\s*startDrag\(idx\);/);
    // A Father's paragraph has no window of its own since build 93 note 13:
    // its hold selects the word under the finger at any width, and the
    // selection's card carries the tools (components/reading/SelectionTools.tsx).
    expect(paragraph).not.toContain("setShowTools");
    expect(code("components/reading/SelectionTools.tsx")).toMatch(/document\.addEventListener\("touchstart", onTouchStart/);
  });

  it("gives its sheets a width of their own", () => {
    const css = read("app/globals.css");
    expect(css).toMatch(/html\.is-native \[data-sheet-panel\] \{\s*max-width: 560px;\s*margin-inline: auto;/);
    // In the apps the card is its caller's to ask for; on the website every sheet is one (lib/ui/__tests__/openIsSeen.test.ts).
    const sheet = code("components/ui/Sheet.tsx");
    expect(sheet).toMatch(/data-sheet-panel=\{card \? undefined : ""\}/);
    expect(sheet).toContain("const card = desktop || !isNativeClient();");
    expect(code("components/bible/MobileCommentarySheet.tsx")).toMatch(/data-sheet-panel="wide"/);
  });
});

describe("focus mode", () => {
  const prefs = code("components/reader/ReaderPrefs.tsx");
  const css = read("app/globals.css");

  it("keeps its way out at the foot of the screen, never in the top right", () => {
    const exit = prefs.slice(prefs.indexOf("function FocusExit"), prefs.indexOf("function holdPlace"));
    expect(exit).toMatch(/data-reader-exit/);
    expect(exit).toMatch(/bottom:\s*\n?\s*"calc\(env\(safe-area-inset-bottom, 0px\)/);
    expect(exit).not.toMatch(/\b(top-3|right-3)\b/);
    expect(exit).not.toMatch(/backdrop-blur/);
    // It fades on its own and comes back on a tap, and only through the
    // reader's motion switch.
    expect(exit).toMatch(/motion-safe:transition-opacity/);
    expect(exit).toMatch(/pointercancel/);
    // Escape still leaves focus, from the controller, unless a sheet stands over the text: that press closes the sheet
    // (lib/bible/__tests__/focusText.test.ts).
    expect(prefs).toMatch(/if \(e\.key === "Escape" && !isPageCovered\(\)\) setFocus\(false\);/);
  });

  it("puts the round buttons, the chapter pill and the work pill away", () => {
    expect(css).toMatch(/html\.reader-focus \[data-mobile-topbar\] \{\s*display: none !important;/);
    expect(css).toMatch(/html\.is-native\.reader-focus \{\s*--tab-bar-h: 0px;/);
    for (const file of ["components/bible/MobileChapterPill.tsx", "components/saints/MobileWorkPill.tsx"]) {
      expect(code(file), file).toMatch(/aria-label=\{t\("[a-z.A-Z]+"\)\}\s*data-reader-chrome/);
    }
  });

  it("moves the progress line up to where the bar was, after the rules that place it under the bar", () => {
    const focus = css.indexOf("html.reader-focus .below-topbar");
    expect(focus).toBeGreaterThan(css.lastIndexOf("html:not(.is-native) .below-topbar"));
    expect(focus).toBeGreaterThan(css.indexOf("html.is-native .below-topbar"));
  });
});
