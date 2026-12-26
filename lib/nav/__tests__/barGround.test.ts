import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { COVER_OVER, FADE_OVER, barDriver, coverAt, fadeAt } from "@/lib/nav/barGround";

/**
 * The website's top bar comes in smooth (his word, 2026-12-26, with two pictures of the front page, the bar clear and
 * then dark: "ensure the top bar comes in smooth").
 *
 * What went wrong: the bar waited for the page to go 32px and then put on its ground, its line and its blur in one frame.
 *
 * What would go wrong if this broke: the bar jumps in again over the front page's picture; or it comes in softly over a
 * page of words, which are then read through it (2 Kings and Genesis, 2026-11-29; the first version of this did it on
 * every look, 2026-12-26); or it stands on a page before the page has moved, and cuts the picture or the light behind it
 * (that version again, on the studies, the store and the way to the front page in Light).
 */

const read = (f: string) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const code = (f: string) =>
  read(f)
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "")
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, "");

/** The nearest a page's first word stands to the bar, in px: 129 pages of the live site on five windows, 2026-12-26. */
const NEAREST_WORD = 9.5;
/** The nearest the front page's title does, in the lowest window tried (1024 by 600). */
const NEAREST_TITLE = 53;

/** A window that stands still until it is told: where the page is, the frames asked of it, what the bar wears. */
function aWindow({ y = 0, still = false } = {}) {
  const asked = new Map<number, (time: number) => void>();
  const worn: { fade: number; cover: number }[] = [];
  let [at, time, id] = [y, 0, 0];
  const drive = barDriver({
    scrollY: () => at,
    still: () => still,
    frame: (step) => {
      asked.set(++id, step);
      return id;
    },
    cancel: (n) => void asked.delete(n),
    wear: (fade, cover) => void worn.push({ fade, cover }),
  });
  drive.follow();
  return {
    drive,
    worn,
    bar: () => worn.at(-1)!,
    waiting: () => asked.size,
    scroll(to: number) {
      at = to;
      drive.follow();
    },
    /** Nobody moves the page for a while: the clock runs on, and no frame comes. */
    rest(ms: number) {
      time += ms;
    },
    frame(ms = 1000 / 60) {
      time += ms;
      const now = [...asked.values()];
      asked.clear();
      for (const step of now) step(time);
    },
  };
}

/** What the bar wears at each frame while the page moves: `y` says where the page is at a moment, in ms. */
function film(y: (ms: number) => number, { hz = 60, ms = 1500 } = {}): { t: number; y: number; v: number; cover: number }[] {
  const w = aWindow({ y: y(0) });
  const out = [{ t: 0, y: y(0), v: w.bar().fade, cover: w.bar().cover }];
  for (let t = 1000 / hz; t <= ms; t += 1000 / hz) {
    w.scroll(y(t));
    w.frame(1000 / hz);
    out.push({ t, y: y(t), v: w.bar().fade, cover: w.bar().cover });
  }
  expect(w.waiting(), "a frame is still asked for though nothing moves").toBe(0);
  return out;
}
type Film = ReturnType<typeof film>;
const biggestStep = (rows: Film) => Math.max(...rows.slice(1).map((r, i) => Math.abs(r.v - rows[i].v)));
const reaches = (rows: Film, v: number) => rows.find((r) => r.v >= v)!.t;

/** Slow at both ends, as Chrome glides a wheel. */
const glide = (px: number, over: number) => (t: number) => px * (0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, t / over)));
/** One turn of a mouse's wheel. */
const wheel = glide(100, 200);
/** Three turns, a page down, a thumb's throw, and a way down the page in one step. */
const quick = { turns: glide(300, 330), page: glide(790, 460), thumb: (t: number) => 1500 * (1 - Math.exp(-t / 600)), jump: (t: number) => (t > 0 ? 4000 : 0) };

