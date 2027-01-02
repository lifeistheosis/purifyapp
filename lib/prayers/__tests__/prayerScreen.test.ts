// The prayer in a screen of its own (2.1, his note 83 of 2026-12-28, and his pick of the same day, C: only the words).
// The plan and the reasons: docs/plans/v2.1/prayer-screen/.
//
// What a reader would notice if this broke: a second Begin inside the prayer, a prayer whose page is still one long scroll, a
// picture or a glow behind the words, words under the bar or over a look's picture, or a prayer page a search engine finds
// empty. scripts/export-walk.mjs opens it on the export; here is what no browser is needed for.

import fs from "node:fs";

import { createElement as h } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  usePathname: () => "/prayers/morning",
  useRouter: () => ({ push() {}, replace() {}, prefetch() {}, back() {} }),
  useSearchParams: () => new URLSearchParams(),
}));
const at = vi.hoisted(() => ({ on: true }));
vi.mock("@/lib/prayers/screen", () => ({
  get PRAYER_SCREEN() {
    return at.on;
  },
}));

const device = vi.hoisted(() => ({ native: false }));
vi.mock("@/lib/platform/native", async (whole) => ({ ...(await whole<object>()), isNativeClient: () => device.native }));

import { UpgradeModalProvider } from "@/components/billing/UpgradeModal";
import { MessagesProvider } from "@/components/i18n/MessagesProvider";
import { PrayerRuleReader } from "@/components/prayers/PrayerRuleReader";
import { GROUND, bandOf, groundStyle } from "@/components/prayers/screen/ground";
import { getMessages } from "@/lib/i18n";
import { libraryRules } from "@/lib/prayers/library";
import { openHere, prayerAt, prayerCame, prayerClosed, prayerOpened } from "@/lib/prayers/screenHistory";
import { LIT_AT, placeIn } from "@/lib/ui/readingPlace";

const read = (file: string) => fs.readFileSync(file, "utf8");
const css = read("app/globals.css");
const rules = libraryRules("en");

