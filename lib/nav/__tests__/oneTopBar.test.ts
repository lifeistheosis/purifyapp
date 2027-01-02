// One top bar: the phone's five tabs wear the same bar.
//
// What a reader would notice if this broke: the Premium pill on the left of
// Today and on the right of Bible, its x moving from tab to tab, a Support
// lamp back in the bar, a search on some tabs and not on others, or the star
// back before "Premium". The owner, 2026-10-16 (Homebase/boards/purify-master/
// r17/BRAINSTORM.md, notes 10 to 14): one top bar for all five tabs, "Same
// design on all"; Support "does nothing useful there"; the pill in one place;
// its star "a vibe-coded symbol". His answer: the pill on every tab, in the
// same place, with no star.
//
// This reads the source. How the bar is drawn in a built app is the "One top
// bar" section of scripts/export-walk.mjs.

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { getMessages } from "@/lib/i18n";
import { LOCALES } from "@/lib/i18n/locales";

const root = join(__dirname, "..", "..", "..");
const read = (path: string) => readFileSync(join(root, path), "utf8").replace(/\r\n/g, "\n");
/** A file's code without its notes, so a note about the old bar is not read as the bar. */
const code = (path: string) =>
  read(path)
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "");

const BAR = "components/mobile/MobileHeader.tsx";
const PILL = "components/nav/MobilePremiumButton.tsx";
const BELL = "components/nav/NotificationsButton.tsx";
const TABS: [file: string, titleKey: string][] = [
  ["components/today/TodayMobileV3.tsx", "nav.today"],
  ["app/(app)/bible/page.tsx", "nav.bible"],
  ["components/mobile/DiscoverMobile.tsx", "nav.discover"],
  ["app/(app)/prayers/page.tsx", "nav.prayers"],
  ["components/mobile/YouMobile.tsx", "nav.you"],
];

/** The tabs whose title carries its section's questions (lib/faq/sectionFaq.ts). */
const INFO: Record<string, string> = {
  "app/(app)/bible/page.tsx": "bible",
  "app/(app)/prayers/page.tsx": "prayers",
};

