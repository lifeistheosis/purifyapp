// A small change glided by transform alone (2.0; his note of 2026-11-29 on a chapter walk's
// "Put it in order": "this is a little bit laggy when the things move"). Fails on the code before
// it: the order was pictured whole by movePage, a view transition, on every tap.

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import { GLIDE_EASE, GLIDE_MS, glide } from "@/lib/ui/glide";

type Box = { top: number; height: number };
type Fake = {
  box: Box;
  isConnected: boolean;
  animations: { keyframes: unknown[]; options: unknown }[];
  getBoundingClientRect: () => { top: number; left: number; width: number; height: number };
  getAnimations: () => { cancel: () => void }[];
  animate: (keyframes: unknown[], options: unknown) => { finished: Promise<void> };
  cloneNode: () => Fake;
  removeAttribute: () => void;
  setAttribute: () => void;
  querySelectorAll: () => never[];
  remove: () => void;
  style: Record<string, string>;
};

const appended: Fake[] = [];
/** A stand-in element, as the change reads it. */
const E = (f: Fake) => f as unknown as Element;
function fake(top: number, height: number): Fake {
  const el: Fake = {
    box: { top, height },
    isConnected: true,
    animations: [],
    getBoundingClientRect: () => ({ top: el.box.top, left: 0, width: 300, height: el.box.height }),
    getAnimations: () => [],
    animate(keyframes, options) {
      el.animations.push({ keyframes, options });
      return { finished: Promise.resolve() };
    },
    cloneNode: () => fake(el.box.top, el.box.height),
    removeAttribute: () => undefined,
    setAttribute: () => undefined,
    querySelectorAll: () => [],
    remove: () => undefined,
    style: {},
  };
  return el;
}

function stubPage(motion: "full" | "reduce") {
  appended.length = 0;
  vi.stubGlobal("document", { documentElement: { dataset: { motion } }, body: { appendChild: (c: Fake) => appended.push(c) } });
  vi.stubGlobal("Element", { prototype: { animate: () => undefined } });
  vi.stubGlobal("window", { scrollX: 0, scrollY: 0 });
}

afterEach(() => vi.unstubAllGlobals());

describe("a change glided by transform", () => {
  it("sets each moved part back where it stood and glides it home, on the house curve in the base duration", () => {
    stubPage("full");
    const below = fake(400, 50);
    const still = fake(100, 50);
    glide(() => { below.box.top = 445; }, { moves: [E(below), E(still)] });
    expect(below.animations).toEqual([{ keyframes: [{ transform: "translateY(-45px)" }, { transform: "translateY(0)" }], options: { duration: GLIDE_MS, easing: GLIDE_EASE } }]);
    expect(still.animations).toEqual([]);
    expect([GLIDE_MS, GLIDE_EASE]).toEqual([320, "cubic-bezier(0.22, 1, 0.36, 1)"]);
  });

  it("lets a part that opens down by its clip, from the height it had", () => {
    stubPage("full");
    const list = fake(100, 90);
    glide(() => { list.box.height = 135; }, { moves: [], opens: () => [E(list)] });
    expect(list.animations[0].keyframes).toEqual([{ clipPath: "inset(0 0 45px 0)" }, { clipPath: "inset(0 0 0 0)" }]);
    expect(appended).toEqual([]);
  });

  it("folds away a copy of what leaves and of what empties, never the page itself", () => {
    stubPage("full");
    const pressed = fake(300, 58);
    const hint = fake(500, 120);
    glide(() => { pressed.isConnected = false; hint.box.height = 0; }, { moves: [E(pressed)], opens: () => [E(hint)], leaves: E(pressed) });
    expect(appended).toHaveLength(2);
    const folds = appended.map((c) => (c.animations[0].keyframes as { clipPath: string }[])[1].clipPath).sort();
    expect(folds).toEqual(["inset(0 0 100% 0)", "inset(100% 0 0 0)"]);
    // A part the change took away does not glide.
    expect(pressed.animations).toEqual([]);
  });

  it("makes the change at once, and moves nothing, under reduced motion", () => {
    stubPage("reduce");
    const below = fake(400, 50);
    let made = false;
    glide(() => { made = true; below.box.top = 445; }, { moves: [E(below)], leaves: E(fake(0, 10)) });
    expect(made).toBe(true);
    expect(below.animations).toEqual([]);
    expect(appended).toEqual([]);
  });

  it("takes no picture of the page: no view transition in it", () => {
    const code = readFileSync(join(process.cwd(), "lib/ui/glide.ts"), "utf8");
    expect(code).not.toContain("startViewTransition(");
    expect(code).not.toContain("viewTransitionName");
  });
});