function draw(id: string, on: boolean): string {
  at.on = on;
  const found = rules.find((r) => r.id === id)!;
  const reader = h(PrayerRuleReader, { rule: found.rule, ruleHref: `/prayers/${id}`, titleKey: `prayers.rule.${id}.title` } as never);
  return renderToString(h(MessagesProvider, { locale: "en", messages: getMessages("en") } as never, h(UpgradeModalProvider, null, reader) as never));
}
/** The words alone, as a reader or a search engine reads them. */
const wordsOf = (html: string) => html.replace(/<(style|script)[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

describe("the switch", () => {
  it("is on, and only a build that says 0 has the page of 121", async () => {
    const said = async (value: string | undefined) => {
      vi.stubEnv("NEXT_PUBLIC_PRAYER_SCREEN", value);
      vi.resetModules();
      return (await vi.importActual<{ PRAYER_SCREEN: boolean }>("@/lib/prayers/screen")).PRAYER_SCREEN;
    };
    try {
      expect(await said(undefined)).toBe(true);
      expect(await said("")).toBe(true);
      expect(await said("1")).toBe(true);
      expect(await said("0")).toBe(false);
    } finally {
      vi.unstubAllEnvs();
      vi.resetModules();
    }
  });

  it("off, nothing of the screen is drawn", () => {
    const html = draw("morning", false);
    expect(html).not.toContain("prayer-screen");
    expect(html).not.toContain("data-prayer-still");
    expect(html).toContain("data-rule-end");
  });
});

describe("a prayer's page, with its screen", () => {
  it("holds every word of every prayer in its own HTML, once, on all of them", () => {
    expect(rules.length).toBeGreaterThan(12);
    for (const { id, rule } of rules) {
      const words = wordsOf(draw(id, true));
      const old = wordsOf(draw(id, false));
      for (const p of rule.prayers) {
        const line = p.text ? p.text.split("\n")[0].trim().slice(0, 40) : "";
        if (!line || !old.includes(line)) continue;
        expect(words.split(line).length, `${id}: ${line}`).toBe(old.split(line).length);
      }
    }
  });

  it("is one still screen and one Begin: the prayer stands apart from it, closed, and has no Begin of its own", () => {
    const html = draw("morning", true);
    const [still, screen] = html.split('data-prayer-screen=""');
    expect(screen).toBeTruthy();
    expect(still.match(/>Begin</g)).toHaveLength(1);
    expect(screen).not.toMatch(/>Begin</);
    expect(still).not.toContain("data-step");
    expect(still).not.toContain("prayer-light");
    // Closed: no window yet for a screen reader or for Space, and the stylesheet keeps it unseen.
    expect(screen.slice(0, screen.indexOf(">"))).not.toMatch(/data-open|role=|aria-modal/);
    expect(css).toMatch(/\.prayer-screen \{[^}]*visibility: hidden;/);
  });

  it("says each thing once inside: a way out, its name, the chant's mark; no count, no progress, no place kept", () => {
    const screen = draw("morning", true).split('data-prayer-screen=""')[1];
    const words = wordsOf(screen.slice(screen.indexOf(">") + 1));
    expect(screen.match(/aria-label="Close"/g)).toHaveLength(1);
    expect(words.match(/Morning prayers/g)).toHaveLength(1);
    expect(words.match(/\bDone\b/g)).toHaveLength(1);
    expect(screen).not.toMatch(/role="progressbar"|Continue where|\d+ of \d+/);
    // The icon is not even asked for until the prayer stands.
    expect(screen).not.toContain("<img");
  });
});

describe("the ground: only the words", () => {
  it("is the palette's own, with nothing drawn on it: no light, no glow, no picture of ours", () => {
    const own = css.slice(css.indexOf("/* ── The prayer in a screen of its own"), css.indexOf("/* The chant at hand (components/player/ChantInBar.tsx)"));
    expect(own.length).toBeGreaterThan(2000);
    expect(own).toMatch(/\.prayer-screen-ground \{\n background: var\(--color-night\);/);
    expect(own).not.toMatch(/radial-gradient|box-shadow|filter:|url\(/);
    expect(own).not.toMatch(/text-shadow/);
    // Candlelight's light in a fast is a glow: a look's picture alone is taken along.
    expect(own).not.toMatch(/candle-season[^\n]*\{/);
  });

  it("is pure black on Dark, his pick, and on every other palette and look its own", () => {
    expect(css).toMatch(/\n\.prayer-screen \{\s*--color-night: var\(--stage\);\s*\}/);
    // Dark's stage is black, and every other look's is its own page (app/looks.css).
    const stages = [...read("app/looks.css").matchAll(/\[data-tile="(\w+)"\] \{[^}]*--stage: ([^;]+);/g)].map((m) => [m[1], m[2]]);
    expect(stages.length).toBeGreaterThan(20);
    for (const [id, stage] of stages) expect(stage, id).toBe(id === "default" ? "#000000" : "var(--page)");
    // Nothing else gives the screen a color of its own.
    const own = css.slice(css.indexOf("/* ── The prayer in a screen of its own"), css.indexOf("/* The chant at hand (components/player/ChantInBar.tsx)"));
    expect(own.match(/--color-night:/g)).toHaveLength(1);
  });

  it("sees the end come into sight on a busy phone too, where the watcher hands over two answers at once", () => {
    // "Not yet" came first and was the only one read, so the day was kept and the end never said so (28 December 2026,
    // scripts/space-walk.mjs on a loaded machine).
    for (const file of fs.readdirSync("components/prayers/screen")) {
      expect(read(`components/prayers/screen/${file}`), file).not.toMatch(/new IntersectionObserver\(\s*\(\[/);
    }
    expect(read("components/prayers/screen/ScreenEnd.tsx")).toContain("all.some((entry) => entry.isIntersecting)");
  });

  it("brings the icon back at the end whole, where it stands on the page under it, so closing moves nothing (2.1, N25)", () => {
    const own = read("components/prayers/prayer-pages.css");
    const screen = read("components/prayers/screen/PrayerScreen.tsx");
    expect(own).toMatch(/\.prayer-screen-icon \{[^}]*height: var\(--icon-h\);/);
    expect(screen).toContain('document.querySelectorAll("img[data-prayer-icon]")');
    expect(screen).toContain('[["--icon-h", there?.height], ["--icon-foot", there?.bottom]]');
    // A phone on its side has no room for it over the candle.
    expect(own).toMatch(/@media \(max-height: 500px\) \{[\s\S]*\.prayer-screen-icon \{\s+display: none;/);
  });

  it("never shades what scrolls: the words go into the ground's own edges, laid over them", () => {
    expect(css.match(/\.prayer-screen-body \{[^}]*\}/)?.[0]).not.toMatch(/mask|gradient/);
  });

  it("gives the hand one click as the first line stands in its place, as Begin always did, and none for a page that came open", () => {
    const screen = read("components/prayers/screen/PrayerScreen.tsx");
    expect(screen).toContain("arrives.current = !startsUp.current;");
    expect(screen).toMatch(/if \(!arrives\.current\) return;\s+arrives\.current = false;\s+const click = handTicks\(\);/);
  });

  it("lights the line at the middle of what is seen, on his phone, a small one and a tall one, clear of the bar and of the phone's own edge", () => {
    for (const [height, barFoot, rem, footRoom] of [[964, 97, 17, 0], [640, 71, 16, 0], [932, 106, 16, 34]]) {
      const band = bandOf(height, { barFoot, rem, footRoom });
      expect(band.top).toBeGreaterThan(barFoot + 2 * rem);
      expect(band.bottom).toBeLessThanOrEqual(height - footRoom);
      const lit = placeIn(band, LIT_AT) / height;
      expect(lit, `${height}`).toBeGreaterThan(0.4);
      expect(lit, `${height}`).toBeLessThan(0.55);
    }
  });

  it("says its measures to the stylesheet once, and the stylesheet knows every one", () => {
    const style = groundStyle() as Record<string, string>;
    for (const name of Object.keys(style)) expect(css, name).toContain(`var(${name})`);
    const strip = parseFloat(style["--words-gone"]) / 100;
    expect(GROUND.until + strip * (1 - GROUND.until)).toBeCloseTo(GROUND.gone, 2);
  });
});

describe("the ways out of it", () => {
  const screen = read("components/prayers/screen/PrayerScreen.tsx");

  it("are the arrow, a pull, Back, Escape and Done, and Back is spent once", () => {
    expect(screen).toContain("useAndroidBack(up, close);");
    expect(screen).toContain("useEscape(up, close);");
    // On the website, where the entry the reader stands on says of no open prayer (lib/prayers/screenHistory.ts).
    expect(screen).toMatch(/if \(!openHere\(\)\) close\(\);\n {4}\};\n {4}window\.addEventListener\("popstate", stepped\);/);
    expect(screen).toContain("prayerOpened(href, step);");
    expect(screen).toContain("prayerClosed();");
    expect(screen).toContain("onDone={close}");
  });

  it("give the focus back to what opened it, and keep it inside while it stands", () => {
    expect(screen).toContain("return () => from.current?.focus({ preventScroll: true });");
    expect(screen).toContain("onKeyDown={keepFocus}");
  });

  describe("in the browser's history", () => {
    type Entry = { state: Record<string, unknown> | null; url: string };
    /** A browser's history small enough to hold in the hand. */
    function browser(url: string) {
      const entries: Entry[] = [{ state: { __NA: true }, url }];
      let here = 0;
      const [pathname] = url.split("#");
      vi.stubGlobal("window", {
        location: { pathname, search: "" },
        history: {
          get state() {
            return entries[here].state;
          },
          pushState: (state: Entry["state"]) => {
            entries.splice(here + 1, entries.length, { state: { ...state, __NA: true }, url: entries[here].url });
            here++;
          },
          replaceState: (state: Entry["state"], _: string, to?: string) => {
            entries[here] = { state: { ...state, __NA: true }, url: to ?? entries[here].url };
          },
          back: () => {
            here--;
          },
        },
      });
      return { entries, at: () => here };
    }
    afterEach(() => {
      vi.unstubAllGlobals();
      device.native = false;
    });

    it("has one entry on the website, never two, and it goes with the prayer", () => {
      const b = browser("/prayers/today");
      prayerOpened("/prayers/morning");
      prayerOpened("/prayers/morning");
      expect(b.entries).toHaveLength(2);
      expect(openHere()).toEqual({ href: "/prayers/morning", own: true, step: undefined });
      prayerClosed();
      expect(b.at()).toBe(0);
      expect(openHere()).toBeNull();
    });

    it("has none in the apps, where the phone's Back is asked for elsewhere", () => {
      device.native = true;
      const b = browser("/prayers/today");
      prayerOpened("/prayers/morning");
      expect(b.entries).toHaveLength(1);
      expect(openHere()?.own).toBe(false);
      prayerClosed();
      expect(b.at()).toBe(0);
      expect(openHere()).toBeNull();
    });

    it("has none for a page that came with its prayer up, and its address forgets what asked for it", () => {
      const b = browser("/prayers/morning#creed");
      prayerCame("/prayers/morning", "creed", false);
      expect(b.entries).toHaveLength(1);
      expect(b.entries[0].url).toBe("/prayers/morning");
      expect(openHere()).toEqual({ href: "/prayers/morning", own: false, step: "creed" });
      prayerClosed();
      expect(b.at()).toBe(0);
      expect(openHere()).toBeNull();
    });

    it("remembers the line the reader is at, and where it stands, for the way back from any other page (find 23)", () => {
      const b = browser("/prayers/hours");
      const at = { step: "trisagion", line: 2, top: 379 };
      prayerAt("/prayers/hours/first-hour", at);
      expect(openHere()).toBeNull();
      prayerOpened("/prayers/hours/first-hour");
      prayerAt("/prayers/hours/first-hour", at);
      expect(openHere()).toEqual({ href: "/prayers/hours/first-hour", own: true, ...at });
      // Only the open prayer's own, and at its beginning again there is nothing to remember.
      prayerAt("/prayers/morning", { step: "creed", line: 0, top: 10 });
      expect(openHere()).toMatchObject(at);
      prayerAt("/prayers/hours/first-hour", {});
      expect(openHere()).toEqual({ href: "/prayers/hours/first-hour", own: true });
      expect(b.entries).toHaveLength(2);
    });

    it("keeps no place beyond that: a prayer closed and begun again begins", () => {
      browser("/prayers/today");
      prayerOpened("/prayers/morning");
      prayerAt("/prayers/morning", { step: "creed", line: 3, top: 379 });
      prayerClosed();
      expect(openHere()).toBeNull();
      prayerOpened("/prayers/morning");
      expect(openHere()).toEqual({ href: "/prayers/morning", own: true });
    });

    it("is said as the words come to rest, never while they move, and asks no mark that motion off does not have", () => {
      const screen = read("components/prayers/screen/PrayerScreen.tsx");
      expect(screen).toMatch(/scroll\.onScroll\(\(\) => \{\n\s+window\.clearTimeout\(rest\);\n\s+rest = window\.setTimeout\(keepPlace, REST_MS\);\n\s+\}\)/);
      expect(screen.slice(screen.indexOf("const keepPlace"), screen.indexOf("[href, band]"))).not.toContain("data-lit");
    });
  });
});
