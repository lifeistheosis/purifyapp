// The prayer in a screen of its own (2.1, his note 83 of 2026-12-28, and his pick of the same day, C: only the words).
// The plan and the reasons: docs/plans/v2.1/prayer-screen/.
//
// What a reader would notice if this broke: a second Begin inside the prayer, a prayer whose page is still one long scroll, a
// picture or a glow behind the words, words under the bar or over a look's picture, or a prayer page a search engine finds
// empty. scripts/export-walk.mjs opens it on the export; here is what no browser is needed for.

import fs from "node:fs";

import { createElement as h } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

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

import { UpgradeModalProvider } from "@/components/billing/UpgradeModal";
import { MessagesProvider } from "@/components/i18n/MessagesProvider";
import { PrayerRuleReader } from "@/components/prayers/PrayerRuleReader";
import { GROUND, bandOf, groundStyle } from "@/components/prayers/screen/ground";
import { getMessages } from "@/lib/i18n";
import { libraryRules } from "@/lib/prayers/library";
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
  it("is off unless a build asks for it: 2.1 goes with the page of 121 until the whole of it is proven", async () => {
    const { PRAYER_SCREEN } = await vi.importActual<{ PRAYER_SCREEN: boolean }>("@/lib/prayers/screen");
    expect(PRAYER_SCREEN).toBe(false);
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
    const words = wordsOf(screen);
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
    // The lit line's own glow stays on the page of 121 and does not come along.
    expect(own).toMatch(/\.prayer-screen \[data-prayer-reader\]\[data-following\] \[data-line\]\[data-lit\] \{\n text-shadow: none;/);
    expect(own.match(/text-shadow/g)).toHaveLength(1);
    // Candlelight's light in a fast is a glow: a look's picture alone is taken along.
    expect(own).not.toMatch(/candle-season[^\n]*\{/);
  });

  it("never shades what scrolls: the words go into the ground's own edges, laid over them", () => {
    expect(css.match(/\.prayer-screen-body \{[^}]*\}/)?.[0]).not.toMatch(/mask|gradient/);
  });

  it("lights the line at the middle of what is seen, on his phone, a small one and a tall one, clear of the bar and of a look's picture", () => {
    for (const [height, barFoot, rem, footRoom] of [[964, 97, 17, 0], [964, 97, 17, 242], [640, 71, 16, 0], [640, 71, 16, 195], [932, 106, 16, 34]]) {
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
    expect(screen).toContain('window.addEventListener("popstate", close);');
    // One entry of its own on the website, never two, and taken away as it goes.
    expect(screen).toContain("if (!byAddress && !isNativeClient() && !onOwnEntry()) window.history.pushState(");
    expect(screen).toContain("if (onOwnEntry()) window.history.back();");
    expect(screen).toContain("onDone={close}");
  });

  it("give the focus back to what opened it, and keep it inside while it stands", () => {
    expect(screen).toContain("return () => from.current?.focus({ preventScroll: true });");
    expect(screen).toContain("onKeyDown={keepFocus}");
  });
});
