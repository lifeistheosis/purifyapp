// The tour on the page (lib/whatsNew/tourDom.ts): what is outlined is held to
// the stage between the page's bar and the tour's, when a page is moved to its
// new thing and when it is left as it came, where the outline stands on a
// card, a row and bare words, the house curve the page moves on, and when a
// stop is waited for or passed over (the owner's note 51 of build 85). Pure
// arithmetic; the measuring itself is walked on the native export.

import { describe, expect, it } from "vitest";

import {
  BARE_OUTSET,
  BARE_RADIUS,
  MIN_SHOWN_PX,
  PAGE_WAIT_MS,
  QUIET_FRAMES,
  QUIET_MS,
  ROUTE_WAIT_MS,
  ROW_INSET,
  ROW_RADIUS,
  STAGE_EDGE,
  STAGE_GAP,
  STILL_AIR,
  cubicBezier,
  houseEase,
  lookVerdict,
  normalizePath,
  planStop,
  ringOf,
  sameBox,
  samePage,
  shownBox,
  stageOf,
  type Box,
  type Looking,
  type PlanInput,
} from "../tourDom";

/** A phone as the walk opens it: 390 by 844, no edges of its own. */
const PHONE = { width: 390, height: 844 };
const NO_INSETS = { top: 0, bottom: 0 };
/** The band under a page's bar (to 60); the tabs have stepped aside. */
const BAND = { top: 60, bottom: 844 };
/** The tour's bar on that phone: 80px, Android's, from the screen's edge, the tab bar's own height. */
const BAR = 80;

const box = (top: number, height: number, left = 13, width = 364): Box => ({ top, left, width, height });

function plan(over: Partial<PlanInput> & { box: Box }) {
  return planStop({
    pinned: false,
    view: PHONE,
    band: BAND,
    insets: NO_INSETS,
    bar: BAR,
    scrollY: 0,
    maxScrollY: 5000,
    ...over,
  });
}

describe("pages", () => {
  it("are one page with or without the export's trailing slash", () => {
    expect(normalizePath("/theology/")).toBe("/theology");
    expect(normalizePath("/theology")).toBe("/theology");
    expect(normalizePath("/")).toBe("/");
    expect(normalizePath("//")).toBe("/");
    expect(normalizePath("/community#pray")).toBe("/community");
    expect(normalizePath("/settings?x=1")).toBe("/settings");
    expect(samePage("/saints/john-chrysostom/", "/saints/john-chrysostom")).toBe(true);
    expect(samePage("/saints", "/saints/john-chrysostom")).toBe(false);
    expect(samePage(null, "/")).toBe(true);
  });
});

describe("the stage: what is outlined stays between the page's bar and the tour's", () => {
  it("ends a gap short of the tour's bar, and never reaches past the page's", () => {
    expect(stageOf(BAND, BAR, PHONE)).toEqual({ top: 60, bottom: 844 - BAR - STAGE_GAP, left: STAGE_EDGE, right: 390 - STAGE_EDGE });
    // A band that ends higher (a bar of the page's own at the foot) ends the stage there.
    expect(stageOf({ top: 60, bottom: 500 }, BAR, PHONE).bottom).toBe(500);
    // A band with no room over the tour's bar: none, never a negative one.
    const none = stageOf({ top: 800, bottom: 844 }, BAR, PHONE);
    expect(none.bottom).toBe(none.top);
  });

  it("outlines only the part of an element on the stage", () => {
    const stage = { top: 96, bottom: 532, left: 4, right: 386 };
    // His photo of build 85: the atlas door ran on under the tab bar.
    expect(shownBox(box(420, 400), stage)).toEqual({ top: 420, left: 13, width: 364, height: 112 });
    expect(shownBox(box(40, 100), stage)).toEqual({ top: 96, left: 13, width: 364, height: 44 });
    expect(shownBox(box(200, 60, 0, 390), stage)).toEqual({ top: 200, left: 4, width: 382, height: 60 });
    // Nothing of it there, or a sliver: nothing is outlined.
    expect(shownBox(box(600, 100), stage)).toBeNull();
    expect(shownBox(box(532 - MIN_SHOWN_PX + 1, 100), stage)).toBeNull();
  });

  it("is the same to the eye within half a pixel", () => {
    const a = box(10, 50);
    expect(sameBox(a, { ...a, top: 10.3 })).toBe(true);
    expect(sameBox(a, { ...a, top: 11 })).toBe(false);
    expect(sameBox(null, null)).toBe(true);
    expect(sameBox(a, null)).toBe(false);
  });
});

