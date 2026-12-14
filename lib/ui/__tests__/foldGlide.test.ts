// Gate 20's motion walk (2026-12-05), 1 Chronicles 1 at a phone's speed: tapping "Before you read" pushed the
// chapter down 64px in one frame (63, 52, 39 and 27px in the first four), because the fold opened by its own
// height on a curve that starts fast, laying the whole chapter out again each frame. Pictured instead, as
// every other question is, the two folds, one in the other, had cross-faded and taken 0.6s before the page
// could follow, with the top bar drawn out of its place (his word, 2026-11-29: "opening the before you read
// and the about this book is buggy"). Now they glide (lib/ui/glide.ts): the chapter changes place once, set
// back by its transform in the same frame, which Chromium reports as no layout shift at all, and glides to
// its place; what the fold lets down is uncovered by its clip, and shut, what it showed folds up into its
// title. Each of these fails on the code before it.

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import { glide } from "@/lib/ui/glide";

const code = (path: string) => readFileSync(join(process.cwd(), path), "utf8");

type Fake = {
  box: { top: number; height: number };
  radius: string;
  isConnected: boolean;
  inside: Fake[];
  animations: { keyframes: { clipPath?: string; transform?: string }[]; id?: string }[];
  running: { id: string; cancelled: boolean; cancel: () => void }[];
  getBoundingClientRect: () => { top: number; left: number; width: number; height: number };
  getAnimations: () => { id: string; cancel: () => void }[];
  animate: (keyframes: { clipPath?: string }[]) => { finished: Promise<void>; id: string };
  cloneNode: () => Fake;
  contains: (other: Fake) => boolean;
  removeAttribute: () => void;
  setAttribute: () => void;
  querySelectorAll: () => never[];
  remove: () => void;
  style: Record<string, string>;
};

const appended: Fake[] = [];
const E = (f: Fake) => f as unknown as Element;
function fake(top: number, height: number, radius = "0px"): Fake {
  const el: Fake = {
    box: { top, height },
    radius,
    isConnected: true,
    inside: [],
    animations: [],
    running: [],
    getBoundingClientRect: () => ({ top: el.box.top, left: 0, width: 348, height: el.box.height }),
    getAnimations: () => el.running,
    animate(keyframes) {
      const a = { keyframes, id: "" };
      el.animations.push(a);
      return Object.assign(a, { finished: Promise.resolve() });
    },
    cloneNode: () => fake(el.box.top, el.box.height, el.radius),
    contains: (other) => other === el || el.inside.includes(other),
    removeAttribute: () => undefined,
    setAttribute: () => undefined,
    querySelectorAll: () => [],
    remove: () => undefined,
    style: {},
  };
  return el;
}

function stubPage() {
  appended.length = 0;
  vi.stubGlobal("document", { documentElement: { dataset: { motion: "full" } }, body: { appendChild: (c: Fake) => appended.push(c) } });
  // A constructor, as the real one is: a failing expect is reported, not thrown through an `instanceof Element`.
  function FakeElement() {}
  FakeElement.prototype.animate = () => undefined;
  vi.stubGlobal("Element", FakeElement);
  vi.stubGlobal("window", { scrollX: 0, scrollY: 0 });
  vi.stubGlobal("getComputedStyle", (el: Fake) => ({ borderBottomLeftRadius: el.radius }));
}

afterEach(() => vi.unstubAllGlobals());

