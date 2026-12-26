// The tour darkens nothing and lights nothing (his word of 2026-12-26, on a dark screen with one lit thing: "i dont like
// the shadow system on the right. how about a different approach and usually that highlighting system like that with the
// shadows is low quality"; .claude/rules/design.md, "No spotlight, no glow"). The page stands as it is and the new thing
// wears the Herald's red outline. Held here so that no veil, no shade round a hole, no pool of light and no glow comes
// back into it, and nothing that makes a phone draw the whole screen again on every frame (build 108 note 5, "the tour
// is buggy overrall and laggy").

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8").split("\r\n").join("\n");
const css = read("app/globals.css");
const look = read("components/whats-new/tour/TourLook.tsx");
const layer = read("components/whats-new/tour/TourLayer.tsx");
/** What is run, without what is said of it. */
const code = (src: string) => src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

/** The tour's block of app/globals.css, comments taken out. */
const BLOCK = (() => {
  const from = css.indexOf("/* ── What's New: the tour (1.8");
  const to = css.indexOf("/* Emoji and symbols in readers' own words", from);
  expect(from).toBeGreaterThan(0);
  expect(to).toBeGreaterThan(from);
  return css.slice(from, to).replace(/\/\*[\s\S]*?\*\//g, "");
})();

/** Every rule of it: the selector, and what it sets. A keyframe's own steps are told by its name. */
const RULES = (() => {
  const out: { sel: string; body: string }[] = [];
  const frames = [...BLOCK.matchAll(/@keyframes ([\w-]+) \{((?:[^{}]*\{[^{}]*\})*)\s*\}/g)];
  for (const [, name, body] of frames) out.push({ sel: `@keyframes ${name}`, body });
  const rest = frames.reduce((t, m) => t.replace(m[0], ""), BLOCK);
  for (const [, sel, body] of rest.matchAll(/([^{}]+)\{([^{}]*)\}/g)) out.push({ sel: sel.trim(), body });
  return out;
})();
const rule = (sel: string) => RULES.find((r) => r.sel.split(",").some((s) => s.trim() === sel))?.body ?? "";

describe("the tour darkens nothing and lights nothing", () => {
  it("lays nothing over a stop's page: no veil, no hole in one, no greyed or blurred page", () => {
    expect(BLOCK).not.toMatch(/backdrop-filter|mask-image|mask:|clip-path|mix-blend-mode/);
    expect(BLOCK).not.toMatch(/radial-gradient|linear-gradient/);
    // The one ground it paints is the title page's, over the home screen; the clear sheet that takes a tap has none.
    expect(RULES.filter((r) => /background(-color)?:/.test(r.body) && /inset: 0/.test(r.body)).map((r) => r.sel)).toEqual([".tour-night"]);
    expect(rule(".tour-block")).not.toMatch(/background|opacity/);
    // No colour typed in, black or white: only the page's own tokens. The one light is the intro's, given back.
    for (const r of RULES) if (r.sel !== "@keyframes tour-cross-up") expect(r.body, r.sel).not.toMatch(/rgba?\(|#[0-9a-f]{3,8}\b/i);
  });

  it("glows nowhere: no soft shadow on a mark, a word, a button or the outline", () => {
    for (const r of RULES) {
      expect(r.body, r.sel).not.toMatch(/text-shadow/);
      if (r.sel !== "@keyframes tour-cross-up") expect(r.body, r.sel).not.toMatch(/drop-shadow/);
      // The one shadow is the outline itself, a line with no blur.
      if (/box-shadow/.test(r.body)) expect([r.sel, r.body.match(/box-shadow: ([^;]+);/)?.[1]]).toEqual([".tour-ring", "inset 0 0 0 1.5px var(--color-crimson)"]);
    }
  });

  it("draws none of it either", () => {
    for (const gone of ["tour-hush", "tour-bloom", "tour-veil", "tour-dip", "tour-strip", "tour-room"]) {
      expect(BLOCK, gone).not.toContain(gone);
      expect(code(look), gone).not.toContain(gone);
      expect(code(layer), gone).not.toContain(gone);
    }
  });

  it("wears the line a new thing wears in its list", () => {
    const edge = /\.lib-new-edge \{([^}]*)\}/.exec(css)![1];
    expect(edge).toContain("inset 0 0 0 1.5px var(--color-crimson)");
    expect(rule(".tour-ring")).toContain("inset 0 0 0 1.5px var(--color-crimson)");
  });
});

describe("it moves by opacity and transform alone", () => {
  it("fades the outline where it stands, and never sweeps it across a page", () => {
    expect(rule(".tour-ring")).toMatch(/transition: opacity 160ms/);
    expect(rule(".tour-ring")).not.toMatch(/transition:[^;]*(transform|width|height|left|top|all)/);
    // Out before anything else moves: the engine waits as long as the fade does.
    expect(layer).toContain("const RING_OUT_MS = 160;");
    expect(layer).toContain("now - began >= fadingMs");
  });

  it("lifts the title page away without a blur, its words gone before its ground", () => {
    const words = rule(".tour-night[data-leaving] > *");
    const ground = rule('.tour-night[data-leaving="all"]');
    const ms = (body: string) => Number(/animation: [\w-]+ (\d+)ms/.exec(body)![1]);
    expect(words).toContain("animation: tour-lift-clear ");
    // Filmed on the export for build 108: the ground went first and Welcome back stood over Today.
    expect(ms(words)).toBeLessThan(ms(ground) / 2 + 1);
    expect(rule("@keyframes tour-lift-clear")).toMatch(/opacity: 0;\s*transform: translateY/);
    expect(rule("@keyframes tour-lift-clear")).not.toContain("filter");
    // At See what's new the words go at once and the ground is held for the page: only then does all of it lift.
    expect(rule(".tour-night[data-leaving]")).not.toContain("animation");
  });
});