describe("a stop, planned before anything moves", () => {
  it("leaves a page as it came when the new thing stands whole on it, wherever that is", () => {
    // "Come with me on Sunday" on Find a parish, 456px down: brought to the middle, the page's own name was cut
    // under its bar (drawn 2026-12-26). It stands whole over the tour's bar, so nothing moves.
    expect(plan({ box: box(456, 104, 21, 348) })).toMatchObject({ scrollTo: 0, shown: box(456, 104, 21, 348) });
    // Your Church, first on its page, close under the bar.
    expect(plan({ box: box(77, 123, 17, 356) })).toMatchObject({ scrollTo: 0, shown: box(77, 123, 17, 356) });
    expect(plan({ box: box(220, 76), scrollY: 400 }).scrollTo).toBe(400);
  });

  it("brings the page to a thing out of sight, or cut by either bar", () => {
    // The rope's tile on Prayers, 689px down: under the tour's bar.
    const rope = plan({ box: box(689, 146, 201, 167) });
    expect(rope.scrollTo).toBeGreaterThan(0);
    expect(rope.shown).toEqual({ ...box(689, 146, 201, 167), top: 689 - rope.scrollTo });
    const { top, bottom } = rope.stage;
    expect(rope.shown!.top - top).toBeGreaterThan(100);
    expect(bottom - (rope.shown!.top + rope.shown!.height)).toBeGreaterThan(100);
    // Whole, but with no air under it or over it.
    const foot = 844 - BAR - STAGE_GAP;
    expect(plan({ box: box(foot - STILL_AIR - 100 + 1, 100) }).scrollTo).toBeGreaterThan(0);
    expect(plan({ box: box(foot - STILL_AIR - 100, 100) }).scrollTo).toBe(0);
    expect(plan({ box: box(60 + STILL_AIR - 1, 100), scrollY: 300 }).scrollTo).toBeLessThan(300);
  });

  it("brings a tall element's top to the stage and outlines only what shows, never under the bars", () => {
    const p = plan({ box: box(900, 1200) });
    const shown = p.shown!;
    expect(shown.top + shown.height).toBe(p.stage.bottom);
    expect(shown.height).toBeLessThan(1200);
    expect(900 - p.scrollTo).toBe(shown.top);
    expect(shown.top).toBeLessThan(BAND.top + 0.2 * (p.stage.bottom - p.stage.top));
  });

  it("cannot scroll past the page's ends, and outlines what that leaves", () => {
    const end = plan({ box: box(700, 124), scrollY: 1463, maxScrollY: 1463 });
    expect(end.scrollTo).toBe(1463);
    expect(end.shown).toEqual({ ...box(700, 124), height: end.stage.bottom - 700 });
    // Near the top of a page at its top: it cannot come lower.
    expect(plan({ box: box(62, 76), scrollY: 0 }).scrollTo).toBe(0);
  });

  it("never moves a page for a thing held in place, and never outlines it under the phone's own edges", () => {
    const held = plan({ box: box(4, 44, 300, 44), pinned: true, band: { top: 0, bottom: 844 }, scrollY: 300 });
    expect(held.scrollTo).toBe(300);
    expect(held.shown).toEqual(box(4, 44, 300, 44));
    const p = plan({ box: box(20, 44, 300, 44), pinned: true, band: { top: 0, bottom: 844 }, insets: { top: 47, bottom: 34 } });
    expect(p.shown).toEqual(box(47, 17, 300, 44));
    expect(plan({ box: box(900, 50), pinned: true }).shown).toBeNull();
  });
});

