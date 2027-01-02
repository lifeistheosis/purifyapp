import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

/**
 * A press answers in the shape of the thing pressed (2.1, N19: "clicking
 * creates a grey box outline", a Discover card held under his thumb, a square
 * grey box behind its round corners).
 *
 * Two boxes. The card's own: `.press-card` laid 3% of white under itself, and
 * a tile's round corners are on what is in it. And the phone's: Android lays
 * a grey rectangle over whatever is tapped that does not say otherwise.
 */
const css = readFileSync("app/globals.css", "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const body = (selector: string) => {
  const at = css.indexOf(`${selector} {`);
  expect(at, selector).toBeGreaterThan(-1);
  return css.slice(at + selector.length + 2, css.indexOf("}", at)).trim();
};

describe("what answers a press", () => {
  it("a card dips and goes darker, and lays no ground of its own", () => {
    for (const selector of [".press-card:active", ".tap-press:active"]) expect(body(selector)).not.toMatch(/background|outline|box-shadow/);
    expect(body(".press-card:active")).toContain("transform: scale(var(--press-scale-card));");
    // Darker, never paler: a dark tile that lets a light page through goes grey, as a thing switched off does.
    expect(body(".press-card:active")).toMatch(/filter: brightness\(0\.\d+\);/);
    expect(body(".press-card:active")).not.toMatch(/opacity/);
    // Under the motion switch the dip goes and the darkening stays, so a press is still answered.
    expect(body(':where([data-motion="reduce"]) .tap-press:active,\n:where([data-motion="reduce"]) .press-card:active')).toBe("transform: none;");
    // And it comes back as the dip does.
    expect(body(".tap-press,\n.press-card")).toMatch(/filter \d+ms/);
  });

  it("a scroll that begins on a card, or on a link, shows nothing of a press", () => {
    // The darkening is the fourth movement of the card's, and the only one that waits.
    expect(body(".press-card:active")).toMatch(/transition-delay: 0s, 0s, 0s, 60ms;/);
    expect(css).toMatch(/animation: press-dim 120ms ease-out 60ms forwards;/);
  });

  it("a section lifted to be moved is not darkened under the finger that holds it", () => {
    expect(body("[data-door-list] > li[data-lifted] .press-card:active")).toContain("filter: none;");
  });

  it("the phone's own grey box is drawn on nothing in the apps, and what had only that answers by dimming", () => {
    expect(css).toMatch(/html\.is-native \{\s*-webkit-tap-highlight-color: transparent;\s*\}/);
    const rule = /@layer base \{\s*html\.is-native :is\(a\[href\], button, summary\):active:not\(([^{]*)\) \{\s*animation: press-dim [^;]+;\s*\}\s*\}/.exec(css);
    expect(rule).not.toBeNull();
    // Never a sheet's scrim, which fills its parent, nor a handle that is held.
    for (const not of [":disabled", ".inset-0", ".touch-none", ".cursor-grab", '[class*="active:"]']) expect(rule![1]).toContain(not);
    // Nor what says in this file how it answers: each of those has a ground of its own, in its own shape.
    for (const own of ["set-link", "prayer-action"]) {
      expect(rule![1]).toContain(`.${own}`);
      expect(css).toMatch(new RegExp(`\\.${own}:active`));
    }
    // The one row answers with its ground too, and says so in app/pieces.css.
    expect(rule![1]).toContain(".ui-row");
    expect(readFileSync("app/pieces.css", "utf8")).toMatch(/\.ui-row:active \{\s*background: var\(--fill\);/);
  });
});