describe("over the front page's picture the ground fades in", () => {
  it("over a fifth of a second at one turn of the wheel, with no step to be seen", () => {
    const rows = film(wheel);
    expect(biggestStep(rows)).toBeLessThan(0.12);
    expect(reaches(rows, 0.9) - reaches(rows, 0.1)).toBeGreaterThan(190);
    expect(rows.at(-1)!.v).toBe(1);
  });

  it("never in one step on a quick scroll, and hardly lets the title be seen through half a ground", () => {
    for (const [name, y] of Object.entries(quick)) {
      const rows = film(y);
      expect(biggestStep(rows), name).toBeLessThan(0.3);
      expect(rows.at(-1)!.v, name).toBe(1);
      // Until a quarter of the title at most is seen through it (the ground is 85% of the night: 1 - 0.85 * 0.88).
      const meets = rows.find((r) => r.y >= NEAREST_TITLE)!.t;
      expect(reaches(rows, 0.88) - meets, name).toBeLessThan(130);
    }
  });

  it("goes the same way back, and is wholly gone at the top", () => {
    const rows = film((t) => 100 - wheel(t));
    expect(rows[0].v).toBe(1);
    expect(biggestStep(rows)).toBeLessThan(0.12);
    expect(rows.at(-1)!.v).toBe(0);
  });

  it("follows a slow hand, and rests where the page rests", () => {
    expect(fadeAt(FADE_OVER / 2)).toBe(0.5);
    expect(film((t) => Math.min(FADE_OVER / 2, t)).at(-1)!.v).toBe(0.5);
    expect(FADE_OVER).toBeLessThan(NEAREST_TITLE);
  });

  it("is as quick on a screen of 120 frames a second as on one of 60", () => {
    const at = (rows: Film, t: number) => rows.reduce((a, b) => (Math.abs(b.t - t) < Math.abs(a.t - t) ? b : a)).v;
    const [slow, fast] = [film(wheel), film(wheel, { hz: 120 })];
    for (const t of [100, 200, 300, 400]) expect(Math.abs(at(slow, t) - at(fast, t))).toBeLessThan(0.05);
  });
});

describe("on every other page no word is read through the bar", () => {
  it("is whole before the first word of any page can reach it, with no breath to wait for", () => {
    expect(COVER_OVER).toBeLessThan(NEAREST_WORD);
    for (const [name, y] of Object.entries({ wheel, slow: (t: number) => t / 15, ...quick })) {
      for (const r of film(y)) if (r.y >= NEAREST_WORD) expect(r.cover, `${name}, ${Math.round(r.y)}px down`).toBe(1);
    }
  });

  it("wears nothing at the top, so what stands behind the bar is not cut: a look, a study's light, the store", () => {
    for (const y of [0, -80]) expect([coverAt(y), fadeAt(y)]).toEqual([0, 0]);
    expect(aWindow().bar()).toEqual({ fade: 0, cover: 0 });
    expect(film((t) => 100 - wheel(t)).at(-1)!.cover).toBe(0);
  });
});

describe("what moves it", () => {
  it("is there at once where the bar first stands, a reload half way down a page", () => {
    const w = aWindow({ y: 600 });
    expect(w.worn).toEqual([{ fade: 1, cover: 1 }]);
    expect(w.waiting()).toBe(0);
  });

  it("is whole at once under the phone's open menu, at the top of a page too, and fades out after it", () => {
    const w = aWindow();
    w.drive.menu(true);
    expect(w.bar()).toEqual({ fade: 1, cover: 1 });
    expect(w.waiting()).toBe(0);
    w.drive.menu(false);
    w.frame();
    expect(w.bar().fade).toBeGreaterThan(0.8);
    for (let i = 0; i < 90; i++) w.frame();
    expect(w.bar()).toEqual({ fade: 0, cover: 0 });
    // Opened while the bar is on its way: whole, and nothing left running under the menu.
    w.scroll(20);
    w.frame();
    w.drive.menu(true);
    expect(w.bar()).toEqual({ fade: 1, cover: 1 });
    expect(w.waiting()).toBe(0);
  });

  it("asks for no frame while the page reads on, or rests", () => {
    const w = aWindow({ y: 600 });
    for (const y of [700, 1200, 90]) w.scroll(y);
    expect(w.waiting()).toBe(0);
    expect(w.worn).toHaveLength(1);
  });

  it("begins as gently after a rest as it would with none: the wait is never counted as its time", () => {
    const w = aWindow();
    for (const [to, was] of [[100, 0], [0, 1], [100, 0]]) {
      w.rest(60_000);
      w.scroll(to);
      w.frame();
      expect(Math.abs(w.bar().fade - was)).toBeLessThan(0.2);
      for (let i = 0; i < 90; i++) w.frame();
      expect(w.bar().fade).toBe(1 - was);
    }
  });

  it("stops with the bar: a frame asked for before the page was left writes on nothing", () => {
    const w = aWindow();
    w.scroll(300);
    expect(w.waiting()).toBe(1);
    w.drive.stop();
    expect(w.waiting()).toBe(0);
  });

  it("goes only where the page puts it for a reader who asks for less motion", () => {
    const w = aWindow({ still: true });
    w.scroll(FADE_OVER / 2);
    expect(w.bar().fade).toBe(0.5);
    w.scroll(300);
    expect(w.bar()).toEqual({ fade: 1, cover: 1 });
    w.scroll(0);
    expect(w.bar()).toEqual({ fade: 0, cover: 0 });
    expect(w.waiting()).toBe(0);
  });
});