describe("the phone's tab bar", () => {
  it("is the one bar on all five tabs, each named by its tab's own word", () => {
    for (const [file, key] of TABS) {
      const bars = [...code(file).matchAll(/<MobileHeader\b[^>]*\/>/g)].map((m) => m[0]);
      expect(bars.length, file).toBeGreaterThan(0);
      // Prayers and the Bible carry their section's "i" beside the title (2.0, his yes of 2026-11-30 to the drawings).
      const info = INFO[file];
      // And the same two draw the Plus pill quiet (2.1, the fifty, 42): the tabs for reading and prayer.
      // You leaves the streak out of its bar, since its own streak row says it (2.1, round 12, 1, his yes of 2026-12-20).
      const own = file === "components/mobile/YouMobile.tsx" ? " streak={false}" : "";
      for (const bar of bars) expect(bar, file).toBe(`<MobileHeader titleKey="${key}"${info ? ` info="${info}" quietPlus` : ""}${own} />`);
    }
    // Today's own bar is gone, so nothing can draw it again.
    expect(existsSync(join(root, "components/today/MobileTopTabs.tsx"))).toBe(false);
  });

  it("holds the title, then the streak, the Premium pill, search and the bell, and nothing else", () => {
    // The streak rode beside the pill from 1.7.1 (the owner, 2026-10-17: "can
    // you put the streak at the top, like right next to plus?") until his
    // pick A of round 15 in 1.8, "Lighter, no streak" (Homebase/boards/
    // purify-master/r18/choose/15-top-bar.png), and lived on Today as the
    // prayer rope. In 2.0 it is back, first in the row (his word, 2026-12-05:
    // "put it visually on the top right"), the same on every tab since it is
    // the one bar, and drawn by its own part (components/streak/TopBarStreak.tsx).
    const bar = code(BAR);
    const drawn = [...bar.matchAll(/<([A-Z][A-Za-z]*)[\s/>]/g)].map((m) => m[1]);
    // The section's "i" stands with the title, on its left (2.0, his yes of 2026-11-30: Prayers and the Bible), never in the
    // right-hand row, so the pill, search and the bell are the same three on every tab and never move.
    expect(drawn).toEqual(["SectionInfo", "TopBarStreak", "MobilePremiumButton", "SearchTrigger", "NotificationsButton"]);
    expect(bar.indexOf("<SectionInfo")).toBeLessThan(bar.indexOf("data-tab-actions"));
    for (const gone of ["useStreak", "Flame"]) expect(bar.includes(gone), gone).toBe(false);
    expect(bar).toMatch(/<h1\b/);
    // No slot through which one tab can put something else on the right, so
    // what follows the pill is the same width on every tab and it never moves.
    for (const gone of ["trailing", "extra", "donate", "search?:", "children"]) {
      expect(bar.includes(gone), gone).toBe(false);
    }
  });

  it("carries no Support link, and neither does the inner pages' bar", () => {
    for (const file of [BAR, "components/nav/MobileTopBar.tsx"]) {
      const source = code(file);
      for (const gone of ["/support", "Lampada", "nav.supportPurify", "donate"]) {
        expect(source.includes(gone), `${file} has ${gone}`).toBe(false);
      }
    }
  });

  it("stays at the top in the apps, clear of the status bar, and pads nothing twice", () => {
    const css = read("app/globals.css");
    const rule = /html\.is-native \.tab-topbar\s*\{([^}]*)\}/.exec(css)?.[1] ?? "";
    expect(rule).toMatch(/position:\s*sticky;/);
    expect(rule).toMatch(/top:\s*0;/);
    expect(rule).toMatch(/padding-top:\s*calc\(var\(--inset-top\) \+ 0\.5rem\);/);
    expect(rule).toMatch(/margin-top:\s*calc\(-1 \* var\(--inset-top\)\);/);
    expect(code(BAR)).toMatch(/sticky && "tab-topbar"/);
    // The negative margin cancels the page's own inset, so every page under
    // the bar has to carry one: the (app) frame's <main>, and Today's wrapper.
    expect(read("components/layout/AppFrame.tsx")).toContain('<main data-route-content className="flex-1 safe-pt safe-pb">');
    expect(read("app/page.tsx")).toContain('<div data-route-content className="flex-1 safe-pt safe-pb">');
    // Reading wore this bar under the apps' back bar, two bars (fresh eyes
    // M3); it has its page's own now, Back and its name (lib/nav/__tests__/tabHeader.test.ts).
    expect(code("components/reading/ReadingRoom.tsx")).not.toContain("MobileHeader");
  });

  it("has no copy to keep in step on the launch cover", () => {
    // 1.6 and 1.7 opened on an outline of Today that drew this bar row for
    // row. Since 1.8 the apps open on the horizon intro instead
    // (components/native/LaunchFrame.tsx), which draws no bar, so the bar can
    // change without a second drawing of it to move as well.
    const bar = code(BAR);
    expect(bar).toContain("bg-night py-2");
    expect(bar).toContain("flex h-11 items-center gap-2 ps-5 pe-[9px]");
    const frame = code("components/native/LaunchFrame.tsx");
    expect(frame).not.toContain("h-11");
    expect(frame).toContain("launch-horizon");
  });

  it("names Today once: the greeting under the bar is not a second h1", () => {
    expect(code("components/today/FirstScreen.tsx")).toContain('const Title = app ? "h2" : "h1";');
    expect(code("components/today/TodayMobileV3.tsx")).toContain("<FirstScreen app");
  });

  it("opens the upgrade sheet from Today's pill, as on the other four tabs", () => {
    const today = code("components/today/TodayMobileV3.tsx");
    const provider = today.indexOf("<UpgradeModalProvider>");
    expect(provider).toBeGreaterThan(-1);
    expect(provider).toBeLessThan(today.indexOf("<MobileHeader"));
  });
});

/*
 * His word of 2026-12-25, on the pictures of What's new: "it changes the top bar. the top bar should always stay
 * consistent throughout the app". Counted in the apps that night: What's new wore the page bar to the pixel, but a
 * second, older bar stood on 27 kinds of page (Saints, Chants, Community, the shop), its way back 6.5px further left,
 * its last button 4.5px further right, its ground a shade thinner, and no search in it.
 */
