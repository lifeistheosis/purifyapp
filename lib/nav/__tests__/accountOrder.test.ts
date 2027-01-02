// His word, 2026-11-29, on the account's list on a computer: "change the settings order to What's New,
// Premium, Settings, Privacy, About, Support, Sign Out (Remove Your Rule button and incorporate the names
// into the prayer section ...) (Remove Prayer Campaigns button ...)", and of the Reader's panel: "make the
// reader scrollable", and of every sheet on a computer: "everytime something like this window pops up its laggy".

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { coverAt } from "@/lib/nav/barGround";
import { prayerBook } from "@/lib/prayers/book";

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");
const code = (p: string) => read(p).replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

describe("the account's list on a computer", () => {
  it("stands in his order, the Pro perk under Plus where it shows", () => {
    const hrefs = [...code("components/profile/AccountSettingsLinks.tsx").matchAll(/href: "([^"]+)"/g)].map((m) => m[1]);
    expect(hrefs).toEqual(["/whats-new", "/pricing", "/account/eikon-box", "/settings", "/privacy", "/about", "/support", "/signout"]);
  });

  it("has no Your rule, no Prayer campaigns, and no Export, which Settings carries", () => {
    const list = code("components/profile/AccountSettingsLinks.tsx");
    for (const gone of ["/prayers/personal", "/campaigns/mine", "/account/export"]) expect(list).not.toContain(`"${gone}"`);
    expect(code("components/settings/SettingsClient.tsx")).toContain("/account/export");
  });
});

describe("the names a reader carries, on Prayers", () => {
  it("are said on the prayer book's own row for them, which opens the names (2.1, N25)", () => {
    expect(prayerBook().flatMap((g) => g.rows).find((r) => r.id === "names")).toMatchObject({ href: "/prayers/personal#names", titleKey: "prayers.mine.namesHeading" });
    expect(code("components/prayers/home/PrayersHome.tsx")).toContain('row.id === "names" ? <NamesYouCarry none={t(row.lineKey!)} />');
    const island = code("components/prayers/NamesYouCarry.tsx");
    expect(island).toContain('readIntentions("living").length + readIntentions("departed").length');
    expect(island).toContain('tn("prayers.intentionCount", names)');
  });
});

