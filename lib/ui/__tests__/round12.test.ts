// Round 12 of the suggestions, built for 2.1 at his yes of 2026-12-20 (docs/plans/v2.1/suggestions/round-12.md,
// "His answers"): each item's rule, so the screen does not drift back.
import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

const ROOT = process.cwd();
const read = (file: string) => fs.readFileSync(path.join(ROOT, file), "utf8");
const catalogs = () =>
  fs.readdirSync(path.join(ROOT, "lib/i18n/messages")).filter((f) => f.endsWith(".json")).map((f) => [f, JSON.parse(read(`lib/i18n/messages/${f}`))] as const);

describe("17. Learn to pray promises no lesson that is not made", () => {
  it("the foot's list of lessons to come is gone from the page and from every language", () => {
    expect(read("app/(app)/prayers/learning/page.tsx")).not.toMatch(/MoreComing/);
    for (const [file, words] of catalogs()) expect(words["prayers.learningMoreComing"], file).toBeUndefined();
  });
});

describe("18. You says one line about signing in", () => {
  it("Sign in, and under it one quiet line: optional, and what it adds; nothing over it", () => {
    const who = read("components/you/YouIdentity.tsx");
    expect(who).toContain('`${t("common.optional")} · ${t("streak.onEveryDevice")}`');
    expect(who).not.toMatch(/privateOnThisDeviceNo|you-hero-line/);
  });
});

describe("1. You says the streak once", () => {
  it("You's bar leaves the flame out, its streak row says it; the other tabs keep the flame", () => {
    const header = read("components/mobile/MobileHeader.tsx");
    expect(header).toContain("{streak ? <TopBarStreak /> : null}");
    expect(header).toMatch(/streak = true,/);
    for (const file of ["components/mobile/YouMobile.tsx", "app/(app)/account/(you)/loading.tsx"]) {
      const bars = read(file).match(/<MobileHeader [^>]*\/>/g) ?? [];
      expect(bars.length, file).toBeGreaterThan(0);
      for (const bar of bars) expect(bar, file).toContain("streak={false}");
    }
    for (const file of ["components/today/TodayMobileV3.tsx", "components/mobile/PrayersMobile.tsx", "app/(app)/bible/page.tsx", "components/mobile/DiscoverMobile.tsx"]) {
      expect(read(file), file).not.toContain("streak={false}");
    }
  });
});

describe("19. You: Learn by heart as a row", () => {
  it("with nothing chosen and no kept verse, Learn by heart is a row among the reader's own, not an empty card", () => {
    const you = read("components/mobile/YouMobile.tsx");
    expect(you).toContain("const learnRow = !chosen && !verseToday;");
    expect(you).toContain('if (learnRow) settings.push({ label: t("you.verse.learn"), hint: t("you.verse.learnRow"), onSelect: learn.change });');
    // The row comes before Your books, so the reader's own things stay together, and the door to Settings stays last.
    expect(you.indexOf("if (learnRow) settings.push(")).toBeLessThan(you.indexOf('href: "/reading/books"'));
    // The sheets are drawn whatever the row: choosing makes a verse the chosen one, the row goes, and the practise sheet
    // that follows the choice must still open.
    expect(you).toMatch(/\n\s*\{learn\.sheets\}\n/);
    expect(you).not.toContain("learnRow ? learn.sheets");
    // The card draws nothing with nothing to show; its old way in (a cross over one line, and a bar) is gone.
    const card = read("components/you/KeptVerse.tsx");
    expect(card).toContain("if (!item) return null;");
    expect(card).not.toMatch(/data-you-verse="empty"|quiet\?: boolean/);
  });

  it("a row with a sheet behind it is a button drawn like the rows that open pages", () => {
    const rows = read("components/you/YouRows.tsx");
    expect(rows).toContain("{ href: string; onSelect?: never } | { onSelect: () => void; href?: never }");
    expect(rows).toContain('<button type="button" onClick={it.onSelect} className={`${ROW} w-full text-start`}>');
    expect(rows).toContain("<Link href={it.href} className={ROW}>");
  });

  it("every language says what the row holds", () => {
    for (const [file, words] of catalogs()) {
      expect(typeof words["you.verse.learnRow"], file).toBe("string");
      expect(words["you.verse.learnRow"].length, file).toBeGreaterThan(0);
      expect(words["you.verse.learnRow"], file).not.toContain("\u2014");
    }
  });
});