describe("the bar that wears it", () => {
  const bar = code("components/nav/AppNav.tsx");
  const hook = code("components/nav/useBarGround.ts");
  const css = code("app/globals.css");
  /** Every rule of the stylesheet that names one of these, as [selector, body]. */
  const rules = (name: string) => [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => [m[1].trim().replace(/\s+/g, " "), m[2]] as const).filter(([s]) => s.includes(name));

  it("has its ground and its line as two layers behind the row, and turns on no class for a scroll", () => {
    expect(bar).toContain('data-bar-ground="" className="absolute inset-x-0 -bottom-px top-0 -z-10 bg-night/85"');
    expect(bar).toContain('data-bar-line="" className="absolute inset-x-0 -bottom-px -z-10 border-b border-white/8"');
    expect(bar).toContain('className="sticky top-0 z-40 border-b border-transparent"');
    expect(bar).toContain("useBarGround(barRef, open);");
    expect(bar).not.toContain("useScrolled");
  });

  it("is moved on the bar itself, never through React, and stops when the bar goes", () => {
    expect(hook).toContain('bar.style.setProperty("--bar-in", fade.toFixed(3));');
    expect(hook).toContain('bar.style.setProperty("--bar-cover", cover.toFixed(3));');
    expect(hook).toContain('bar.toggleAttribute("data-bar-whole", fade === 1);');
    expect(hook).toContain('bar.toggleAttribute("data-bar-covers", cover === 1);');
    expect(hook).toContain("still: prefersReducedMotion,");
    expect(hook).toContain('window.addEventListener("scroll", drive.follow, { passive: true });');
    expect(hook).toMatch(/return \(\) => \{\s*window\.removeEventListener\("scroll", drive\.follow\);\s*drive\.stop\(\);/);
    expect(hook).toContain("driver.current?.menu(menuOpen);");
    expect(hook).not.toMatch(/useState|setState/);
  });

  it("covers on every page but the front page, whose picture runs up under the bar", () => {
    expect(rules("[data-bar-ground]").map(([s, b]) => `${s} { ${b.trim()} }`)).toEqual([
      "[data-bar-ground] { opacity: var(--bar-cover, 0); }",
      "html:has(.mist-hero) [data-bar-ground] { opacity: var(--bar-in, 0); }",
    ]);
    expect(rules("[data-bar-line]").map(([s, b]) => `${s} { ${b.trim()} }`)).toEqual(["[data-bar-line] { opacity: var(--bar-in, 0); }"]);
    expect(code("components/marketing/front/FrontOpening.tsx")).toContain('className="mist-hero"');
  });

  it("is blurred once the ground is whole, in Safari too, and over the picture never on the way there", () => {
    const blur = Object.fromEntries(rules("[data-appnav]").filter(([, b]) => /backdrop-filter:/.test(b)));
    expect(Object.keys(blur)).toEqual(["[data-appnav][data-bar-covers]", "html:has(.mist-hero) [data-appnav]:not([data-bar-whole])"]);
    for (const [name, worn] of [["[data-appnav][data-bar-covers]", "blur(8px)"], ["html:has(.mist-hero) [data-appnav]:not([data-bar-whole])", "none"]]) {
      expect(blur[name].match(/backdrop-filter:[^;]*/g), name).toEqual([`backdrop-filter: ${worn}`, `backdrop-filter: ${worn}`]);
      expect(blur[name], name).toContain(`-webkit-backdrop-filter: ${worn};`);
    }
    // It comes over 160ms where the reader has motion, and goes at once, since the ground is still whole then.
    expect(css).toMatch(/:where\(\[data-motion="full"\]\) \[data-appnav\]\[data-bar-whole\]\s*\{\s*transition: -webkit-backdrop-filter 160ms linear, backdrop-filter 160ms linear;\s*\}/);
    // It never grows with the ground, which would draw it again on each frame of the way.
    expect(css).not.toMatch(/backdrop-filter: blur\(calc\([^)]*var\(--bar-/);
    // On the bar itself: pictured apart, a layer inside it has no page behind it to blur.
    expect(css).toMatch(/\[data-appnav\]\s*\{\s*view-transition-name: app-nav;/);
    expect(bar).not.toMatch(/data-bar-(ground|line)="" className="[^"]*backdrop-blur/);
  });
});
