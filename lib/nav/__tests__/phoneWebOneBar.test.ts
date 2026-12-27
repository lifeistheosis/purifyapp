import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

// One bar on a phone's browser, the tabs too (2.1, his yes of 2026-12-14 to the minimalist batch, 2: "drop
// the second header row with Plus/search/bell"). On a phone's browser the tabs drew their own bar (the
// title with the section's "i", Plus, search and the bell) under the website's header. The header is the
// one bar now, the tab's bar keeps only its name for a screen reader, and the apps keep the tab's bar.
//
// What a reader would notice if this broke: two bars at the top of Prayers, the Bible, Discover and You
// on a phone's browser; or no way to search there; or a keyboard landing on buttons nobody can see.

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");
const code = (p: string) => read(p).replace(/\{\/\*[\s\S]*?\*\/\}/g, "").replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|\s)\/\/.*$/gm, "$1");

describe("the website's header is the one bar on a phone", () => {
  const nav = code("components/nav/AppNav.tsx");
  const phone = nav.slice(nav.indexOf('data-appnav-phone=""'), nav.indexOf("</button>", nav.indexOf('data-appnav-phone=""')));

  it("holds the section's \"i\", search, the bell for a reader signed in, then the menu, where the menu shows", () => {
    expect(nav).toContain('<div data-appnav-phone="" className={cn("col-start-3 row-start-1 flex items-center gap-1 justify-self-end", !compact && "lg:hidden")}>');
    const order = ["<SectionInfo", "<SearchTrigger", "<NotificationsButton", 't("nav.menuToggle")'].map((s) => phone.indexOf(s));
    expect(order.every((at) => at >= 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    expect(phone).toContain("{signedIn ? <NotificationsButton desktop /> : null}");
    expect(phone).toContain('<SearchTrigger iconSize={22} className="text-paper/80" tour="search" />');
  });

  it("lets its open menu scroll, no taller than the room under the bar", () => {
    // Until 2.1 the menu had no height of its own: on an iPhone with Safari's bars showing, Plus and the account
    // stood under the screen's edge, and the bar being held at the top, no swipe reached them.
    const panel = nav.slice(nav.indexOf("{open && ("), nav.indexOf("{MENU.map("));
    expect(panel).toMatch(/"absolute left-0 right-0 top-full [^"]*\boverflow-y-auto overscroll-contain\b/);
    const room = (unit: string) => `max-h-[calc(100${unit}-72px-env(safe-area-inset-top,0px)-env(safe-area-inset-bottom,0px))]`;
    expect(panel).toContain(`"${room("vh")}"`);
    expect(panel).toContain(`"supports-[height:100dvh]:${room("dvh")}"`);
    // The 72px are the row's own, and the notch is the bar's.
    expect(nav).toContain("h-[72px] grid");
    expect(nav).toContain('paddingTop: "env(safe-area-inset-top, 0px)"');
  });

  it("draws nothing of the tab's own bar on a phone's browser but its name, for a screen reader", () => {
    const css = read("app/globals.css");
    const rule = css.slice(css.indexOf("/* ── One bar on a phone's browser, the tabs too (2.1) ──"), css.indexOf("/* ── A page bar over a picture (1.7) ──"));
    expect(rule).toContain("@media (max-width: 767.98px)");
    expect(rule).toMatch(/html:not\(\.is-native\) \[data-tab-topbar\] \{\s*position: absolute;\s*width: 1px;\s*height: 1px;/);
    expect(rule).toContain("clip: rect(0, 0, 0, 0);");
    // Its buttons are not drawn at all, so a keyboard never lands on one unseen.
    expect(rule).toMatch(/html:not\(\.is-native\) \[data-tab-topbar\] :is\(button, a, \[data-tab-actions\]\) \{\s*display: none;/);
    // The apps keep it: nothing here names the native shell.
    expect(rule).not.toMatch(/html\.is-native/);
    // The h1 stays in the tab's bar.
    expect(code("components/mobile/MobileHeader.tsx")).toMatch(/<h1 ref=\{nameRef\}/);
  });
});