describe("6. The prayer book as a plain list", () => {
  it("its parts by name, with no numeral before them", () => {
    const book = read("components/prayers/PrayerBookContents.tsx");
    expect(book).not.toMatch(/\.numeral\b|font-serif text-\[15px\] font-medium italic/);
    expect(read("lib/prayers/book.ts")).not.toMatch(/NUMERALS|numeral:/);
  });

  it("each prayer its name, and its minutes a quiet figure at the row's end, with no dotted leader", () => {
    const book = read("components/prayers/PrayerBookContents.tsx");
    // Its name, and nothing over it.
    expect(book).toContain('<span className="flex-1 font-serif text-[15.5px] font-semibold leading-[1.25] text-paper/92">{title}</span>');
    // A new prayer says New there until it is opened (2.1).
    expect(book.replace(/\s+/g, " ")).toContain('<NewUntilOpened href={href} className="ms-auto shrink-0 font-sans text-[13px] tabular-nums text-paper/55"> {length ? <span data-book-length="">{length}</span> : null} </NewUntilOpened>');
    expect(book).not.toMatch(/book-leader|\bLeader\b/);
    expect(read("app/globals.css")).not.toContain(".book-leader");
  });
});

describe("8. What's new: this release, then one row", () => {
  const page = read("app/(app)/whats-new/page.tsx");
  const earlier = read("app/(app)/whats-new/earlier/page.tsx");

  it("What's new holds the release's story and its own notes, then Earlier updates as one row", () => {
    // Drawn whole on the page from 2.1 (his word, 2026-12-25; lib/whatsNew/__tests__/noteForm.test.ts).
    expect(page).toContain("{newest && board ? <ReleaseBoard board={board} pictures={rowPictures(newest.version, newest.items)} tour={<TakeTheTour />} /> : null}");
    expect(page).toMatch(/<Link\s+href="\/whats-new\/earlier"\s+data-earlier-updates=""/);
    expect(page).toContain('<T k="whatsnew.earlier" />');
    // No months, no Expand all, and no small post about Purify.
    expect(page).not.toMatch(/groupByYearMonth|<details|ChangelogControls|data-changelog|data-about-purify/);
    // Its date once, at the head: the release's box wears none.
    expect(page).not.toMatch(/<ReleaseDetails entry=\{newest\}[^/]*when=/);
    // The New mark still goes on arrival.
    expect(page).toContain("<WhatsNewSeen />");
    expect(read("components/whats-new/ChangelogControls.tsx")).not.toContain("markWhatsNewSeen");
  });

  it("Earlier updates holds every release before the newest, by year and month, with its way back", () => {
    expect(earlier).toContain("const years = groupByYearMonth(entries.slice(1));");
    expect(earlier).toContain('<MobileTopBar titleKey="whatsnew.earlier" back backFallback="/whats-new" revealTitleOn="earlier-updates-title" />');
    expect(earlier).toContain('<div data-changelog="">');
    expect(earlier).toContain("<ChangelogControls />");
    expect(read("app/sitemap.ts")).toContain('"/whats-new/earlier",');
  });

  it("groups releases newest first, a year a heading and a month a row, never re-sorting", async () => {
    const { groupByYearMonth } = await import("@/lib/whatsNew/archive");
    const entry = (version: string, date: string) => ({ version, date, name: "", kind: "", items: [] }) as unknown as Parameters<typeof groupByYearMonth>[0][number];
    const years = groupByYearMonth([entry("2.0", "December 4, 2026"), entry("1.9", "November 20, 2026"), entry("1.8", "November 2, 2026"), entry("1.0", "May 1, 2025")]);
    expect(years.map((y) => `${y.label}:${y.count}`)).toEqual(["2026:3", "2025:1"]);
    expect(years[0].months.map((m) => m.label)).toEqual(["December", "November"]);
    expect(years[0].months[1].entries.map((e) => e.when)).toEqual(["November 20", "November 2"]);
  });
});