describe("the bar of every other page", () => {
  const OWN = code("components/nav/MobileTopBar.tsx");
  const BACK = code("components/nav/NativeBackBar.tsx");

  it("is one bar: a page's own and the apps' back bar are drawn from the same parts, with nothing of their own", () => {
    expect(OWN).toContain('className={cn("md:hidden native-md-flex", TOP_BAR)}');
    expect(BACK).toContain("className={TOP_BAR}");
    expect(code("components/nav/topPlate.ts")).toContain('export const TOP_BAR = "topbar-safe sticky top-0 z-30 flex h-12 items-center gap-1 ');
    for (const bar of [OWN, BACK]) for (const part of ["TOP_BACK", "TOP_BAR", "TOP_ICON"]) expect(bar).toMatch(new RegExp(`import \\{[^}]*\\b${part}\\b[^}]*\\} from "@/components/nav/topPlate";`));
    // No height, margin or ground beside those, so no button can move from page to page.
    expect(BACK).not.toMatch(/className="[^"]*\b(?:bg-|px-|h-1|w-1|border-)/);
  });

  it("holds the way back, then search, then what the page adds, at one step apart", () => {
    const step = "shrink-0 items-center gap-0.5";
    const inOrder = (bar: string, parts: string[]) => {
      const at = parts.map((p) => bar.indexOf(p));
      expect(at.every((i) => i > 0), `${parts}: ${at}`).toBe(true);
      expect(at).toEqual([...at].sort((a, b) => a - b));
    };
    inOrder(BACK, ["className={TOP_BACK}", step, "<SearchTrigger />", "<SectionInfo section={info} />"]);
    const row = OWN.slice(OWN.indexOf(step));
    inOrder(row, ["{beforeSearch}", "<SearchTrigger />", "{trailing}"]);
  });
});

