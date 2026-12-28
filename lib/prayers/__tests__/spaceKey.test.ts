// Space on a computer's prayer pages (his note 2 of 2026-12-23): it begins a prayer, each press glides to the next part,
// and Shift and Space goes back; in a field or on a button it does its own job. What a reader would notice if this broke:
// a press that carries them past words they have not seen, a rule that never comes to its end, or a page that moves while
// they type a name or press Save. On a built website: scripts/space-walk.mjs.

import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

import { spaceIsThePages, spaceMove, type SpaceLine, type SpaceMove } from "@/lib/prayers/spaceKey";
import { HAIR_PX, LIT_AT, placeIn, shiftToReadingPlace } from "@/lib/ui/readingPlace";

const read = (rel: string) => fs.readFileSync(path.join(process.cwd(), rel), "utf8");

const HEIGHT = 800;
const BAND = { top: 64, bottom: HEIGHT };
const HEAD = 600;

/** A rule as the page lays it out: each prayer's name and room, then its lines, then the end and the room under it. */
function rule(prayers: Record<string, number[]>) {
  let y = HEAD;
  const lines: SpaceLine[] = [];
  for (const [step, heights] of Object.entries(prayers)) {
    y += 90;
    for (const h of heights) {
      lines.push({ top: y, bottom: y + h, step });
      y += h + 10;
    }
  }
  const end = y + 16;
  return { lines, end, foot: end + 0.62 * HEIGHT + 400 - HEIGHT };
}

/** Where a move takes the page, as the hook sends it. */
function goes(page: ReturnType<typeof rule>, move: SpaceMove): number {
  const set = (top: number) => Math.min(page.foot, Math.max(0, top - (placeIn(BAND, LIT_AT) - HAIR_PX)));
  switch (move.to) {
    case "head":
      return 0;
    case "end":
      return Math.min(page.foot, shiftToReadingPlace(BAND, { top: page.end, bottom: page.end + 240 }, "place"));
    case "part":
      return set(page.lines.find((l) => l.step === move.step)!.top);
    case "line":
      return set(page.lines[move.line].top);
    case "within":
      return set(page.lines[move.line].top + move.into);
  }
}

function walk(page: ReturnType<typeof rule>, back = false, from = 0) {
  const rests: { y: number; move: SpaceMove }[] = [];
  let y = from;
  for (let i = 0; i < 200; i++) {
    const move = spaceMove({ ...page, band: BAND, y, back });
    if (!move) return { rests, y };
    y = goes(page, move);
    rests.push({ y, move });
  }
  throw new Error("it never comes to rest");
}

const MORNING = rule({ sign: [36], king: [36, 36, 72, 36], trisagion: [36, 36, 36], psalm: Array.from({ length: 40 }, () => 36), creed: Array.from({ length: 22 }, () => 54), dismissal: [36, 72] });

describe("what a press of Space does", () => {
  it("begins the prayer, then goes on to each part in turn, and ends at the end of the rule", () => {
    const { rests } = walk(MORNING);
    expect(rests[0].move).toEqual({ to: "part", step: "sign" });
    const parts = rests.flatMap((r) => (r.move.to === "part" ? [r.move.step] : []));
    expect(parts).toEqual(["sign", "king", "trisagion", "psalm", "creed", "dismissal"]);
    expect(rests.at(-1)!.move).toEqual({ to: "end" });
    // Always down the page.
    expect(rests.every((r, i) => i === 0 || r.y > rests[i - 1].y)).toBe(true);
  });

  it("never carries a reader past words they have not seen", () => {
    const { rests } = walk(MORNING);
    for (const line of MORNING.lines) {
      expect(rests.some((r) => line.top >= r.y + BAND.top && line.bottom <= r.y + BAND.bottom + 1)).toBe(true);
    }
    // A prayer that fits is one press; one longer than the screen takes as many as it needs.
    expect(rests.filter((r) => r.move.to === "line").length).toBeGreaterThan(2);
  });

  it("goes down through one line taller than the screen, a screen at a time", () => {
    const page = rule({ ikos: [1500], last: [36] });
    const { rests } = walk(page);
    expect(rests.map((r) => r.move.to)).toEqual(["part", "within", "within", "within", "within", "part", "end"]);
    const seen = rests.map((r) => r.y + BAND.bottom);
    // Each rest begins no lower than the one before it ended: nothing falls between two presses.
    rests.slice(1, 5).forEach((r, i) => expect(r.y + placeIn(BAND, LIT_AT)).toBeLessThan(seen[i]));
  });

  it("past the end is the browser's own again", () => {
    const { y } = walk(MORNING);
    expect(spaceMove({ ...MORNING, band: BAND, y, back: false })).toBeNull();
    expect(spaceMove({ lines: [], end: null, foot: 0, band: BAND, y: 0, back: false })).toBeNull();
  });

  it("goes back with Shift: to the beginning of this prayer, then to the one before, then to the head", () => {
    const { rests } = walk(MORNING, true, walk(MORNING).y);
    expect(rests.map((r) => (r.move.to === "part" ? r.move.step : r.move.to))).toEqual(["dismissal", "creed", "psalm", "trisagion", "king", "sign", "head"]);
    expect(rests.at(-1)!.y).toBe(0);
    const middleOfPsalm = MORNING.lines.find((l) => l.step === "psalm")!.top + 500;
    expect(spaceMove({ ...MORNING, band: BAND, y: middleOfPsalm, back: true })).toEqual({ to: "part", step: "psalm" });
    expect(spaceMove({ ...MORNING, band: BAND, y: 0, back: true })).toBeNull();
  });

  it("goes on from wherever the reader has scrolled to", () => {
    const king = MORNING.lines.find((l) => l.step === "king")!;
    expect(spaceMove({ ...MORNING, band: BAND, y: king.top - 300, back: false })).toEqual({ to: "part", step: "trisagion" });
  });
});