describe("4. A prayer's page: one button, one line", () => {
  const head = read("components/prayers/service/ServiceHeader.tsx");

  it("the name, then one quiet line (its length, its parts and, once prayed, Prayed today), then Begin", () => {
    // The line that described the prayer under its name went; About holds what it is.
    expect(head).not.toContain("rule.subtitle");
    const line = head.slice(head.indexOf('<p data-service-line=""'), head.indexOf("</p>", head.indexOf('<p data-service-line=""')));
    expect(line).toContain('{meta.join(" · ")}');
    expect(line).toMatch(/\{kept \? \(\s*<span data-rule-kept="">\s*\{" · "\}\s*\{t\("shop\.prayedToday"\)\}\s*<\/span>\s*\) : null\}/);
    // No mark of its own and no second line for the day's mark.
    expect(head).not.toMatch(/<Check\b|font-semibold text-paper\/80/);
    expect(head.indexOf('<p data-service-line=""')).toBeLessThan(head.indexOf('{t("today.prayNow.begin")}'));
  });

  it("Save, Share and About under Begin as plain actions, with no box", () => {
    expect(head).toContain('<div data-service-quiet="" className="mt-2 flex gap-2">');
    expect(head).not.toContain("prayer-tile");
    expect(read("app/globals.css")).not.toMatch(/\.prayer-tile\b/);
  });
});

describe("16. The Fast: past days as marks", () => {
  const page = read("components/fasting/FastingTrackerClient.tsx");

  it("the days are a strip of marks, oldest first, each its rule's own mark, filled once kept, its date under it", () => {
    expect(page).toContain('<ul className="grid grid-cols-7 gap-y-2">');
    expect(page).toContain("{[...recent].reverse().map((r) => {");
    expect(page).toContain("<FastGlyph kind={r.kind} size={14} />");
    expect(page).toContain('m ? "bg-paper/15" : "ring-1 ring-paper/15",');
    expect(page).toContain("{r.date.getDate()}");
    // The fast is not named on every day: only in the day a tap opens (and in Today's card).
    const marks = page.slice(page.indexOf('<ul className="grid grid-cols-7'), page.indexOf("</ul>", page.indexOf('<ul className="grid grid-cols-7')));
    expect(marks).not.toMatch(/<span className="min-w-0">\{label\}<\/span>/);
  });

  it("a tap opens the day: its name, its fast and its switch, one day at a time", () => {
    expect(page).toContain("onClick={() => choose(r.key)}");
    expect(page).toMatch(/<div data-fast-open=\{r\.key\} className="px-1\.5 pb-1 pt-3">/);
    expect(page.match(/<MarkSwitch\b/g)).toHaveLength(2);
    // Each mark is a finger's height and says its day, its fast and its mark to a screen reader.
    expect(page).toContain('className="tap-press flex min-h-11 w-full flex-col items-center justify-center gap-1"');
    expect(page).toContain("aria-label={[day, t(`calendar.fast.${r.ruleId}.label`), m ? t(STATUS_KEY[m]) : null].filter(Boolean).join(\", \")}");
  });
});

describe("14. A page's name is its title (the Fast, the Saints; History and the Councils are Theology's)", () => {
  it("the Fast: its name as its title, with no small line over a slogan", () => {
    const fast = read("components/fasting/FastingTrackerClient.tsx");
    const head = fast.slice(fast.indexOf("<header"), fast.indexOf("</header>"));
    expect(head).toContain('{t("today.fastEyebrow")}');
    expect(head.match(/<h1\b/g)).toHaveLength(1);
    expect(head).not.toMatch(/<p\b|fasting\.h1/);
  });

  it("the Saints: its name as its title and one lead, with no label over it and no Greek line under it", () => {
    const saints = read("app/(app)/saints/page.tsx");
    expect(saints).toContain('<T k="saints.h1" />');
    expect(saints).toContain('<T k="saints.indexLead" />');
    expect(saints).not.toMatch(/saints\.eyebrow|SaintsGreekLine|<Cross\b/);
    expect(fs.existsSync(path.join(ROOT, "components/saints/SaintsGreekLine.tsx"))).toBe(false);
  });

  it("the words that went are out of every language", () => {
    for (const [file, words] of catalogs()) for (const k of ["fasting.h1", "saints.eyebrow"]) expect(words[k], `${file} ${k}`).toBeUndefined();
  });
});

