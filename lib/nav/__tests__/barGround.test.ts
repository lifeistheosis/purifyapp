import fs from "node:fs";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useBarGround } from "@/components/nav/useBarGround";
import { BLUR, COVER_OVER, FADE_OVER, barDriver, blurAt, coverAt, fadeAt, type BarWear } from "@/lib/nav/barGround";

/**
 * The website's top bar comes in smooth (his word, 2026-12-26, with two pictures of the front page, the bar clear and
 * then dark: "ensure the top bar comes in smooth").
 *
 * What went wrong: the bar waited for the page to go 32px and then put on its ground, its line and its blur in one frame.
 *
 * What would go wrong if this broke: the bar jumps in again over the front page's picture; or the title there is read
 * among the bar's names, after one turn of the wheel on a laptop (the second version, 2026-12-26: a third of a second,
 * until its blur came); or the bar comes in softly over a page of words, which are then read through it (2 Kings and
 * Genesis, 2026-11-29; the first version did it on every look); or it stands on a page before the page has moved, and
 * cuts the picture or the light behind it (that version again, on the studies, the store and the way to the front page
 * in Light).
 */

/** React's hooks, stood in for, so that the hook runs here as it is: what it keeps, and each effect with what it follows. */
const react = vi.hoisted(() => {
  const kept: { value?: unknown; on?: unknown[]; undo?: void | (() => void) }[] = [];
  let at = 0;
  let due: (() => void)[] = [];
  return {
    hooks: {
      useRef: (first: unknown) => (kept[at++] ??= { value: { current: first } }).value,
      useEffect: (run: () => void | (() => void), on?: unknown[]) => {
        const slot = (kept[at++] ??= {});
        if (slot.on && on && slot.on.length === on.length && on.every((x, i) => Object.is(x, slot.on![i]))) return;
        slot.on = on;
        due.push(() => {
          slot.undo?.();
          slot.undo = run();
        });
      },
    },
    /** The bar is drawn, and its effects run after it. */
    draw(component: () => void) {
      [at, due] = [0, []];
      component();
      for (const run of due) run();
    },
    leave() {
      for (const slot of kept.splice(0)) slot.undo?.();
    },
  };
});
vi.mock("react", () => react.hooks);
const asks = vi.hoisted(() => ({ lessMotion: false }));
vi.mock("@/lib/ui/motion", () => ({ prefersReducedMotion: () => asks.lessMotion }));

const read = (f: string) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const code = (f: string) =>
  read(f)
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "")
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, "");

/** The nearest a page's first word stands to the bar, in px: 129 pages of the live site on five windows, 2026-12-26. */
const NEAREST_WORD = 9.5;
/** The nearest the front page's title does, its first letter: 21 languages on 15 low windows, the same day. */
const NEAREST_TITLE = 44;
/** And in Arabic a mark over its letters. */
const NEAREST_MARK = 19.9;