describe("whose press it is", () => {
  /** An element as `closest` sees it: it answers for what it is, and for what it stands in. */
  const el = (...is: string[]) => ({ closest: (selector: string) => (selector.split(", ").some((s) => is.includes(s)) ? {} : null) });

  it("is a field's, a button's or a window's where the reader stands in one", () => {
    for (const own of ["input", "textarea", "select", "button", "a[href]", "summary", "audio", '[contenteditable]:not([contenteditable="false"])', '[role="tab"]', '[role="dialog"]']) {
      expect(spaceIsThePages(el(own)), own).toBe(false);
    }
  });

  it("is the prayer's own in the screen it stands in, and in no other window (2.1, note 83)", () => {
    const own = {} as Element;
    const inside = { closest: (selector: string) => (selector.split(", ").includes('[role="dialog"]') ? own : null) };
    expect(spaceIsThePages(inside, own)).toBe(true);
    expect(spaceIsThePages(inside, {} as Element)).toBe(false);
    expect(spaceIsThePages(inside)).toBe(false);
    // A button in it is still a button.
    expect(spaceIsThePages(el("button"), own)).toBe(false);
  });

  it("is the page's everywhere else, a prayer's name that was given the focus included", () => {
    expect(spaceIsThePages(null)).toBe(true);
    expect(spaceIsThePages(el("body"))).toBe(true);
    expect(spaceIsThePages(el("h2"))).toBe(true);
  });
});

describe("the prayer pages", () => {
  const hook = read("components/prayers/service/useSpaceKey.ts");

  it("hear it, all of them: every rule is read in the one reader", () => {
    expect(read("components/prayers/PrayerRuleReader.tsx")).toMatch(/\n {2}useSpaceKey\(article, page\);/);
    // And in its own screen, only while it is open (2.1, note 83).
    expect(read("components/prayers/screen/PrayerScreen.tsx")).toMatch(/\n {2}useSpaceKey\(article, up \? scroll : null\);/);
  });

  it("move as Begin moves them, with no glide where motion is off, and never run on under a key held down", () => {
    expect(hook).toMatch(/goToPrayer\(move\.step, \{ scroll \}\)/);
    expect(hook).toMatch(/goToReadingPlace\(end, \{ align: "place", scroll \}\)/);
    expect(hook).toMatch(/scroll\.go\(0, scrollBehavior\(\)\)/);
    expect(hook).not.toMatch(/behavior: "smooth"/);
    expect(hook).toMatch(/if \(e\.repeat\) return;/);
    // The reader's own hand (a wheel, a press, Home) lets go of where the last glide was going.
    expect(hook).toMatch(/if \(e\.key !== " " && scrollsPage\(e\.key, .*\)\) letGo\(\);/);
    // An open window takes the press, but the one that holds the words: the prayer's own screen (2.1, note 83).
    expect(hook).toMatch(/\[aria-modal="true"\]/);
    expect(hook).toMatch(/\.some\(\(open\) => !words \|\| !open\.contains\(words\)\)/);
    expect(hook).toMatch(/e\.ctrlKey \|\| e\.metaKey \|\| e\.altKey/);
  });

  // The name the page comes to is given the focus, for a screen reader. It is a heading, never a button: the keyboard's
  // ring round it read as a white box round every prayer's name.
  it("draw no ring round the name they come to", () => {
    const css = read("app/globals.css");
    const ring = css.search(/^\*:focus-visible \{/m);
    const none = css.search(/^:is\(h1, h2, h3, h4\)\[tabindex="-1"\]:focus-visible \{\n outline: none;/m);
    expect(ring).toBeGreaterThan(-1);
    expect(none).toBeGreaterThan(ring);
    expect(read("components/prayers/service/PrayerStep.tsx")).toMatch(/<h2\n\s+id=\{`\$\{prayer\.id\}-title`\}\n\s+tabIndex=\{-1\}/);
  });
});