describe("15. One quiet line, not a paragraph (the Hours, Learn to pray, Theology; History and the Councils are Theology's)", () => {
  it("the Hours: its name and one quiet line, then the day; no paragraph under it, no note at its foot", () => {
    const hours = read("app/(app)/prayers/hours/page.tsx");
    expect(hours).toContain('<T k="prayers.hours.meta" />');
    expect(hours).not.toMatch(/hoursIndex\.(intro|note)/);
  });

  it("Learn to pray: the lessons under the head's one quiet line, no paragraph over them", () => {
    expect(read("app/(app)/prayers/learning/page.tsx")).not.toContain("prayers.learningIntro");
  });

  it("Theology: Go deeper is its heading and its rows, with no line between them", () => {
    const hub = read("components/theology/TheologyHub.tsx");
    expect(hub).not.toContain("study.theology.footLine");
    expect(hub).toMatch(/\{t\("study\.apologetics\.goDeeper"\)\}\s*<\/h2>\s*<div className="mt-3\.5">\{slots\.waysRows\}<\/div>/);
  });

  it("the words that went are out of every language", () => {
    for (const [file, words] of catalogs()) {
      for (const k of ["prayers.hoursIndex.intro", "prayers.hoursIndex.note", "prayers.learningIntro", "study.theology.footLine"]) expect(words[k], `${file} ${k}`).toBeUndefined();
    }
  });
});

describe("20. The bars step aside on every long page", () => {
  it("away after a run down by hand on a long page; back at the first scroll up, the top and the page's end", async () => {
    const { stepBars, AWAY_AFTER_PX, BACK_AFTER_PX, END_PX, TOP_PX } = await import("@/lib/ui/scrollAway");
    const screen = 800;
    const room = 4000;
    const start = { away: false, run: 0, y: 300 };
    // Down by hand, a run past the threshold: away.
    const away = stepBars(start, 300 + AWAY_AFTER_PX, true, room, screen);
    expect(away.away).toBe(true);
    // The first scroll up brings them back, and a thumb's roll as it lifts is not one (12 to 27 px, 2026-12-28).
    expect(stepBars(away, away.y - 27, true, room, screen).away).toBe(true);
    expect(stepBars(away, away.y - BACK_AFTER_PX, true, room, screen).away).toBe(false);
    // The top and the page's end bring them back, whoever moved the page.
    expect(stepBars(away, TOP_PX, false, room, screen).away).toBe(false);
    expect(stepBars(away, room - END_PX, false, room, screen).away).toBe(false);
    // A scroll the page made itself leaves them as they were.
    expect(stepBars(start, 300 + 2 * AWAY_AFTER_PX, false, room, screen).away).toBe(false);
    // A short page never hides them.
    expect(stepBars(start, 300 + 2 * AWAY_AFTER_PX, true, screen - 1, screen).away).toBe(false);
  });

  it("is mounted by the apps' tab bar with the page's address, stands down on the readers' screens and with motion reduced", () => {
    const hook = read("lib/ui/scrollAway.ts");
    expect(read("components/nav/MobileTabBar.tsx")).toContain("useBarsAway(pathname);");
    expect(hook).toContain("if (body.hasAttribute(SCREEN_ATTR) || prefersReducedMotion()) return back();");
    expect(hook).toContain("if (state.away && event.clientY <= TOP_TAP_PX) back();");
    expect(hook).toMatch(/\}, \[path\]\);\s*\}\s*$/);
  });

  it("moves the bars by a transform and a clip, never the layout, and keeps a bar the keyboard is in", () => {
    const css = read("app/globals.css");
    expect(css).toContain("body[data-bars-screen][data-bars-away] [data-tab-bar] {");
    expect(css).toContain("clip-path: inset(0 0 calc(100% - var(--inset-top)) 0);");
    expect(css).toContain("body[data-bars-screen][data-bars-away] [data-tab-bar]:has(:focus-visible) {");
    const block = css.slice(css.indexOf("/* The bars step aside on every long page"), css.indexOf("/* What stands behind a sheet goes with it"));
    expect(block).not.toMatch(/\b(?:top|height|margin|padding|position)\s*:/);
  });
});