/** A window that stands still until it is told: where the page is, the frames asked of it, what the bar wears. */
function aWindow({ y = 0, still = false } = {}) {
  const asked = new Map<number, (time: number) => void>();
  const worn: BarWear[] = [];
  let [at, time, id] = [y, 0, 0];
  const drive = barDriver({
    scrollY: () => at,
    still: () => still,
    frame: (step) => {
      asked.set(++id, step);
      return id;
    },
    cancel: (n) => void asked.delete(n),
    wear: (now) => void worn.push(now),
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
function film(y: (ms: number) => number, { hz = 60, ms = 1500 } = {}): { t: number; y: number; v: number; cover: number; blur: number }[] {
  const w = aWindow({ y: y(0) });
  const now = (t: number) => ({ t, y: y(t), v: w.bar().fade, cover: w.bar().cover, blur: w.bar().blur });
  const out = [now(0)];
  for (let t = 1000 / hz; t <= ms; t += 1000 / hz) {
    w.scroll(y(t));
    w.frame(1000 / hz);
    out.push(now(t));
  }
  expect(w.waiting(), "a frame is still asked for though nothing moves").toBe(0);
  return out;
}
type Film = ReturnType<typeof film>;
const WHOLE: BarWear = { fade: 1, cover: 1, blur: 1 };
const BARE: BarWear = { fade: 0, cover: 0, blur: 0 };
const biggestStep = (rows: Film) => Math.max(...rows.slice(1).map((r, i) => Math.abs(r.v - rows[i].v)));
const reaches = (rows: Film, v: number) => rows.find((r) => r.v >= v)!.t;

/** Slow at both ends, as Chrome glides a wheel. */
const glide = (px: number, over: number) => (t: number) => px * (0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, t / over)));
/** One turn of a mouse's wheel. */
const wheel = glide(100, 200);
const slow = (t: number) => t / 15;
/** Three turns, a page down, a thumb's throw, and a way down the page in one step. */
const quick = { turns: glide(300, 330), page: glide(790, 460), thumb: (t: number) => 1500 * (1 - Math.exp(-t / 600)), jump: (t: number) => (t > 0 ? 4000 : 0) };

describe("over the front page's picture the ground fades in", () => {
  it("over a fifth of a second at one turn of the wheel, with no step to be seen", () => {
    const rows = film(wheel);
    expect(biggestStep(rows)).toBeLessThan(0.12);
    expect(reaches(rows, 0.9) - reaches(rows, 0.1)).toBeGreaterThan(190);
    expect(rows.at(-1)!.v).toBe(1);
  });

  it("never in one step on a quick scroll, and is soon over the title", () => {
    for (const [name, y] of Object.entries({ wheel, ...quick })) {
      const rows = film(y);
      expect(biggestStep(rows), name).toBeLessThan(0.3);
      expect(rows.at(-1)!.v, name).toBe(1);
      // Ten frames after the title comes, a quarter of its light at most is left (the ground is 85% of the night: 1 - 0.85 * 0.88).
      const meets = rows.find((r) => r.y >= NEAREST_TITLE)!.t;
      expect(reaches(rows, 0.88) - meets, name).toBeLessThan(170);
    }
  });

  it("lets no letter of the title be read among the names: the blur is whole before the title comes, and waits for no breath", () => {
    for (const [name, y] of Object.entries({ wheel, slow, ...quick })) {
      for (const r of film(y)) if (r.y >= NEAREST_TITLE) expect(r.blur, `${name}, ${Math.round(r.y)}px down`).toBe(1);
    }
    // A mark over an Arabic letter comes sooner, and meets the blur while it grows.
    expect(blurAt(NEAREST_MARK)).toBeGreaterThan(0.33);
    // It begins from nothing where the ground that covers is whole, since the bar has no blur before (the stylesheet, below).
    expect(blurAt(COVER_OVER)).toBe(0);
    // It grows with the page, a little at a time under a slow hand.
    const steps = film(slow).slice(1).map((r, i, rows) => r.blur - (rows[i - 1]?.blur ?? 0));
    expect(Math.max(...steps)).toBeLessThan(0.05);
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
    for (const [name, y] of Object.entries({ wheel, slow, ...quick })) {
      for (const r of film(y)) if (r.y >= NEAREST_WORD) expect(r.cover, `${name}, ${Math.round(r.y)}px down`).toBe(1);
    }
  });

  it("wears nothing at the top, so what stands behind the bar is not cut: a look, a study's light, the store", () => {
    for (const y of [0, -80]) expect([coverAt(y), fadeAt(y), blurAt(y)]).toEqual([0, 0, 0]);
    expect(aWindow().bar()).toEqual(BARE);
    expect(film((t) => 100 - wheel(t)).at(-1)!.cover).toBe(0);
  });
});

describe("what moves it", () => {
  it("is there at once where the bar first stands, a reload half way down a page", () => {
    const w = aWindow({ y: 600 });
    expect(w.worn).toEqual([WHOLE]);
    expect(w.waiting()).toBe(0);
  });

  it("is whole at once under the phone's open menu, at the top of a page too, and fades out after it", () => {
    const w = aWindow();
    w.drive.menu(true);
    expect(w.bar()).toEqual(WHOLE);
    expect(w.waiting()).toBe(0);
    w.drive.menu(false);
    w.frame();
    expect(w.bar().fade).toBeGreaterThan(0.8);
    for (let i = 0; i < 90; i++) w.frame();
    expect(w.bar()).toEqual(BARE);
    // Opened while the bar is on its way: whole, and nothing left running under the menu.
    w.scroll(20);
    w.frame();
    w.drive.menu(true);
    expect(w.bar()).toEqual(WHOLE);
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
    expect(w.bar()).toEqual(WHOLE);
    w.scroll(0);
    expect(w.bar()).toEqual(BARE);
    expect(w.waiting()).toBe(0);
  });
});

describe("the hook, on a bar that stands in a page", () => {
  /** Something with a style and marks of its own, as the browser gives it. */
  const aThing = () => {
    const [style, marks] = [new Map<string, string>(), new Set<string>()];
    return {
      style: { setProperty: (name: string, value: string) => void (value ? style.set(name, value) : style.delete(name)) },
      toggleAttribute: (name: string, on: boolean) => void (on ? marks.add(name) : marks.delete(name)),
      wears: (name: string) => style.get(name),
      has: (name: string) => marks.has(name),
    };
  };
  let [asked, listening]: [((time: number) => void)[], Set<() => void>] = [[], new Set()];
  const win = {
    scrollY: 0,
    addEventListener: (type: string, fn: () => void) => void (type === "scroll" && listening.add(fn)),
    removeEventListener: (type: string, fn: () => void) => void (type === "scroll" && listening.delete(fn)),
  };
  let time = 0;
  beforeEach(() => {
    [asked, listening, time, win.scrollY, asks.lessMotion] = [[], new Set(), 0, 0, false];
    vi.stubGlobal("window", win);
    vi.stubGlobal("requestAnimationFrame", (step: (time: number) => void) => asked.push(step));
    vi.stubGlobal("cancelAnimationFrame", (id: number) => void (asked[id - 1] = () => {}));
  });
  afterEach(() => {
    react.leave();
    vi.unstubAllGlobals();
  });

  /** The header with its two layers, at a place of the page, and the page's hand on it. */
  function aBar(y = 0) {
    win.scrollY = y;
    const [ground, line] = [aThing(), aThing()];
    const layers: Record<string, unknown> = { "[data-bar-ground]": ground, "[data-bar-line]": line };
    const bar = { ...aThing(), querySelectorAll: (which: string) => which.split(",").map((one) => layers[one.trim()]) };
    const ref = { current: bar as unknown as HTMLElement };
    const draw = (menuOpen: boolean) => react.draw(() => useBarGround(ref, menuOpen));
    draw(false);
    return {
      bar,
      ground,
      line,
      draw,
      scroll(to: number) {
        win.scrollY = to;
        for (const heard of [...listening]) heard();
      },
      frames(n: number) {
        for (let i = 0; i < n; i++) {
          time += 1000 / 60;
          for (const step of asked.splice(0)) step(time);
        }
      },
      wears() {
        // Safari before 18 knows the blur by its older name alone.
        expect(bar.wears("-webkit-backdrop-filter")).toBe(bar.wears("backdrop-filter"));
        return [ground.wears("--bar-in"), line.wears("--bar-in"), ground.wears("--bar-cover"), bar.wears("backdrop-filter"), bar.has("data-bar-covers")];
      },
    };
  }

  it("dresses the bar where it first stands: bare at the top, and whole after a reload half way down", () => {
    expect(aBar().wears()).toEqual(["0.000", "0.000", "0.000", undefined, false]);
    react.leave();
    expect(aBar(600).wears()).toEqual(["1.000", "1.000", "1.000", "blur(8.00px)", true]);
  });

  it("writes each number where the stylesheet reads it, and the blur itself, never by a variable", () => {
    const it = aBar();
    // On its way the ground does not cover yet, and no page's blur is told to come.
    it.scroll(4);
    it.frames(90);
    expect(it.wears()).toEqual(["0.100", "0.100", "0.500", undefined, false]);
    it.scroll(24);
    it.frames(1);
    const [fade, , cover, blur, covers] = it.wears();
    expect(Number(fade)).toBeGreaterThan(0.1);
    expect(Number(fade)).toBeLessThan(0.3);
    expect([cover, blur, covers]).toEqual(["1.000", "blur(4.00px)", true]);
    it.frames(90);
    expect(it.wears()).toEqual(["0.600", "0.600", "1.000", "blur(4.00px)", true]);
    it.scroll(0);
    it.frames(90);
    // No blur of nothing is left behind: it would still make a layer of the bar.
    expect(it.wears()).toEqual(["0.000", "0.000", "0.000", undefined, false]);
  });

  it("is told of the menu each time it opens and closes, and goes on from where it was", () => {
    const it = aBar();
    for (let turn = 0; turn < 2; turn++) {
      it.draw(true);
      expect(it.wears()).toEqual(["1.000", "1.000", "1.000", "blur(8.00px)", true]);
      it.draw(false);
      it.frames(1);
      // It fades from whole: a new driver at each menu would have jumped to bare.
      expect(Number(it.wears()[0])).toBeGreaterThan(0.8);
      it.frames(90);
      expect(it.wears()[0]).toBe("0.000");
    }
    expect(listening.size).toBe(1);
  });

  it("asks at each move whether the reader wants less motion", () => {
    const it = aBar();
    asks.lessMotion = true;
    it.scroll(20);
    expect(it.wears()[0]).toBe("0.500");
    expect(asked).toHaveLength(0);
  });

  it("leaves nothing behind when the bar goes: no ear on the scroll, no frame that still writes", () => {
    const it = aBar();
    it.scroll(300);
    expect(asked).toHaveLength(1);
    react.leave();
    expect(listening.size).toBe(0);
    it.frames(3);
    expect(it.wears()[0]).toBe("0.000");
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
    // The line after the ground, or it lies under it.
    expect(bar.indexOf("data-bar-line")).toBeGreaterThan(bar.indexOf("data-bar-ground"));
    expect(bar).toContain('className={cn("sticky top-0 z-40 border-b border-transparent", pathname === "/prayers/today" && "max-md:hidden")}');
    expect(bar).toContain("const barRef = useRef<HTMLElement>(null);");
    expect(bar).toContain("useBarGround(barRef, open);");
    expect(bar).toMatch(/<header\s+ref=\{barRef\}/);
    expect(bar).not.toContain("useScrolled");
  });

  it("is moved without React drawing it, and without a wait on the scroll", () => {
    expect(hook).toContain('window.addEventListener("scroll", drive.follow, { passive: true });');
    expect(hook).not.toMatch(/useState|setState/);
  });

  it("covers on every page but three: the front page and Today, whose pictures run up under the bar, and the EIKON store, black on every palette", () => {
    expect(rules("[data-bar-ground]").map(([s, b]) => `${s} { ${b.trim()} }`)).toEqual([
      "[data-bar-ground] { opacity: var(--bar-cover, 0); }",
      "html:has(.mist-hero, .eikon-veil-in) [data-bar-ground], " +
        // Today's lies under it but in Light, whose bar is light, and under a new reader's card.
        'html:not([data-reading-mode="parchment"], [data-week-hold]):has(.tf):not(:has(.tf-week > [data-week-slot="asks"])) [data-bar-ground] { opacity: var(--bar-in, 0); }',
    ]);
    expect(rules("[data-bar-line]").map(([s, b]) => `${s} { ${b.trim()} }`)).toEqual(["[data-bar-line] { opacity: var(--bar-in, 0); }"]);
    expect(code("components/marketing/front/FrontOpening.tsx")).toContain('className="mist-hero"');
    // The store's own ground, behind the bar on every palette. In Light the bar went from black to light in one frame.
    expect(code("components/shop/eikon/EikonBoutique.tsx")).toMatch(/className="eikon-veil-in [^"]*\bfixed inset-0 -z-10 bg-\[#0a0a0a\]"/);
  });

  it("is blurred with the ground that covers, over what the hook wrote, and those three keep the hook's, in Safari too", () => {
    const blur = rules("[data-appnav]").filter(([, b]) => /backdrop-filter:/.test(b));
    // A variable in it, and Safari on macOS 14 shows no blur at all (components/nav/useBarGround.ts).
    expect(blur.map(([s, b]) => [s, b.match(/(-webkit-)?backdrop-filter:[^;]*/g)])).toEqual([
      [
        "html:not(:has(.mist-hero, .eikon-veil-in, .tf)) [data-appnav][data-bar-covers], " +
          'html:is([data-reading-mode="parchment"], [data-week-hold], :has(.tf-week > [data-week-slot="asks"])):has(.tf) [data-appnav][data-bar-covers]', [`-webkit-backdrop-filter: blur(${BLUR}px) !important`, `backdrop-filter: blur(${BLUR}px) !important`]],
    ]);
    // Nothing of it moves by itself: the page and the driver say where it stands.
    expect(rules("[data-appnav]").filter(([, b]) => /(?<!view-)transition/.test(b))).toEqual([]);
    // On the bar itself: pictured apart, a layer inside it has no page behind it to blur.
    expect(css).toMatch(/\[data-appnav\]\s*\{\s*view-transition-name: app-nav;/);
    expect(bar).not.toMatch(/backdrop-blur|backdrop-filter/);
  });
});
