import { describe, expect, it } from "vitest";

import { ENOUGH, LOW_WINDOW, REST_MOST, heldAt, openBeside, restHeight, wayBack, wayIntoSight } from "@/lib/reader/textInSight";

/**
 * What is read stays in sight while the reader's settings are open (his note
 * 23 of 2026-12-29). The chapter over the sheet is the preview of every
 * change, so it has to be the chapter's words that stand there, and the words
 * a reader is looking at have to stay where they are while their letters grow.
 *
 * What a reader would notice if this broke: the sheet opening over a title
 * and an empty half page; a page that jumps as it opens where the words were
 * in sight already; the verse they were reading gone from the screen after
 * one step of the size.
 */

/** His phone: 964 px high, the sheet 450 of it, the clock and its air 36. */
const OPEN = { top: 36, foot: 514 };
const ROOM = OPEN.foot - OPEN.top;

describe("the page goes to its words as the sheet rises", () => {
  it("is left alone where enough of them stand over the sheet already", () => {
    expect(wayIntoSight({ top: -2000, foot: 9000 }, OPEN)).toBe(0);
    // The chapter's name still in sight, and the words under it fill the share asked for.
    expect(wayIntoSight({ top: OPEN.foot - ROOM * ENOUGH, foot: 9000 }, OPEN)).toBe(0);
  });

  it("goes on to the first words from a chapter's name, and to the top of the open part", () => {
    expect(wayIntoSight({ top: 420, foot: 9000 }, OPEN)).toBe(420 - OPEN.top);
    // Under the sheet, or under the screen's foot: a work's cover and contents stand before its words.
    expect(wayIntoSight({ top: 1800, foot: 9000 }, OPEN)).toBe(1800 - OPEN.top);
  });

  it("goes back to the last words from a chapter's end", () => {
    expect(wayIntoSight({ top: -5000, foot: 120 }, OPEN)).toBe(120 - OPEN.foot);
    expect(wayIntoSight({ top: -5000, foot: -300 }, OPEN)).toBe(-300 - OPEN.foot);
  });

  it("leaves a text shorter than the share where it is, once it is whole in sight, and asks nothing of a page without words", () => {
    expect(wayIntoSight({ top: 60, foot: 140 }, OPEN)).toBe(0);
    expect(wayIntoSight({ top: 0, foot: 0 }, OPEN)).toBe(0);
    // A window so low that the sheet covers it all.
    expect(wayIntoSight({ top: 420, foot: 9000 }, { top: 36, foot: 20 })).toBe(0);
  });

  it("goes to them on a phone on its side too, where the sheet stands beside the page and is as high as the window", () => {
    const beside = openBeside(12, 434, 434);
    expect(beside).toEqual({ top: 12, foot: 434 });
    expect(wayIntoSight({ top: 384, foot: 9000 }, beside)).toBe(384 - 12);
    // Upright the sheet is under it, and only what is over it counts.
    expect(openBeside(36, 450, 964)).toEqual(OPEN);
  });
});

describe("the verse in sight keeps its place while its letters change", () => {
  it("one that begins in sight is held by its first line", () => {
    const held = heldAt({ top: 90, foot: 210 }, 36);
    // Everything over it grew by 300, and it by half.
    expect(wayBack(held, { top: 390, foot: 570 }, 36)).toBe(300);
    expect(wayBack(held, { top: 90, foot: 300 }, 36)).toBe(0);
  });

  it("one that began above is held by how far into it the reader is", () => {
    // Half of it is over the top: half of it is, however tall it grows.
    const held = heldAt({ top: -64, foot: 136 }, 36);
    expect(held).toEqual({ past: 0.5 });
    expect(wayBack(held, { top: -64, foot: 236 }, 36)).toBe(-64 - (36 - 150));
    expect(wayBack(held, { top: 36 - 150, foot: 36 + 150 }, 36)).toBe(0);
  });

  it("gives the page back where it stood: there and back is nothing", () => {
    for (const verse of [{ top: 500, foot: 560 }, { top: -10, foot: 60 }, { top: 36, foot: 36 }]) expect(wayBack(heldAt(verse, 36), verse, 36)).toBeCloseTo(0, 9);
  });
});

describe("how high the sheet stands", () => {
  it("is the foot of what it shows first", () => {
    expect(restHeight(448, 760, 964)).toBe(448);
  });

  it("is never more than its share of the screen, so the page keeps the larger part of what a change is seen in", () => {
    expect(REST_MOST).toBeLessThan(0.6);
    expect(restHeight(700, 900, 640)).toBe(Math.round(640 * REST_MOST));
  });

  it("is the sheet's own height where that is less, and on a phone on its side, where it stands beside the page", () => {
    expect(restHeight(448, 400, 964)).toBe(400);
    expect(restHeight(448, 380, LOW_WINDOW - 1)).toBe(380);
  });
});