describe("the Premium pill", () => {
  it("is the word alone: no star and no check, on the phone, and no star on the computer", () => {
    const pill = code(PILL);
    for (const gone of [/\bGoldStar\b/, /\bGoldCheck\b/, /\bSparkle\b/, /\bStar\b/, /clipPath/]) {
      expect(pill, String(gone)).not.toMatch(gone);
    }
    expect(code("components/nav/PremiumNavCta.tsx")).not.toMatch(/\bGoldStar\b/);
  });

  // A size larger since 1.7.2 (the owner, 2026-10-19: "make the buttons at
  // the top a tab bit bigger"): the pill 36px tall, the icons 24px, and the
  // pill's word larger from 380px, so a 360px phone keeps room for the name.
  it("is one size whatever it says, in a 44px box", () => {
    const pill = code(PILL);
    expect(pill).toContain('const box = "group inline-flex h-11 shrink-0 items-center";');
    expect(pill).toContain("inline-flex h-9 items-center whitespace-nowrap rounded-pill px-3 font-sans text-caption font-semibold min-[380px]:px-3.5 min-[380px]:text-ui");
    // Not .hit-44: the box is the 44px target already.
    expect(pill).not.toMatch(/\bhit-44\b/);
  });

  // The owner's pick of 2026-10-27 (Homebase/boards/purify-master/variants/
  // 06-premium-pill.png, round 6, B, "Silver"): "a cool metal edge and a soft
  // sheen", no gold; and his word of 2026-10-28, "just use a glowly white"
  // (the still white glow is held in lib/premium/__tests__/silver.test.ts).
  // It was a gold hairline, the word in gold and a breathing gold halo
  // (.premium-glow, and a resting halo set inline).
  it("is silver, on the phone and on the computer: no gold, and no gold halo", () => {
    const GOLD = [/premium-glow/, /premium-gold-text/, /rgba\(201,\s*162,\s*90/, /#c9a25a/i, /\b(?:ring|text|bg|border)-premium\b/, /boxShadow/];
    const phone = code(PILL);
    const computer = code("components/nav/PremiumNavCta.tsx");
    expect(phone).toContain(': "premium-pill",');
    expect(computer).toContain('cn("premium-pill", active && "ring-1 ring-quiet")');
    for (const [name, source] of [["phone", phone], ["computer", computer]] as const) {
      for (const gold of GOLD) expect(source, `${name}: ${gold}`).not.toMatch(gold);
    }

    // The look itself, in globals.css: the page's ink for the word and the
    // edge, a white sheen, nothing that moves, and nothing of the gold.
    const css = read("app/globals.css").replace(/\/\*[\s\S]*?\*\//g, "");
    const rules = [...css.matchAll(/([^{}]*\.premium-pill[^{}]*)\{([^}]*)\}/g)].map((m) => `${m[1].trim()} { ${m[2]} }`);
    expect(rules.length).toBeGreaterThanOrEqual(4);
    const base = /(^|\})\s*\.premium-pill\s*\{([^}]*)\}/.exec(css)?.[2] ?? "";
    expect(base).toMatch(/color:\s*var\(--color-paper\);/);
    expect(base).toMatch(/border-color:\s*color-mix\(in srgb, var\(--color-paper\) 62%, transparent\);/);
    expect(base).toMatch(/linear-gradient\(180deg, rgba\(255, 255, 255, 0\.16\), rgba\(255, 255, 255, 0\.04\)\)/);
    for (const rule of rules) {
      expect(rule).not.toMatch(/#c9a25a|#efd9a3|#7c5d28|#9a7433|#16130e|201,\s*162,\s*90|premium-ink|animation/i);
    }
    expect(css).not.toMatch(/\.premium-glow|@keyframes premium-glow|\.premium-gold-text|\.premium-cta/);
    // Parchment has its own pearl, so the pill is not white on paper.
    expect(css).toMatch(/html\[data-reading-mode="parchment"\] \.premium-pill \{/);
  });

  it("calls a plan the reader holds by its name alone, and says the rest to a screen reader", () => {
    for (const { code: locale } of LOCALES) {
      const m = getMessages(locale);
      expect(m["nav.plusPill"], locale).toBe("Plus");
      expect(m["nav.proPill"], locale).toBe("Pro");
      // The accessible name holds the word that is shown.
      expect(m["nav.plusActivated"], locale).toContain("Plus");
      expect(m["nav.proActivated"], locale).toContain("Pro");
    }
  });
});

describe("search and the bell", () => {
  it("are 44px buttons, drawn at one size", () => {
    expect(code("components/search/SearchTrigger.tsx")).toContain('"h-11 w-11 ');
    expect(code(BAR)).toContain("<SearchTrigger iconSize={24}");
    const bell = code(BELL);
    expect(bell).toContain("inline-flex h-11 w-11 ");
    expect(bell).toContain("<Bell size={24} filled={lit} />");
  });

  // Build 88 note 5 (2026-11-08): the back button and the web's menu button
  // beside them were h-10 w-10, 42.5px on the 17px root, and so was every
  // sheet's close. All of them are 44px now.
  it("as are the back button, the menu button and a sheet's close", () => {
    // From build 89 note 15 the way back is drawn from the plate everything
    // opposite it shares (lib/ui/__tests__/topPlates.test.ts).
    expect(code("components/nav/MobileTopBar.tsx")).toContain("className={TOP_BACK}");
    expect(code("components/nav/topPlate.ts")).toContain("export const TOP_BACK = `${TOP_PLATE} ");
    expect(code("components/nav/topPlate.ts")).toContain('"h-11 w-11 ');
    expect(code("components/nav/SiteMenuButton.tsx")).toContain('className="h-11 w-11 ');
    expect(code("components/ui/Sheet.tsx")).toContain('className="ui-icon shrink-0"');
    for (const f of ["components/nav/MobileTopBar.tsx", "components/nav/SiteMenuButton.tsx", "components/ui/Sheet.tsx"]) expect(code(f), f).not.toMatch(/\bh-10 w-10\b/);
  });

  // The owner's build 80 note 5 (Homebase/boards/purify-master/r18/
  // BUILD-80-NOTES.md, 2026-10-29): "the notifications button and search
  // touch a little; the Premium pill does not touch search". The pill's
  // wrapper had a 2px margin of its own and search and the bell had nothing
  // between them, which showed on Prayers, where the two stand on round
  // plates. One gap now, the row's own 8px, between all three boxes; the
  // walk measures it (scripts/export-walk.mjs, "One top bar").
  it("stand one even step apart, the pill, search and the bell, each in its own 44px box", () => {
    const bar = code(BAR);
    expect(bar).toContain('<div data-tab-actions="" className="flex shrink-0 items-center gap-2">');
    // Still wrapped, so the plates over Prayers' picture (globals.css,
    // `[data-tab-actions] > button`) leave the pill its own silver.
    // The pill for a reader who does not hold Plus alone (2.1, docs/plans/v2.1/topbar-revamp/).
    expect(bar).toMatch(/\{holds \? null : \(\s*<span data-plus-pill="" className="inline-flex">\s*<MobilePremiumButton quiet=\{quietPlus\} \/>\s*<\/span>\s*\)\}\s*<SearchTrigger iconSize=\{24\} className="text-paper\/80"(?: tour="search")? \/>\s*<NotificationsButton \/>\s*<\/div>/);
    // No margin on any of the three, so the one gap is all the room between them.
    const margin = /(?:^|[\s"'`:])-?m[sexylrtb]?-(?:\d|\[|px\b|auto\b)/;
    const cluster = bar.slice(bar.indexOf("data-tab-actions"), bar.indexOf("</header>"));
    expect(cluster).not.toMatch(margin);
    for (const file of [PILL, "components/search/SearchTrigger.tsx", BELL]) {
      expect(code(file), file).not.toMatch(margin);
    }
  });

  it("says something is new by the bell drawn filled at full strength, and a red circle with how many", () => {
    const bell = code(BELL);
    // A download's end the reader has not seen is one more reason to light it, the same one way (1.9, build 95 note 23).
    // And from 2.0 (his word, 2026-11-28: one bell for everything), an order's new word. Purify's announcement is
    // the release's update, lit as a release not yet seen; the weekly board message left the bell (2026-12-05).
    // And from 2.1 the clergy seal just given, until its welcome is closed (his word, 2026-12-23).
    // The version's notes light it once for a reader, and not once for each device (2.1, lib/library/seenSync.ts).
    expect(bell).toContain("const news = useAccountHeard() && whatsNewUnseen(seen, toldVersion());");
    expect(bell).toContain("const lit = inbox.unread > 0 || news || hasUnseenEnd(downloads) || ordersNew.size > 0 || sealNew;");
    // No count until 2.0; his word, 2026-12-06: "make it fully white when there's a notification but add a red
    // circle with a # on how many new notifications it has". Each new thing is counted once; past nine, "9+".
    expect(bell).toContain('<Bell size={24} filled={lit} />');
    // In the full ink, lit or not: the filled bell and its count say the new, never a paler mark for the old.
    expect(bell).toContain('focus-visible:outline-offset-2 text-ink"');
    expect(bell).toContain("const count = inbox.unread + (news ? 1 : 0) + downloads.filter((d) => isEnded(d) && !d.seen).length + ordersNew.size + (sealNew ? 1 : 0);");
    // For a reader signed in alone (2.1, his yes of 2026-12-14 to the minimalist batch, 2: no red "1" for a
    // visitor signed out); signed out, the bell is still drawn filled.
    expect(bell).toContain("const counted = mounted && readLocalSessionUser() !== null;");
    expect(bell).toMatch(/\{lit && counted && count > 0 \? \(\s*<span\s+aria-hidden\s+data-bell-count=""/);
    expect(bell).toMatch(/data-bell-count=""\s+className="[^"]*\bbg-crimson\b[^"]*\btext-white\b[^"]*"/);
    expect(bell).toContain('{count > 9 ? "9+" : count}');
    // No second poller: the tab bar's badge keeps the one store fresh.
    expect(bell.includes("setInterval")).toBe(false);
    const sheet = code("components/nav/NotificationsSheet.tsx");
    expect(sheet).not.toMatch(/crimson/);
    // A pop-up is the shared, movable sheet.
    expect(sheet).toMatch(/<Sheet\b/);
  });
});