describe("a fold that glides", () => {
  it("is let down by a clip that keeps its rounding, as the chapter under it glides down from where it stood", () => {
    stubPage();
    const fold = fake(254, 50, "18px");
    const chapter = fake(329, 4000);
    glide(() => { fold.box.height = 284; chapter.box.top = 563; }, { moves: [E(chapter)], opens: () => [E(fold)] });
    expect(fold.animations[0].keyframes).toEqual([{ clipPath: "inset(0 0 234px 0 round 18px)" }, { clipPath: "inset(0 0 0 0 round 18px)" }]);
    expect(chapter.animations[0].keyframes).toEqual([{ transform: "translateY(-234px)" }, { transform: "translateY(0)" }]);
    expect(appended).toEqual([]);
  });

  it("shut, folds a copy of what it showed up into the title it keeps, as the chapter glides up under it", () => {
    stubPage();
    const fold = fake(254, 284, "18px");
    const chapter = fake(563, 4000);
    glide(() => { fold.box.height = 50; chapter.box.top = 329; }, { moves: [E(chapter)], opens: () => [E(fold)] });
    expect(appended).toHaveLength(1);
    // Only what goes is shown over the fold: cut at the 50px it keeps, its foot rising 234px to meet them.
    expect(appended[0].animations[0].keyframes).toEqual([
      { clipPath: "inset(50px 0 0 0 round 0 0 18px 18px)" },
      { clipPath: "inset(50px 0 234px 0 round 0 0 18px 18px)" },
    ]);
    expect(chapter.animations[0].keyframes).toEqual([{ transform: "translateY(234px)" }, { transform: "translateY(0)" }]);
    // The fold itself is never clipped shut: its title stands.
    expect(fold.animations).toEqual([]);
  });

  it("folds only the outermost of folds shut inside one another: the inner is in its copy", () => {
    stubPage();
    const outer = fake(254, 900, "18px");
    const inner = fake(540, 614);
    outer.inside.push(inner);
    glide(() => { outer.box.height = 334; inner.box.height = 48; }, { moves: [], opens: () => [E(inner), E(outer)] });
    expect(appended).toHaveLength(1);
    expect(appended[0].animations[0].keyframes[1]).toEqual({ clipPath: "inset(334px 0 566px 0 round 0 0 18px 18px)" });
  });

  it("ends a clip still letting it down before it is shut, so the title it keeps is never cut", () => {
    stubPage();
    const fold = fake(254, 284, "18px");
    const clip = { id: "glide-clip", cancelled: false, cancel: () => { clip.cancelled = true; } };
    const other = { id: "", cancelled: false, cancel: () => { other.cancelled = true; } };
    fold.running.push(clip, other);
    glide(() => { fold.box.height = 50; }, { moves: [], opens: () => [E(fold)] });
    expect(clip.cancelled).toBe(true);
    expect(other.cancelled).toBe(false);
  });
});

describe("a chapter's Before you read and About this book", () => {
  it("glide, and are neither pictured nor left out of the in-page move", () => {
    const screen = code("components/bible/ChapterScreen.tsx");
    expect(screen).toContain('<details className="page-open-after group/intro mb-6 rounded-[18px] border border-paper/10 bg-paper/[0.03]" data-fold-glide="" data-before-you-read="">');
    expect(screen).toContain('<details className="group/about border-t border-paper/[0.08]" data-fold-glide="">');
    expect(screen).not.toMatch(/intro-fold|data-in-page-still/);
  });

  it("are glided by the question listener, before anything left alone, never by a picture", () => {
    const move = code("lib/ui/inPageMove.ts");
    const onClick = move.slice(move.indexOf("export function moveQuestions("));
    const gliding = onClick.indexOf("details.hasAttribute(FOLD_GLIDE_ATTR)");
    expect(gliding).toBeGreaterThan(0);
    expect(gliding).toBeLessThan(onClick.indexOf("details.closest(`[${STILL_ATTR}]`)"));
    expect(onClick.slice(gliding, gliding + 400)).toMatch(/if \(!canGlide\(\) \|\| moving\) return;\s+m\.preventDefault\(\);\s+foldGlide\(/);
    const fold = move.slice(move.indexOf("export function foldGlide("), move.indexOf("export function moveQuestions("));
    expect(fold).toContain("{ moves: partsAfter(d), opens: () => folds }");
    expect(fold).not.toMatch(/movePage|startViewTransition/);
  });

  it("no longer fold by their own height, frame by frame", () => {
    expect(code("app/globals.css")).not.toMatch(/intro-fold|::details-content\s*\{[^}]*block-size/);
  });
});