describe("7. Settings: Reading on the page, the rest as rows", () => {
  const client = read("components/settings/SettingsClient.tsx");

  it("draws Reading on Settings itself, its looks as swatches, and then one row for each part", () => {
    expect(client).toContain("<ReadingModePages swatches />");
    expect(client).toMatch(/return \(\s*<>\s*\{testers\}\s*\{reading\}\s*\{motion\}\s*\{discord\}\s*<PartRows \/>/);
    expect(client).toContain('<Link href={settingsPartHref(p)} data-settings-part={p}');
    // On this device's row is the apps' alone, as its part is.
    expect(client).toContain('const parts = SETTINGS_PARTS.filter((p) => p !== "storage" || native);');
  });

  it("opens each part on its own page, its group as it stood, named once by its bar", async () => {
    const { SETTINGS_PARTS, PART_TITLE, partOfHash } = await import("@/lib/settings/parts");
    expect([...SETTINGS_PARTS]).toEqual(["account", "space", "prayers", "calendar", "language", "data", "storage", "about"]);
    const page = read("app/(app)/settings/[part]/page.tsx");
    expect(page).toContain('<MobileTopBar titleKey={PART_TITLE[part]} back backFallback="/settings" />');
    expect(page).toContain("export const dynamicParams = false;");
    expect(client).toContain("if (part) return { account, space, prayers, calendar, language, data, storage, about }[part];");
    // The section bearing the page's name does not say it again under the bar.
    expect(read("components/settings/LitPanel.tsx")).toContain("const head = title && title !== named ? title : null;");
    for (const p of SETTINGS_PARTS) expect(typeof PART_TITLE[p]).toBe("string");
    // An address that named a section of the one long page opens its part's page; Reading stays.
    expect(partOfHash("#calendar")).toBe("calendar");
    expect(partOfHash("#reading")).toBeNull();
    expect(partOfHash("#testers")).toBeNull();
    expect(client).toMatch(/const to = partOfHash\(window\.location\.hash\);\s*if \(to\) router\.replace\(settingsPartHref\(to\)\);/);
  });

  it("each look a swatch of its ground under its name, its ring when on, and no page of John 1 in it", () => {
    const pages = read("components/settings/ReadingModePages.tsx");
    expect(pages).toContain('className="set-mode-page set-mode-swatch"');
    expect(pages).toContain("{on && !swatch ? (");
    expect(read("app/globals.css")).toMatch(/\.set-mode-swatch \{\s*height: 46px;\s*\}/);
  });
});

describe("5. Prayers in four parts", () => {
  const page = read("components/mobile/PrayersMobile.tsx");

  it("Your rule at the head, then Pray now with the hour's one prayer, then Ways to pray, then the prayer book", () => {
    const at = (s: string) => {
      const i = page.indexOf(s);
      expect(i, s).toBeGreaterThan(-1);
      return i;
    };
    const order = ["<RuleToday", '<T k="today.prayNow.eyebrow" />', '<T k="prayers.waysToPray" />', '<T k="prayers.bookTitle" />'].map(at);
    expect(order).toEqual([...order].sort((a, b) => a - b));
    expect(page).toContain('<PrayNow variant="mobile" hourOnly leaveOut={["jesus-prayer"]} />');
    // The heart's card, the chants' shelf and Practices are gone from the phone: each now a tile.
    expect(page).not.toMatch(/prayers\.heart\.|<ChantsDoor|ui\.practices|data-practices/);
  });

  it("Pray now with hourOnly is the hour's one prayer: nothing to pick up again, no second", () => {
    const now = read("components/prayers/PrayNow.tsx");
    expect(now).toContain("const last = hourOnly ? undefined : recents.find((r) => !leaveOut.includes(r.id));");
    expect(now).toContain("max: hourOnly ? 1 : SLOTS - cards.length,");
  });

  it("Ways to pray has its name in every language", () => {
    for (const [file, words] of catalogs()) expect(typeof words["prayers.waysToPray"], file).toBe("string");
  });
});

describe("2. Discover's doors as tiles, and Arrange sections", () => {
  // The tiles took their own pictures on 2026-12-24 (his word: "can you make this design the standard?") and the
  // wide box with its line inside on 2026-12-27 (note 66); lib/discover/__tests__/doorGrid.test.ts holds that. This holds what round 12 brought and stays.
  const discover = read("components/mobile/DiscoverMobile.tsx");
  const library = read("components/discover/DiscoverLibrary.tsx");
  const tiles = read("components/discover/DoorTiles.tsx");

  it("draws every door as a tile, the two for a newcomer among them, under the name its own screen gives it", () => {
    expect(discover).not.toContain("NEWCOMER");
    expect(discover).not.toContain("data-newcomer-rows");
    // The Community door wears the name the top bar and its own screen give it (his drawing, 2026-12-20).
    expect(discover).toMatch(/label: <T k="nav\.community" \/>,\s*href: "\/community"/);
  });

  it("each tile is its picture, wide, and its words on the picture's dark foot", () => {
    expect(tiles).toContain('className="dark-island relative block aspect-[11/5] overflow-hidden rounded-[22px] bg-night-deep md:aspect-[16/9]"');
    // The picture as one masked layer, as a band's is: a shade laid over it showed a hair of the picture round the corners.
    expect(tiles).toContain('<span aria-hidden data-tile-picture="" className="tile-picture absolute inset-0 bg-night-soft">');
    expect(read("app/globals.css")).toMatch(/\.tile-picture \{\s*-webkit-mask-image: linear-gradient\(to top, rgb\(0 0 0 \/ 0\) 0%/);
    expect(tiles).not.toContain("bg-gradient-to-t");
    // A word longer than the tile is wide wraps inside it.
    expect(tiles).toMatch(/data-tile-name="" className="relative min-w-0 text-balance break-words hyphens-auto /);
    // Never an empty box while its picture comes: the tiny preview, blurred, under it.
    expect(tiles).toMatch(/door\.preview \? \(\s*<span aria-hidden className="absolute inset-0 scale-110 bg-cover bg-center blur-md"/);
    // In the reader's own order, laid before the first paint by the list's own script.
    expect(tiles).toMatch(/useSyncExternalStore\(subscribeOrder, \(\) => readOrder\(first\)\.join\("\\n"\), \(\) => firstKey\)/);
    expect(read("lib/discover/doorOrder.ts")).toContain("[data-door-tiles]");
  });

  it("Arrange sections turns the tiles into today's list to move them, and Done back, in the house's motion", () => {
    expect(library).toMatch(/const turn = \(to: boolean\) =>\s*movePage\(\(\) => \{\s*setArranging\(to\);\s*window\.scrollTo\(\{ top: 0, behavior: "instant" \}\);/);
    expect(library).toMatch(/if \(arranging\) \{[\s\S]*data-arrange-done=""[\s\S]*onClick=\{\(\) => turn\(false\)\}[\s\S]*<DoorOrder doors=\{doors\} \/>/);
    expect(library).toMatch(/data-arrange-open=""\s*onClick=\{\(\) => turn\(true\)\}/);
    expect(library).toContain('{t("common.done")}');
    expect(library).toContain('{t("discover.arrange")}');
    // The list, the tiles and the computer's grid hold the same doors, so the script lays one order for the three.
    expect(discover).toMatch(/doors=\{entries\.map\(\(e, i\) => \{/);
    expect(discover).toContain("orderPrepaint(entries.map((e) => e.href))");
  });

  it("in Arrange sections the bands carry their names alone (his yes, 2026-12-24)", () => {
    // The lines ran past two lines on a 360px phone in 20 languages; the list is for moving the sections.
    const doors = discover.slice(discover.indexOf("doors={entries.map("), discover.indexOf("ui.throughThePrayersOfOur"));
    expect(doors).toContain("<GalleryBand");
    expect(doors).not.toMatch(/\bline=\{/);
    // A band draws its line only when it is given one.
    expect(read("components/ui/GalleryBand.tsx")).toMatch(/\{line != null \? \(\s*<span/);
  });
});