describe("the Reader's panel on a computer", () => {
  it("scrolls in itself, held to the room under its button", () => {
    const menu = code("components/bible/ReaderSettingsMenu.tsx");
    expect(menu).toMatch(/className="ui-window rounded-\[22px\] absolute right-0 z-50 mt-2 w-\[360px\] overflow-y-auto overscroll-contain scrollbar-panel /);
    expect(menu).toContain("style={maxHeight ? { maxHeight } : undefined}");
    expect(menu).toContain("setMaxHeight(Math.max(240, Math.floor(window.innerHeight - top - 16)));");
  });
});

describe("a sheet's backdrop", () => {
  it("dims the page and never blurs it, for a sheet and for a centred card alike", () => {
    // A blur behind a sheet was redrawn on every frame of its way up. The scrim alone says the page is behind (the one
    // design, January 1, 2027).
    expect(code("lib/ui/useDraggableSheet.ts")).not.toMatch(/backdrop|blur/i);
    expect(code("components/ui/Sheet.tsx")).not.toMatch(/backdrop-blur|backdropFilter/);
  });
});

// His word, 2026-11-29, on the desktop reader: "the reader is clearly has ui bugs and misalignments",
// and on its panel, "also add a dedicated scroller design here".
describe("the reader on a computer", () => {
  // And on Wisdom 2, a book with no rail: "button pills clearly bugged", the second group on a line of its own.
  it("parts its toolbar's two groups to the ends of one line, as wide as its pills need over a rail-less book's text; wraps the second under the first at the left only where the screen is too narrow", () => {
    const screen = code("components/bible/ChapterScreen.tsx");
    expect(screen).toContain('className={cn("mb-4 flex items-center justify-between gap-2.5 flex-wrap", !railShown && "mx-auto w-fit min-w-[min(680px,100%)] max-w-full")}');
    // The search keeps the text's width under it.
    // On a wide screen it grows with the text (2.0, the desktop reading standard; components/reader/ReaderPrefs.tsx).
    expect(screen).toContain('<div className={cn("mb-6", !railShown && "mx-auto max-w-[680px] xl:max-w-[clamp(680px,calc(465px+17.1vw),794px)]")}>');
    const toolbar = screen.slice(screen.indexOf("data-reader-toolbar"), screen.indexOf("<BibleSearch />"));
    expect(toolbar).not.toContain("ml-auto");
    expect(toolbar).not.toContain("justify-end");
  });

  it("gives its panel a scrollbar of its own, in the palette's ink, clear of the corners", () => {
    const css = code("app/globals.css");
    const rule = (sel: string) => css.slice(css.indexOf(`${sel} {`), css.indexOf("}", css.indexOf(`${sel} {`)));
    expect(rule(".scrollbar-panel")).toContain("scrollbar-gutter: stable;");
    expect(rule(".scrollbar-panel::-webkit-scrollbar-track")).toContain("margin-block: 10px;");
    expect(rule(".scrollbar-panel::-webkit-scrollbar-thumb")).toContain("var(--color-paper)");
    expect(rule(".scrollbar-panel::-webkit-scrollbar-button")).toContain("display: none;");
    // Chrome takes the standard properties over the drawing above, arrows and all: Firefox alone has them.
    expect(rule(".scrollbar-panel")).not.toContain("scrollbar-width");
    expect(css).toContain("@supports not selector(::-webkit-scrollbar) {\n .scrollbar-panel {\n  scrollbar-width: thin;");
  });

  it("is wide enough for six looks to a row, each more than a finger wide", () => {
    expect(code("components/bible/ReaderSettingsMenu.tsx")).toContain("absolute right-0 z-50 mt-2 w-[360px]");
    const css = code("components/reader/settings/settings.css");
    const grid = css.slice(css.indexOf(".rs-shelf[data-grid] {"), css.indexOf("}", css.indexOf(".rs-shelf[data-grid] {")));
    expect(grid).toContain("grid-template-columns: repeat(6, minmax(0, 1fr));");
    expect(grid).toContain("gap: 8px;");
    expect(grid).toContain("padding-inline: 0;");
    // The scrollbar's own room is taken out of the margin it stands in, so both sides are of a width.
    expect(css).toContain("@supports selector(::-webkit-scrollbar) {\n  [data-reader-menu-panel] {\n    padding-inline-end: 10px;");
    // The panel, less its edge and its two sides: five gaps between six.
    expect((360 - 2 - 2 * 20 - 5 * 8) / 6).toBeGreaterThanOrEqual(44);
  });
});

// His word, 2026-11-29, on the reader in focus: "clashing notifications and ui and also the highlight
// removed notification doesnt fade out smoothly".
describe("a toast in the reader", () => {
  it("goes as it came: a little down and out, held until it has gone, at once under the motion switch", () => {
    const bar = code("components/ui/UndoBar.tsx");
    expect(bar).toContain("export const UNDO_LEAVE_MS = 200;");
    expect(bar).toContain('"pointer-events-none motion-safe:animate-[undo-out_200ms_cubic-bezier(0.4,0,1,1)_forwards]"');
    expect(bar).toContain("if (prefersReducedMotion()) setDrawn(null);");
    // What stepped aside stays aside while the bar is still drawn.
    expect(bar).toContain("const showing = drawn !== null;");
    const css = code("app/globals.css");
    expect(css).toContain("@keyframes undo-out {");
  });

  it("moves Exit focus aside while it stands at the foot", () => {
    const prefs = code("components/reader/ReaderPrefs.tsx");
    expect(prefs).toMatch(/data-screen-edge="bottom"\s+className="pointer-events-none fixed inset-x-0 z-\[120\] flex justify-center px-4"/);
  });
});

// His word, 2026-11-29: "opening the before you read and the about this book is buggy. and also
// instead of red can you do white highlight".
describe("a chapter on a computer", () => {
  it("opens Before you read and About this book where they stand, never pictured", () => {
    // Pictured, the two folds cross-faded and took 0.6s; from 2026-12-05 they glide where they stand
    // (lib/ui/__tests__/foldGlide.test.ts), which Gate 20's motion walk asked of the fold the 11-29 fix had made.
    const screen = code("components/bible/ChapterScreen.tsx");
    expect(screen).toContain('<details className="ui-card p-0 page-open-after group/intro mb-6" data-fold-glide="" data-before-you-read="">');
    expect(screen).toContain('<details className="group/about border-t border-paper/[0.08]" data-fold-glide="">');
  });

  it("has the top bar's ground before a word can reach the bar, so none is read through it", () => {
    // The website's one bar, on the chapter as on every page (2026-12-02). It filled at once as the page had gone 32px;
    // it fades in on the front page and the EIKON store alone (his word, 2026-12-26; barGround.test.ts). Here it covers.
    // The chapter's first words stand 36.9 under it on a computer.
    expect(coverAt(36.9)).toBe(1);
    expect(code("components/nav/AppNav.tsx")).toContain('data-bar-ground=""');
    expect(code("app/globals.css")).toMatch(/\n\[data-bar-ground\]\s*\{\s*opacity: var\(--bar-cover, 0\);\s*\}/);
  });

  it("marks the chapter the reader is on as what is chosen is marked, and says so", () => {
    const side = code("components/bible/BookChapterSidebar.tsx");
    expect(side).toContain('? "bg-accent font-semibold text-on"');
    expect(side).toContain('aria-current={ch === current ? "page" : undefined}');
    expect(side).not.toContain("bg-accent/20");
  });
});
