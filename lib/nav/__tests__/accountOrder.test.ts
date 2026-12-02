// His word, 2026-11-29, on the account's list on a computer: "change the settings order to What's New,
// Premium, Settings, Privacy, About, Support, Sign Out (Remove Your Rule button and incorporate the names
// into the prayer section ...) (Remove Prayer Campaigns button ...)", and of the Reader's panel: "make the
// reader scrollable", and of every sheet on a computer: "everytime something like this window pops up its laggy".

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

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
  it("are said on Prayers' own door to Your rule, on a phone and on a computer", () => {
    expect(code("components/mobile/PrayersMobile.tsx")).toContain('sub={<NamesYouCarry none={<T k="prayers.mine.youHint" />} />}');
    // On a computer, under the rule itself, where the tile's door stood (2.0, each thing once).
    expect(code("components/prayers/PrayersDesktop.tsx")).toMatch(/href="\/prayers\/personal"[^>]*>\s*<NamesYouCarry none=\{<T k="prayers\.mine\.youHint" \/>\} \/>/);
    const island = code("components/prayers/NamesYouCarry.tsx");
    expect(island).toContain('readIntentions("living").length + readIntentions("departed").length');
    expect(island).toContain('tn("prayers.intentionCount", names)');
  });
});

describe("the Reader's panel on a computer", () => {
  it("scrolls in itself, held to the room under its button", () => {
    const menu = code("components/bible/ReaderSettingsMenu.tsx");
    expect(menu).toMatch(/className="absolute right-0 mt-2 w-80 z-50 overflow-y-auto overscroll-contain scrollbar-panel /);
    expect(menu).toContain("style={maxHeight ? { maxHeight } : undefined}");
    expect(menu).toContain("setMaxHeight(Math.max(240, Math.floor(window.innerHeight - top - 16)));");
  });
});

describe("a sheet's backdrop", () => {
  it("blurs only behind a sheet across the screen's width: a centred card on a computer dims the page, unblurred", () => {
    const sheet = code("lib/ui/useDraggableSheet.ts");
    expect(sheet).toContain("if (fullBleed.current && !scrim.style.backdropFilter) {");
    expect(sheet).toMatch(/\} else if \(!fullBleed\.current && scrim\.style\.backdropFilter\) \{\s*scrim\.style\.backdropFilter = "";/);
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

  it("is wide enough for the palettes' names in four columns (\"Cappadocia\" over \"n\" at w-72)", () => {
    expect(code("components/bible/ReaderSettingsMenu.tsx")).toContain("absolute right-0 mt-2 w-80 z-50");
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
  it("folds Before you read and About this book open where they stand, out of the in-page move", () => {
    const screen = code("components/bible/ChapterScreen.tsx");
    expect(screen).toContain('<details className="page-open-after group/intro intro-fold mb-6 rounded-[18px] border border-paper/10 bg-paper/[0.03]" data-in-page-still="">');
    expect(screen).toContain('<details className="group/about intro-fold border-t border-paper/[0.08]" data-in-page-still="">');
    const css = code("app/globals.css");
    expect(css).toContain(".intro-fold {\n interpolate-size: allow-keywords;\n}");
    expect(css).toContain(".intro-fold[open]::details-content {\n block-size: auto;");
    expect(css).toContain(':where([data-motion="reduce"]) .intro-fold::details-content {\n transition: none;');
  });

  it("fills the top bar at once as the page leaves its top", () => {
    // The website's one bar, on the chapter as on every page (2026-12-02): the rule was written into the
    // front page's own bar, while the chapters it was for drew AppNav.
    const bar = code("components/nav/AppNav.tsx");
    expect(bar).toContain('showBg ? "duration-0" : "duration-200",');
  });

  it("marks the chapter the reader is on in white, and says so", () => {
    const side = code("components/bible/BookChapterSidebar.tsx");
    expect(side).toContain('? "bg-paper font-semibold text-night"');
    expect(side).toContain('aria-current={ch === current ? "page" : undefined}');
    expect(side).not.toContain("bg-accent/20");
  });
});