describe("the outline: the line a new thing wears in its list", () => {
  const view = { width: 390 };

  it("stands on a card's, a tile's or a button's own edge, with its own corners", () => {
    expect(ringOf({ shown: box(456, 104, 21, 348), corners: [20, 20, 20, 20], pad: 18, view })).toEqual({ box: box(456, 104, 21, 348), radius: 20 });
  });

  it("stands a breath inside a row of a card, as Settings' rows wear it", () => {
    // Your Church: the first row of its card, with the card's two upper corners.
    const row = ringOf({ shown: box(77, 123, 17, 356), corners: [22, 22, 0, 0], pad: 16, view });
    expect(row).toEqual({ box: { top: 77 + ROW_INSET, left: 17 + ROW_INSET, width: 356 - 2 * ROW_INSET, height: 123 - 2 * ROW_INSET }, radius: ROW_RADIUS });
    expect(ringOf({ shown: box(77, 123, 17, 356), corners: [0, 0, 0, 0], pad: 16, view }).radius).toBe(ROW_RADIUS);
  });

  it("stands a little outside bare words, and never past the screen's edge", () => {
    const words = ringOf({ shown: box(300, 40, 21, 200), corners: [0, 0, 0, 0], pad: 0, view });
    expect(words).toEqual({ box: { top: 300 - BARE_OUTSET, left: 21 - BARE_OUTSET, width: 200 + 2 * BARE_OUTSET, height: 40 + 2 * BARE_OUTSET }, radius: BARE_RADIUS });
    const wide = ringOf({ shown: box(300, 40, STAGE_EDGE, 390 - 2 * STAGE_EDGE), corners: [0, 0, 0, 0], pad: 0, view });
    expect(wide.box.left).toBe(STAGE_EDGE);
    expect(wide.box.left + wide.box.width).toBe(390 - STAGE_EDGE);
  });
});

describe("the move: the page on the house curve", () => {
  it("is the house curve, cubic-bezier(0.22, 1, 0.36, 1): quick at first, settling slowly", () => {
    expect(houseEase(0)).toBe(0);
    expect(houseEase(1)).toBe(1);
    expect(houseEase(-1)).toBe(0);
    expect(houseEase(2)).toBe(1);
    let last = 0;
    for (let u = 0.05; u <= 1; u += 0.05) {
      const v = houseEase(u);
      expect(v).toBeGreaterThanOrEqual(last);
      last = v;
    }
    // Most of the way there in the first third.
    expect(houseEase(1 / 3)).toBeGreaterThan(0.75);
    // A straight line is a straight line.
    expect(cubicBezier(0.25, 0.25, 0.75, 0.75)(0.4)).toBeCloseTo(0.4, 4);
  });
});

describe("the wait: for the page, not for a clock", () => {
  const base: Looking = { onPage: true, sinceStart: 0, sinceArrived: 0, sinceChange: 0, framesSinceChange: 0, arriving: false };

  it("waits while the stop's page is still on its way, and gives up only when it never comes", () => {
    expect(lookVerdict({ ...base, onPage: false, sinceArrived: null, sinceStart: 4000 })).toBe("wait");
    expect(lookVerdict({ ...base, onPage: false, sinceArrived: null, sinceStart: ROUTE_WAIT_MS })).toBe("missing");
  });

  it("waits while the page is still changing, however long the element takes, up to the page's limit", () => {
    // The old rule passed a stop over 2.5 s after its page came; a page that
    // is still drawing its parts is waited for now.
    const drawing = { ...base, sinceStart: 6000, sinceArrived: 5000, sinceChange: 120, framesSinceChange: 3 };
    expect(lookVerdict(drawing)).toBe("wait");
    expect(lookVerdict({ ...drawing, sinceArrived: PAGE_WAIT_MS })).toBe("missing");
  });

  it("waits while a skeleton stands or the route is still leaving, even when nothing changes", () => {
    const still = { ...base, sinceArrived: 3000, sinceChange: 3000, framesSinceChange: 120 };
    expect(lookVerdict({ ...still, arriving: true })).toBe("wait");
    expect(lookVerdict(still)).toBe("missing");
  });

  it("passes a stop over once its page has settled without it: quiet for long enough, in frames drawn", () => {
    const settled = { ...base, sinceArrived: 1500, sinceChange: QUIET_MS, framesSinceChange: QUIET_FRAMES };
    expect(lookVerdict(settled)).toBe("missing");
    // One long task is not quiet: the time passed, but no frames were drawn.
    expect(lookVerdict({ ...settled, framesSinceChange: 1 })).toBe("wait");
    // Frames drawn, but the page changed a moment ago.
    expect(lookVerdict({ ...settled, sinceChange: QUIET_MS - 1 })).toBe("wait");
  });

  it("treats a stop with no page of its own as already there", () => {
    expect(lookVerdict({ ...base, sinceArrived: 0, sinceChange: 0, framesSinceChange: 0 })).toBe("wait");
    expect(lookVerdict({ ...base, sinceArrived: QUIET_MS, sinceChange: QUIET_MS, framesSinceChange: QUIET_FRAMES })).toBe("missing");
  });
});
