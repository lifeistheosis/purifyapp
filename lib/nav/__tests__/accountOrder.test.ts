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
    expect(code("app/(app)/prayers/page.tsx")).toContain('body: <NamesYouCarry none={<T k="ui.yourOwnRule" />} />');
    const island = code("components/prayers/NamesYouCarry.tsx");
    expect(island).toContain('readIntentions("living").length + readIntentions("departed").length');
    expect(island).toContain('tn("prayers.intentionCount", names)');
  });
});

describe("the Reader's panel on a computer", () => {
  it("scrolls in itself, held to the room under its button", () => {
    const menu = code("components/bible/ReaderSettingsMenu.tsx");
    expect(menu).toMatch(/className="absolute right-0 mt-2 w-72 z-50 overflow-y-auto overscroll-contain /);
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
