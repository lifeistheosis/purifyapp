import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

/**
 * Gate 20, the motion walk at CPU 4x as a new reader with the app's motion on,
 * 2026-12-05: the jumps it found after Before you read (whose case is
 * lib/ui/__tests__/foldGlide.test.ts), and one finding that was the walk's own.
 * The walk on the export measures them; this holds each mend in the code, so
 * the next edit to one of these files cannot put its finding back before a walk
 * is run. Each case fails on the code the gate walked (ee1823a2).
 *
 * What a reader would notice if this broke:
 * - Chants: a tradition chosen (Greek, Serbian, Arabic, Contemporary) shoved
 *   the rows under the chips 64 to 255px in one frame.
 * - A chant's words: Both, on Agni Parthene, pushed the English under the line
 *   being sung 33px down in one frame.
 * - Fasting: a day opened (Today, the Nativity Fast) began its switch's slide
 *   at the tap and was first drawn some way along it on a busy phone, the days
 *   under it 29px down in one frame (a probe at the walk's pace: 40px of 67).
 * - Community's "2 replies" on the 1.9 post was smooth (the waiting rows let
 *   down over five frames, then the replies cross-fade in), and the walk failed
 *   it as a cut: what the first move carried was under the tab bar once the
 *   replies had landed, and the walk looked for it only in the last screen.
 * - What's new: Collapse all shut December, and the months under it rose 140px
 *   in one frame (part 8 of the walk).
 * - Job 1's Put it in order: the first moment placed set the moments' own box
 *   79px down in one frame. The box paints nothing and the moments held still
 *   by their glides, so a reader saw no jump; the browser counted one, and the
 *   box now glides with them (Chromium, 2026-12-05: one layout shift, the box
 *   alone, before; none after, the moments moving as they did).
 */

const ROOT = process.cwd();
/** The code without its comments, so a note is not read as the code. */
const code = (rel: string) =>
  fs
    .readFileSync(path.join(ROOT, rel), "utf8")
    .replace(/\r\n/g, "\n")
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, "")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "");

describe("a chant language chosen moves as a tab does (Gate 20, Chants; a list in a sheet since 2.2)", () => {
  const src = code("components/chants/ChantsHome.tsx");
  const list = code("components/chants/ChantLanguages.tsx");

  it("sets the language inside an in-page move, the icons on the wall gliding to their places", () => {
    expect(src).toContain('import { movePage } from "@/lib/ui/inPageMove";');
    expect(src).toMatch(/movePage\(\(\) => setLanguage\(next\), \{ glides: /);
    expect(src.match(/setLanguage\(/g)).toHaveLength(1);
  });

  it("moves once the list has gone down, so the page is seen to change", () => {
    expect(src).toMatch(/onChoose=\{chooseLanguage\}/);
    expect(list).toContain("<WhenGone");
  });
});

describe("a chant's words view chosen moves as a tab does (Gate 20, Agni Parthene's Both)", () => {
  const src = code("components/chants/ChantWords.tsx");
  const at = src.indexOf("export function WordsViewSwitch(");
  // To the brace that closes the function at the start of a line (its props close with "}: {" and "}) {").
  const view = src.slice(at, src.indexOf("\n}\n", at) + 2);

  it("sets the view inside an in-page move, by a tap and by the arrow keys", () => {
    expect(at).toBeGreaterThanOrEqual(0);
    expect(view).toMatch(/const choose = \(next: WordsView\) => movePage\(\(\) => setWordsPrefs\(\{ view: next \}\)\);/);
    expect(view).toContain("choose(WORDS_VIEWS[next]);");
    expect(view).toContain("onClick={() => choose(id)}");
  });

  it("leaves no way of setting it at once", () => {
    expect(view).not.toMatch(/onClick=\{\(\) => setWordsPrefs\(/);
    expect(view.match(/setWordsPrefs\(/g)?.length).toBe(1);
  });
});

describe("a fasting day's switch is let down as a change inside the page (Gate 20, Fasting)", () => {
  const src = code("components/fasting/FastingTrackerClient.tsx");

  // From 2.1 (round 12, 16) the days are marks, and the day a tap opens stands under them, one at a time.
  it("opens and shuts the day inside an in-page move, the day's panel named as what grows", () => {
    expect(src).toContain('import { movePage } from "@/lib/ui/inPageMove";');
    expect(src).toMatch(/movePage\(\s*\(\) => \{\s*if \(openDay === key\) setOpenDay\(null\);[\s\S]*?\},\s*\{ grows: \[panel\.current\] \},\s*\);/);
    expect(src).not.toMatch(/onClick=\{\(\) => setOpenDay\(/);
  });

  it("stands its own height transition down while the move pictures it", () => {
    expect(src).toMatch(/id=\{`\$\{ids\}-day`\}\s*inert=\{!openDay\}\s*className=\{cn\("grid [^"]*\[:root\[data-in-page\]_&\]:transition-none/);
  });
});

describe("What's new's Expand all and Collapse all move as one month's tap does (Gate 20, part 8)", () => {
  const src = code("components/whats-new/ChangelogControls.tsx");

  it("opens or shuts every release inside an in-page move, the outermost named as what grows", () => {
    expect(src).toContain('import { movePage } from "@/lib/ui/inPageMove";');
    expect(src).toContain("const changing = [...root.querySelectorAll(\"details\")].filter((d) => d.open !== open);");
    expect(src).toContain("const outer = changing.filter((d) => !changing.some((o) => o !== d && o.contains(d)));");
    expect(src).toMatch(/movePage\(\s*\(\) => \{\s*for \(const d of changing\) d\.open = open;\s*\},\s*\{ grows: outer\.slice\(0, 2\) \},\s*\);/);
  });

  it("leaves no way of setting them at once", () => {
    expect(src).not.toContain('setAttribute("open"');
    expect(src).not.toContain('removeAttribute("open"');
  });
});

describe("a chapter walk's moments glide with their own box (Gate 20, Job 1's Put it in order)", () => {
  const src = code("components/walkthrough/Synthesis.tsx");

  it("glides the moments' box first, then the moments left and what follows", () => {
    expect(src).toContain("moves: [poolRef.current, ...left, ...partsAfter(poolRef.current)],");
  });
});

describe("the motion walk follows a move to where it rests (Gate 20, Community's \"2 replies\")", () => {
  const src = code("scripts/gate/frames.mjs");

  it("finds where the move a step began comes to rest", () => {
    expect(src).toMatch(/function restAfter\(frames, px, mask, i, end\) \{/);
    expect(src).toContain("if (frames[k + 1].t - frames[k].t >= REST_GAP_MS) return { at: k, gap: true };");
  });

  it("judges a step there only when it is not a glide to the screen after, and strictly", () => {
    expect(src).toContain("if (v.glide || v.unsure || !px) return v;");
    expect(src).toMatch(/const again = await judge\(await luma\(r\.at\), r\.at, [^\n]*\{ strict: true, heldAfter: r\.gap \}\);/);
    expect(src).toContain("return again.glide || again.unsure ? again : v;");
  });

  it("is proved by its self-test both ways: two moves glided pass, the first made at once fails", () => {
    expect(src).toContain('"feedtworest", "on", [], { glide: true }]');
    expect(src).toContain('"feedtworestland", "on", ["cut", "jump"]]');
  });
});
