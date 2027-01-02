// A profile is light to draw (N47, his "less laggy profile system and more optimized"). On the phone he used, a member's
// sheet was drawn again on every frame for as long as it stood open: a banner, an effect, a candle and twelve medals with
// soft lights, over a page blurred behind them (docs/plans/update-notes/community/lag/README.md). Now what plays comes in
// once, by place and opacity alone, and then the sheet is still; nothing on it is blurred or filtered.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = process.cwd();
const DIR = "components/community/profile";
const read = (rel: string) => readFileSync(join(ROOT, rel), "utf8");
const code = (rel: string) => read(rel).replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|\s)\/\/.*$/gm, "$1");
const css = code(`${DIR}/profile.css`);
/** What a member's sheet, the small cards and the shared page are drawn with. */
const DRAWN = ["ProfileHead", "ProfileCard", "ProfileBadges", "ProfileViewer", "ProfileHoverCard", "SharedProfile", "AvatarFrame"].map((f) => `${DIR}/${f}.tsx`).concat(readdirSync(join(ROOT, DIR, "art")).filter((f) => f.endsWith(".ts")).map((f) => `${DIR}/art/${f}`));

describe("a profile, once it stands", () => {
  it("moves nothing for ever, and blurs and filters nothing", () => {
    expect(css).not.toMatch(/infinite|filter|blur\(|will-change|radial-gradient|mix-blend/);
    for (const rel of DRAWN) expect(code(rel), rel).not.toMatch(/infinite|animate-|backdrop-blur|blur-\[|\bblur\(|feGaussianBlur|drop-shadow|<filter|filter:/);
  });

  it("brings in what it brings by place and opacity alone", () => {
    const frames = [...css.matchAll(/@keyframes (pf-[\w-]+) \{((?:[^{}]*\{[^{}]*\})+)\s*\}/g)];
    expect(frames.length).toBeGreaterThan(8);
    for (const [, name, body] of frames) {
      const moved = [...body.matchAll(/([a-z-]+)\s*:/g)].map((m) => m[1]).filter((p) => p !== "transform" && p !== "opacity");
      expect(moved, name).toEqual([]);
      // Each begins somewhere and ends where the picture rests: no last step of its own but the sheen's, which leaves, and the turn's.
      if (!["pf-sheen", "pf-turn"].includes(name)) expect(body, name).not.toMatch(/\bto \{|100% \{/);
    }
    // Backwards: nothing keeps a layer once it has come. What plays more than once is counted.
    for (const m of css.matchAll(/animation: (?!none)([^;]+);/g)) expect(m[1]).toMatch(/ backwards$| 3$/);
  });

  it("stands still in a tile, on a small card and with motion off", () => {
    const stop = /((?:[^{}]*\.pf-band\[data-still\][^{}]*))\{\s*animation: none !important;/.exec(css)?.[1] ?? "";
    for (const s of [".pf-band[data-still] *", 'html[data-motion="reduce"] .pf-band *', 'html[data-motion="reduce"] .pf-fade', 'html[data-motion="reduce"] .pf-disc .af-flame']) expect(stop.split(",").map((x) => x.trim()), s).toContain(s);
    for (const pseudo of ["::before", "::after"]) expect(stop).toContain(`html[data-motion="reduce"] .pf-band *${pseudo}`);
  });
});

describe("a member's sheet", () => {
  const viewer = code(`${DIR}/ProfileViewer.tsx`);

  it("is as tall from its first frame as it will ever be, so what comes moves nothing outside itself", () => {
    const panel = /data-profile-card\s+className=\{cn\(\s*"([^"]+)"/.exec(viewer)?.[1].split(" ") ?? [];
    expect(panel).toEqual(expect.arrayContaining(["h-[92dvh]", "md:h-[min(86vh,880px)]"]));
    expect(panel.filter((c) => /max-h|min-h/.test(c))).toEqual([]);
    expect(viewer).not.toMatch(/smoothHeight|ResizeObserver/);
  });

  it("rises light: what plays, and what lies below the first screen, waits until it stands", () => {
    expect(viewer).toContain("window.setTimeout(() => setRisen(true), reduced ? 0 : SHEET_RISE_MS + 20)");
    expect(viewer).toContain("bare={!risen || !ready}");
    for (const part of ['parts.includes("badges")', 'parts.includes("posts")', "campaigns.length > 0", "mutuals.length > 0"]) expect(viewer, part).toContain(`{risen && ${part}`);
  });

  it("dims the page behind it with the look's own scrim, and asks nothing while it is scrolled", () => {
    expect(viewer).toContain('className="absolute inset-0 bg-[var(--scrim)]"');
    expect(viewer).not.toMatch(/onScroll|addEventListener\("scroll"/);
    expect(viewer).toContain("new IntersectionObserver(");
  });
});
