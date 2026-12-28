// The tour's look (components/whats-new/tour/TourLook.tsx), drawn to markup,
// and its rules in app/globals.css ("What's New: the tour", and the intro's
// hold): the title page (his yes of 2026-12-05), and from 2.1 the page as it
// is with the red outline and one bar in the tabs' place (his word of
// 2026-12-26; docs/plans/v2.1/herald.md). vitest runs in node with no DOM;
// react-dom/server needs none, and what is checked here is all in the markup
// and the stylesheet.

import fs from "node:fs";
import path from "node:path";

import { createElement, type ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { HORIZON_STARS } from "@/components/native/Horizon";
import { TourBar, TourRing, TourTitlePage } from "@/components/whats-new/tour/TourLook";

const ROOT = path.resolve(__dirname, "..", "..", "..");
const read = (p: string) => fs.readFileSync(path.join(ROOT, p), "utf8").split("\r\n").join("\n");
const CSS = read("app/globals.css");
// React hoists a preload for the cross ahead of the markup when drawing on a
// server; on the page the layer is drawn in the browser, and there is none.
const draw = (el: ReactElement) => renderToStaticMarkup(el).replace(/^(<link rel="preload"[^>]*>)+/, "");
const noop = () => {};
const WORDS = { see: "See what's new", skip: "Skip", next: "Next", back: "Back", done: "Done" };

/** What a piece of markup reads as: its text, entities read back. */
function text(html: string): string {
  return html
    .replace(/<[^>]+>/g, "")
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .trim();
}

/** What is said aloud and seen of a button: a word hidden from both is drawn only to hold its place. */
function buttons(html: string) {
  return [...html.matchAll(/<button([^>]*)>([\s\S]*?)<\/button>/g)].map(([, attrs, inner]) => ({
    text: text(inner.replace(/<span aria-hidden="true">[^<]*<\/span>/g, "")),
    disabled: /\sdisabled=""/.test(attrs),
    waits: /aria-disabled="true"/.test(attrs),
  }));
}

/** The tour's block of app/globals.css, comments taken out. */
const BLOCK = (() => {
  const from = CSS.indexOf("/* ── What's New: the tour (1.8");
  const to = CSS.indexOf("/* Emoji and symbols in readers' own words", from);
  return CSS.slice(from, to).replace(/\/\*[\s\S]*?\*\//g, "");
})();

const title = (over: Partial<Parameters<typeof TourTitlePage>[0]> = {}) =>
  draw(
    createElement(TourTitlePage, {
      brand: "Purify",
      version: "2.1",
      greeting: "Welcome back, Maria",
      line: "Your Church, and the readings for every day.",
      highlights: ["Your Church", "Come with me on Sunday", "Prayer rope"],
      words: WORDS,
      titleId: "t",
      entrance: "intro",
      crossSrc: "/purify-cross-mark.png",
      onSee: noop,
      onSkip: noop,
      ...over,
    }),
  );

describe("the title page", () => {
  const html = title();

  it("goes on from the intro: its cross, and its stars and horizon only to fade as the cross rises", () => {
    expect(html).toMatch(/^<div class="tour-night dark-island" data-entrance="intro">/);
    expect((html.match(/<i style="inset-inline-start:/g) ?? []).length).toBe(HORIZON_STARS.length);
    expect(html).toContain('<img src="/purify-cross-mark.png" alt="" decoding="sync" class="tour-cross"/>');
    // The intro's horizon is drawn under its own name; this one under the tour's.
    expect(html).toContain('id="tour-title-haze"');
    expect(BLOCK).toMatch(/\.tour-night\[data-entrance="intro"\] :is\(\.tour-stars, \.tour-horizon\) \{\s*animation: tour-fade-out 700ms/);
  });

  it("stands on plain dark, the cross alone, where no intro came before it", () => {
    const own = title({ entrance: "own" });
    expect(own).toContain('data-entrance="own"');
    expect(own).toContain('class="tour-cross"');
    expect(own).not.toMatch(/tour-stars|tour-horizon/);
  });

  it("greets the reader large, under Purify and its number small", () => {
    expect(html).toMatch(/role="dialog" aria-modal="true" aria-labelledby="t"/);
    expect(html).toContain('<p class="tour-brand" style="--at:0">Purify 2.1</p>');
    expect(html).toContain('<h2 id="t" class="tour-greeting" style="--at:1">Welcome back, Maria</h2>');
    expect(html).toMatch(/<p class="tour-release"[^>]*>Your Church, and the readings for every day\.<\/p>/);
    expect(BLOCK).toMatch(/\.tour-greeting \{[^}]*font-size: 32px;[^}]*overflow-wrap: anywhere;/);
  });

  it("names three of what is new as quiet rows, never pills, each after the one before", () => {
    const rows = [...html.matchAll(/<li class="tour-highlight"[^>]*>([\s\S]*?)<\/li>/g)].map((m) => text(m[1]));
    expect(rows).toEqual(["Your Church", "Come with me on Sunday", "Prayer rope"]);
    expect(html).toContain('style="--at:3.5"');
    expect(html).not.toMatch(/pill|chip/);
    expect(title({ highlights: [] })).not.toContain("<ul");
  });

  it("offers See what's new and Skip, and takes no tap while it leaves", () => {
    expect(buttons(html).map((b) => b.text)).toEqual(["See what's new", "Skip"]);
    expect(html).not.toContain("inert");
    for (const leaving of ["words", "all"] as const) expect(title({ leaving })).toContain(`data-leaving="${leaving}" inert=""`);
  });
});

describe("the outline", () => {
  it("is one line on the thing, said to no one and taking no tap", () => {
    // It tells the checker why it stays where the thing is measured, in every language.
    expect(draw(createElement(TourRing))).toMatch(/^<div aria-hidden="true" class="tour-ring" data-mock-allow="mirror" data-mock-why="[^"]*measured on the screen[^"]*"><\/div>$/);
    expect(BLOCK).toMatch(/\.tour-root \{[^}]*pointer-events: none;/);
    expect(BLOCK).toMatch(/\.tour-ring \{[^}]*opacity: 0;/);
    expect(BLOCK).toMatch(/\.tour-root\[data-ring\] \.tour-ring \{\s*opacity: 1;/);
  });
});

describe("the tour's one bar", () => {
  const props = {
    title: "Come with me on Sunday",
    story: "Send a friend an invitation, with what a first Liturgy is like.",
    count: "2 of 4",
    last: false,
    canBack: true,
    words: WORDS,
    titleId: "st",
    storyId: "ss",
    onNext: noop,
    onBack: noop,
    onSkip: noop,
  };
  const bar = (over: Partial<Parameters<typeof TourBar>[0]> = {}) => draw(createElement(TourBar, { ...props, ...over }));

  it("stands in the tab bar's place, in its very form", () => {
    // components/nav/MobileTabBar.tsx: the same ground to the screen's foot, line, width and height, so the one gives way to the other.
    const tabs = read("components/nav/MobileTabBar.tsx");
    const ground = "border-t border-paper/8 bg-night safe-bottom-pad";
    const row = "mx-auto max-w-md px-2";
    expect(bar()).toContain(`class="${ground} pointer-events-auto"`);
    expect(bar()).toContain(`class="tour-bar-card ${row}"`);
    expect(tabs).toContain(`"${ground}"`);
    for (const c of row.split(" ")) expect(tabs, c).toContain(c);
    expect(tabs).toContain("h-[calc(var(--tab-bar-full)-1px)]");
    expect(BLOCK).toMatch(/\.tour-bar-card \{[^}]*min-height: calc\(var\(--tab-bar-full\) - 1px\);/);
    expect(bar()).toMatch(/^<div class="tour-bar">/);
  });

  it("holds Skip, where the tour stands, Back and Next, and Done in Next's place on the last stop", () => {
    const html = bar();
    expect(buttons(html).map((b) => b.text)).toEqual(["Skip", "Back", "Next"]);
    expect(html).toContain('<p aria-hidden="true" class="tour-count">2 of 4</p>');
    expect(buttons(bar({ last: true })).map((b) => b.text)).toEqual(["Skip", "Back", "Done"]);
    // Both words are laid in the one place, so the button is one width from the first stop to the last.
    expect(html).toContain('<span>Next</span><span aria-hidden="true">Done</span>');
    expect(bar({ last: true })).toContain('<span aria-hidden="true">Next</span><span>Done</span>');
    expect(BLOCK).toMatch(/\.tour-bar-card button > span \{\s*grid-area: 1 \/ 2;/);
    expect(BLOCK).toMatch(/\.tour-next > span\[aria-hidden="true"\] \{\s*visibility: hidden;/);
  });

  it("fits its words in every language: the buttons give way at their sides, never the words", () => {
    // Before: a fixed 14 and 18 points at each side. "Überspringen", "2 von 3", "Zurück" and "Weiter" then took 330 of
    // the bar's 317 points at 360 wide, and Weiter ran out over its edge.
    expect(BLOCK).toMatch(/\.tour-bar-card \{[^}]*grid-template-columns: minmax\(min-content, 1fr\) auto minmax\(min-content, 1fr\);/);
    expect(BLOCK).toMatch(/\.tour-bar-card \.tour-quiet \{[^}]*grid-template-columns: minmax\(4px, 14px\) auto minmax\(4px, 14px\);[^}]*padding: 0;/);
    expect(BLOCK).toMatch(/\.tour-bar-card \.tour-next \{\s*grid-template-columns: minmax\(12px, 18px\) auto minmax\(12px, 18px\);/);
    expect(bar()).toContain("<span>Skip</span>");
    expect(bar()).toContain("<span>Back</span>");
  });

  it("says the thing's name and line to a reader who hears the screen, and draws neither: the thing says them itself", () => {
    const html = bar();
    expect(html).toMatch(/role="dialog" aria-modal="true" aria-labelledby="st" aria-describedby="ss"/);
    const said = /<div aria-live="polite" class="sr-only">([\s\S]*?)<\/div>/.exec(html)![1];
    expect(said).toContain('<p id="st">2 of 4. Come with me on Sunday</p>');
    expect(said).toContain('<p id="ss">Send a friend an invitation, with what a first Liturgy is like.</p>');
    const seen = html.replace(/<div aria-live="polite"[\s\S]*?<\/div>/, "");
    expect(seen).not.toContain("Come with me on Sunday");
    expect(seen).not.toContain("Send a friend");
  });

  it("moves nothing in itself: Back keeps its place where there is nothing behind, and between two stops all stand and wait", () => {
    expect(buttons(bar({ canBack: false })).find((b) => b.text === "Back")?.disabled).toBe(true);
    expect(BLOCK).toMatch(/\.tour-quiet:disabled \{\s*visibility: hidden;/);
    const moving = buttons(bar({ moving: true }));
    expect(moving).toEqual([
      { text: "Skip", disabled: false, waits: false },
      { text: "Back", disabled: false, waits: true },
      { text: "Next", disabled: false, waits: true },
    ]);
  });
});

describe("the look's rules", () => {
  it("stand over the tab bar and the mini player, and the title page over the intro's cover", () => {
    expect(BLOCK).toMatch(/\.tour-root \{[^}]*position: fixed;[^}]*z-index: 90;/);
    expect(BLOCK).toMatch(/\.tour-root\[data-tour-root="offer"\] \{\s*z-index: 210;/);
    // The intro's cover stands at 200 (components/native/LaunchFrame.tsx).
    expect(read("components/native/LaunchFrame.tsx")).toContain("z-[200]");
  });

  it("are all in the app's sans, on the page's tokens, and never gold", () => {
    expect(BLOCK).toMatch(/\.tour-root \{[^}]*font-family: var\(--font-sans\);/);
    expect(BLOCK).not.toMatch(/font-serif|font-heading|serif/);
    expect(BLOCK).not.toMatch(/gold|premium|#d4af37|#c9a25a|yellow/i);
  });

  it("make one button of what starts the tour and what moves it on", () => {
    expect(BLOCK).toMatch(/\.tour-next,\s*\.tour-take \{\s*color: var\(--color-paper\);\s*background: color-mix\(in srgb, var\(--color-paper\) 12%, transparent\);/);
  });

  it("give every motion its escape under Purify's motion switch", () => {
    const rules = [...BLOCK.matchAll(/([^{}]+)\{([^}]*)\}/g)].map((m) => ({ sel: m[1].trim(), body: m[2] }));
    const escapes = rules.filter((r) => r.sel.includes(':where([data-motion="reduce"])')).map((r) => r.sel).join("\n");
    const moving = rules.filter(
      (r) =>
        !r.sel.startsWith("@") &&
        !r.sel.includes(":where(") &&
        /\b(animation|transition):(?!\s*none)/.test(r.body) &&
        !/^(from|to|\d+%)/.test(r.sel),
    );
    expect(moving.length).toBeGreaterThan(8);
    for (const r of moving) {
      for (const sel of r.sel.split(",").map((s) => s.trim())) {
        const escaped = escapes.includes(sel) || (sel.startsWith(".tour-night") && escapes.includes(".tour-night *"));
        expect(escaped, sel).toBe(true);
      }
    }
    // Never against the OS alone.
    expect(BLOCK).not.toMatch(/prefers-reduced-motion/);
  });

  it("name the properties a press scales, so a transition list covers them", () => {
    expect(BLOCK).toMatch(/scale var\(--duration-instant\)/);
  });
});

describe("the intro, held for the title page", () => {
  it("does not lift while held, and goes at once, unseen, once the title page stands over it", () => {
    expect(CSS).toMatch(/html\[data-intro-hold="on"\]\[data-launch\] \[data-launch-frame\],\s*html\[data-intro-hold="on"\]\[data-launch\] \[data-launch-stage\] \{[^}]*opacity: 1;[^}]*pointer-events: auto;/);
    expect(CSS).toMatch(/html\[data-intro-hold="taken"\]\[data-launch\] \[data-launch-frame\] \{[^}]*transition: none;[^}]*visibility: hidden;/);
    // After the lift, so it outranks it.
    expect(CSS.indexOf('html[data-intro-hold="on"]')).toBeGreaterThan(CSS.indexOf('html[data-launch="ready"][data-intro="played"] [data-launch-stage]'));
  });
});
