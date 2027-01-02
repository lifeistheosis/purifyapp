// One field and one search in every place (1.8, the owner's note 46 of build
// 80 and his pick of r3-12, "C, with the mix of B").
//
// His photo of Theology's "Search the library": a sharp box drawn inside the
// round field, and the line cut mid-word. The box was the keyboard ring
// (globals.css, *:focus-visible): a text field matches it on a tap, and each
// field's own focus:outline-none is a utility, which loses to an unlayered
// rule. Fourteen fields each drew themselves; now there is one.
//
// What a reader would notice if this broke: the box inside a field again, a
// phone zooming into a field set under 16px, a field with no way to clear
// it, a place's own search giving other answers than the app's, or the
// search not opening on the place it was opened from. Read as text: these
// are client components, and the built screens are measured in the walk.

import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

const ROOT = process.cwd();
const read = (file: string) => fs.readFileSync(path.join(ROOT, file), "utf8").replace(/\r\n/g, "\n");
const code = (file: string) =>
  read(file)
    .replace(/\{\s*\/\*(?:(?!\*\/)[\s\S])*\*\/\s*\}/g, "")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "");
const css = read("app/globals.css").replace(/\/\*[\s\S]*?\*\//g, "");
/** The screen's own sheet (components/search/search.css). */
const sheet = read("components/search/search.css").replace(/\/\*[\s\S]*?\*\//g, "");
const rule = (selector: string) => {
  const at = css.indexOf(`${selector} {`);
  return at < 0 ? "" : css.slice(at, css.indexOf("}", at));
};

const FIELD = "components/search/SearchField.tsx";
const SCREEN = "components/search/CommandPalette.tsx";

/** The places that search the whole library: each opens the one search, turned to itself. */
const DOORS: Record<string, string> = {
  "components/bible/BibleSearch.tsx": 'place="bible"',
  "components/saints/SaintSearch.tsx": 'place="saints"',
  "app/(app)/history/page.tsx": 'place="history"',
  "components/prayers/PrayerSearch.tsx": 'place="prayers"',
  "components/dictionary/Dictionary.tsx": 'place="dictionary"',
  "components/theology/TheologySearch.tsx": 'openSearch("theology"',
};
/** The places that filter their own list: they keep filtering in place, in the same field. */
const IN_PLACE = [
  "components/reading/ReadingRoom.tsx",
  "components/shop/ShopBrowseControls.tsx",
  "components/journal/JournalFeed.tsx",
  "components/saved/SavedList.tsx",
  "components/prayers/Diptychs.tsx",
  "components/prayers/mine/LibrarySheet.tsx",
];

describe("the one field", () => {
  const field = code(FIELD);

  it("is a search form with the keyboard's Search key, 16px type and a clear button", () => {
    expect(field).toContain('role="search"');
    expect(field).toContain('type="search"');
    expect(field).toContain('enterKeyHint="search"');
    // An iPhone zooms the page into a field set under 16px.
    expect(field).toContain("text-body");
    expect(field).not.toMatch(/\btext-ui\b/);
    expect(field).toMatch(/aria-label=\{t\("study\.clear"\)\}/);
    // As tall as every field, in px: the page's base is 17px.
    expect(field).toContain("h-[52px]");
  });

  it("draws no box inside itself: the field as a whole shows it is active, the house's quiet way", () => {
    // The keyboard ring is still the app's everywhere else.
    expect(rule("*:focus-visible")).toMatch(/outline: 2px solid/);
    expect(css).toMatch(/\.search-field input:focus,\s*\.search-field input:focus-visible,\s*\.search-door:focus-visible \{\s*outline: none;/);
    // Active (1.9): a fine edge in the palette's ink, the share every tapped field wears. It lit
    // with a 58 percent white edge, a 3px ring and a 24px glow until his word of 2026-11-10
    // ("it appears a white box ... like outline. I don't like that"), which names search.
    const active = rule(".search-field:focus-within,\n.search-door:focus-visible");
    expect(active).toContain("border-color: var(--quiet);");
    expect(active).not.toContain("box-shadow");
    expect(active).not.toMatch(/outline|58%/);
    // Nothing round the pill on any palette: no glow, no ring, and no rule of Light's own that draws one.
    const block = css.slice(css.indexOf("/* ── Search: the one field"), css.indexOf(".search-field .search-glass {"));
    expect(block).not.toMatch(/0 0 24px|0 0 0 3px/);
    expect(css).not.toContain('html[data-reading-mode="parchment"] .search-field:focus-within');
    // The token turns with the palette, so Light's edge is its own ink.
    expect(active).not.toMatch(/#[0-9a-f]{3,6}/i);
    // Its browser cross is hidden: it draws its own.
    expect(css).toMatch(/\.search-field input::-webkit-search-cancel-button/);
  });

  it("keeps the keyboard's ring for a keyboard, round the pill as a whole", () => {
    const ring = rule('html[data-input="keyboard"] .search-field:focus-within,\nhtml[data-input="keyboard"] .search-door:focus-visible');
    expect(ring).toContain("outline: 2px solid color-mix(in srgb, var(--color-paper) 70%, transparent);");
    expect(ring).toContain("outline-offset: 2px;");
    // After the rule that puts the door's own ring away, so a keyboard's wins it.
    expect(css.indexOf('html[data-input="keyboard"] .search-door:focus-visible')).toBeGreaterThan(-1);
    // And a finger never gets it: the page starts in pointer mode, and typing does not leave it (fieldFocus.test.ts).
    expect(css).not.toMatch(/html\[data-input="pointer"\] \.search-field:focus-within[^{]*\{[^}]*outline: 2px/);
  });

  it("moves only with Purify's motion on", () => {
    expect(css).toMatch(/:where\(\[data-motion="reduce"\]\) \.search-field,\s*:where\(\[data-motion="reduce"\]\) \.search-field \.search-glass \{\s*transition: none;/);
    // A result is the one row, whose ground alone changes as it is pressed.
    expect(css).not.toMatch(/\.search-row \{[^}]*transition/);
  });

  it("is the only search input in the thirteen places", () => {
    const places = [...Object.keys(DOORS), ...IN_PLACE, SCREEN];
    expect(places).toHaveLength(13);
    for (const file of places) {
      const src = code(file);
      expect(src, file).not.toMatch(/<input[^>]*type="search"/);
      expect(src, file).not.toMatch(/<input[^>]*enterKeyHint/);
      expect(/<SearchField\b|<SearchDoor\b|openSearch\("/.test(src), file).toBe(true);
    }
  });
});

describe("each field's line", () => {
  // Measured 2026-10-30 in Chromium, DM Sans at 16px with the app's Noto
  // fallbacks, against the room each field leaves at a 360px phone (its
  // page's padding, the field's magnifier and ends, and what stands beside
  // it), in all 21 languages. The longest of each, and its room:
  //   "Search Purify"        hu 229 of 241px (the screen), 256 (Discover)
  //   "Search the Bible"     fr 182 of 256    "Search the saints"  fr 205 of 256
  //   "Find a word"          pt 167 of 256    "Search your journal" el 235 of 264
  //   "Search the prayer book", in the rule's sheet: fr 255 of 273
  //   "Search" beside Filter, Filters or Cancel: el 82 of 136, fil 77 of 130
  // The lines they replaced were cut: "Search a verse (John 3:16, Ps 23)" in
  // eight languages, "Search Church history" beside Filter in every one,
  // English too, the shop's and the reading room's in nearly all. A longer
  // line put back here has to be measured again first.
  const LINES: Record<string, string[]> = {
    // Each place's own, as its field at rest says it (lib/search/places.ts, askOf).
    "components/search/CommandPalette.tsx": ["placeholder={t(askOf(asked.turn))}"],
    "components/bible/BibleSearch.tsx": ['placeholderKey="bible.searchAria"'],
    "components/saints/SaintSearch.tsx": ['placeholderKey="settings.discordFavoriteSearch"'],
    // On the website's wide page alone, where the field has 320px for it.
    "app/(app)/history/page.tsx": ['placeholderKey="study.history.searchChurchHistory"'],
    "components/prayers/PrayerSearch.tsx": ['placeholderKey="search.open"'],
    "components/dictionary/Dictionary.tsx": ['placeholderKey="dictionary.filter"'],
    "components/reading/ReadingRoom.tsx": ['placeholder={t("search.open")}'],
    "components/shop/ShopBrowseControls.tsx": ['placeholder={searchPlaceholder ?? t("search.open")}'],
    "components/journal/JournalFeed.tsx": ['placeholder={t("journal.search")}'],
    "components/saved/SavedList.tsx": ['placeholder={t("search.open")}'],
    "components/prayers/Diptychs.tsx": ['placeholder={t("common.search")}'],
    "components/prayers/mine/LibrarySheet.tsx": ['placeholder={t("prayers.searchPlaceholder")}'],
  };

  it("is the one measured to fit a 360px phone in every language", () => {
    for (const [file, lines] of Object.entries(LINES)) {
      for (const line of lines) expect(code(file), file).toContain(line);
    }
    // No English typed into a field's line.
    expect(code("components/shop/StoreClient.tsx")).not.toContain("searchPlaceholder={`Search");
  });
});

describe("one search, opened from each place on that place", () => {
  it("opens from the places that search the whole library, turned to each", () => {
    for (const [file, opens] of Object.entries(DOORS)) expect(code(file), file).toContain(opens);
  });

  it("keeps the places that filter their own list filtering in place, in the same field", () => {
    for (const file of IN_PLACE) {
      const src = code(file);
      expect(src, file).toContain("<SearchField");
      expect(src, file).not.toContain("<SearchDoor");
    }
  });

  it("is one screen, opened by one event, reading both lists with relative addresses so it works with no signal", () => {
    const screen = code(SCREEN);
    expect(screen).toContain("window.addEventListener(SEARCH_OPEN_EVENT, onOpen)");
    const library = code("lib/search/library.ts");
    expect(library).toContain('list<SearchItem>("/search-corpus.json")');
    expect(library).toContain('list<TheologyEntry>("/theology-search.json")');
    for (const file of [SCREEN, "lib/search/library.ts"]) expect(code(file), file).not.toMatch(/apiFetch|https?:\/\//);
    // How to leave: the arrow, Back, Escape, a computer's shade.
    expect(screen).toContain('aria-label={t("common.close")}');
    expect(screen).toContain("useAndroidBack(covering, close);");
    expect(screen).toMatch(/e\.key === "Escape"/);
    expect(screen).toMatch(/onClick=\{close\} className="search-shade"/);
    // The page holds still under it and the floating pills step aside.
    expect(screen).toContain("setOverlayOpen(true);");
    expect(screen).toContain("lockBodyScroll();");
    // With no signal one quiet line says so, and the shop goes grey.
    for (const part of ["SearchRest", "SearchFound"]) expect(code(`components/search/${part}.tsx`), part).toContain("<OfflineLine />");
    expect(code("components/search/SearchRest.tsx")).toContain('data-door="shop" data-away={online ? undefined : ""}');
  });

  it("keeps the words searched on the phone, and the old list of results is gone", () => {
    const screen = code(SCREEN);
    expect(screen).toContain("rememberWords(");
    expect(screen).not.toMatch(/rememberRecent|SearchToday/);
    expect(fs.existsSync(path.join(ROOT, "components/search/SearchToday.tsx"))).toBe(false);
  });
});

// N18, his word of Android 122: "the universal search system is buggy and unoptimized. it needs a clean smooth
// redesign". The field stood at the foot and rode the keys, and what stood over it was laid out again at each step of
// their slide: the field at six heights in one opening, the first answer at five while one word was typed. What a
// reader would notice if this broke: any of that again.
describe("the field and the first answer stand where they stand (N18)", () => {
  const screen = code(SCREEN);
  const found = code("components/search/SearchFound.tsx");
  const own = (selector: string) => {
    const at = sheet.indexOf(`\n${selector} {`);
    return at < 0 ? "" : sheet.slice(at, sheet.indexOf("}", at));
  };

  it("has the field at the top, in the bar of a page, and never looks at the keys", () => {
    expect(own(".search-bar")).toContain("inset: 0 0 auto;");
    expect(sheet).toContain("--bar: calc(var(--inset-top, env(safe-area-inset-top, 0px)) + 3.75rem + 1px);");
    for (const file of fs.readdirSync(path.join(ROOT, "components/search"))) {
      expect(code(`components/search/${file}`), file).not.toMatch(/useVisibleFrame|visualViewport|keyboardUp|useKeyboard|\bdvh\b|\bsvh\b/);
    }
  });

  it("keeps the height it had before the keys, in px, so that their slide lays out nothing in it", () => {
    expect(screen).toContain("root.style.height = `${window.innerHeight}px`;");
    // Taller, or turned on its side, it follows; shorter, only when it is not the keys.
    expect(screen).toMatch(/window\.innerWidth !== wide \|\| window\.innerHeight > screen\.offsetHeight/);
    expect(own(".search-screen")).toContain("contain: strict;");
  });

  it("gives the first answer one height, for a name of one line or two and a line of one or two", () => {
    expect(own(".ui-row.search-first")).toContain("min-height: 7rem;");
    expect(own(".search-name")).toContain("-webkit-line-clamp: 2;");
    expect(own(".search-first small")).toContain("-webkit-line-clamp: 2;");
    expect(found).toContain("typed && i === 0 ? FirstAnswer : Answer");
  });

  it("keeps the wall under the answers, drawn, so that clearing the field waits for nothing", () => {
    expect(screen.indexOf("<SearchRest ")).toBeGreaterThan(0);
    expect(screen.indexOf("<SearchRest ")).toBeLessThan(screen.indexOf("<SearchFound"));
    expect(sheet).toMatch(/\[data-found\] \.search-rest \{\s*visibility: hidden;/);
  });

  it("keeps every part's chip in its place, whatever is typed", () => {
    // They were sorted by how many they held, and moved under the finger at each letter.
    expect(found).toContain('DOORS.filter((d) => d.id !== "all" && d.id !== "shop").map');
    expect(found).toContain("disabled={!answers?.doors.has(d.id)}");
    expect(found).not.toMatch(/\.sort\(/);
  });

  it("draws the letter at once, and its answers as a change the next letter overtakes", () => {
    expect(screen).toMatch(/setQuery\(words\);\s*ask\(/);
    expect(screen).toMatch(/const ask = useCallback\(\(next[^)]*\)[^{]*\{\s*startTransition\(/);
  });

  it("keeps the keys up while a part is chosen, and lets them go when the list is moved", () => {
    expect(found).toContain("onMouseDown={hold}");
    expect(code("components/search/SearchRest.tsx")).toContain("onMouseDown={(e) => e.preventDefault()}");
    for (const part of ["SearchRest", "SearchFound"]) expect(code(`components/search/${part}.tsx`), part).toContain("onTouchMove={onDrag}");
  });
});

// The fifty, 10 (his yes of 2026-12-14): Discover, History and the reading room each showed the bar's
// magnifier and a search field of their own on a phone. One search on a screen: where the page's
// field opened the same search, the field went, as on Prayers; where it searches the page's own list,
// the bar draws no magnifier.
describe("one search on a phone's screen", () => {
  it("leaves Discover the tab bar's magnifier alone", () => {
    const discover = code("components/mobile/DiscoverMobile.tsx");
    expect(discover).toContain('<MobileHeader titleKey="nav.discover" />');
    expect(discover).not.toMatch(/<SearchDoor\b|<SearchField\b/);
  });

  it("leaves History the bar's magnifier alone, on a phone and in the apps at any width", () => {
    // The field stands on the website's wide page, whose bar has no magnifier (2.2; until then a row of its own held
    // Filter on a phone).
    const page = code("app/(app)/history/page.tsx");
    expect(page).toContain('className="history-find"');
    expect(page).not.toMatch(/<MobileTopBar[^>]*\bownSearch\b/);
    const styles = read("components/history/ages.css").replace(/\/\*[\s\S]*?\*\//g, "");
    expect(styles).toMatch(/\n\.history-find \{\s*display: none;\s*\}/);
    expect(styles.match(/\.history-find \{/g)).toHaveLength(2);
    expect(styles).toMatch(/@media \(min-width: 768px\) \{[\s\S]*?html:not\(\.is-native\) \.history-find \{\s*display: flex;/);
  });

  it("draws no magnifier in the reading room's bar, whose field searches the room", () => {
    expect(code("app/(app)/reading/page.tsx")).toMatch(/<MobileTopBar[^>]*\bownSearch\b/);
    expect(code("components/nav/MobileTopBar.tsx")).toContain("{ownSearch ? null : searchPlace ? (");
  });

  it("gives the dictionary's bar its name and its search once the page's own have gone up", () => {
    // A word opened from the search stands thousands of pixels under the page's field (the builds' checker on 130).
    expect(code("app/(app)/dictionary/page.tsx")).toContain(
      '<MobileTopBar titleKey="dictionary.title" back backFallback="/discover" revealTitleOn="dictionary-title" searchPlace="dictionary" searchLate />',
    );
    expect(code("components/dictionary/Dictionary.tsx")).toContain('<h1 id="dictionary-title"');
    expect(code("components/nav/MobileTopBar.tsx")).toContain('data-search-late={searchLate ? "" : undefined}');
    expect(read("app/globals.css")).toMatch(/\[data-mobile-topbar\]:not\(\[data-revealed\]\) \[data-search-late\] \{\s*visibility: hidden;/);
  });
});
