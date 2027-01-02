// A thread while it is read (../thread.ts): what comes, comes at the end, and nothing above it moves. What a reader would
// notice if this broke: the line under their eyes jumping as an answer arrives, their own words gone for a moment after
// they sent them, or a reply they took down standing there again.

import { describe, expect, it } from "vitest";

import { afterRead, asOpened, withOwn } from "../thread";
import { aReply, uuid } from "./drawn";

const r = (n: number, over: Parameters<typeof aReply>[0] = {}) => aReply({ id: uuid(100 + n), ...over });
const ids = (list: readonly { id: string }[]) => list.map((x) => Number(x.id.slice(-3)) - 100);

describe("a thread as it opens", () => {
  const said = [r(1), r(2, { author_clergy: "priest" }), r(3), r(4, { author_clergy: "deacon" })];

  it("has what verified clergy said first in a question, each part in the order it was said", () => {
    expect(ids(asOpened(said, true))).toEqual([2, 4, 1, 3]);
  });

  it("and the order it was said in anywhere else", () => {
    expect(ids(asOpened(said, false))).toEqual([1, 2, 3, 4]);
  });
});

describe("a thread read again while it is open", () => {
  it("keeps what stood in its place and sets what is new at the end, wherever the server has it", () => {
    const shown = [r(2, { author_clergy: "priest" }), r(1)];
    expect(ids(afterRead(shown, [r(4, { author_clergy: "priest" }), r(1), r(2, { author_clergy: "priest" }), r(3)]))).toEqual([2, 1, 4, 3]);
  });

  it("leaves out what is gone", () => {
    expect(ids(afterRead([r(1), r(2), r(3)], [r(1), r(3)]))).toEqual([1, 3]);
    expect(afterRead([r(1)], [])).toEqual([]);
  });

  it("is the very same list when nothing changed, and the same replies but the one that did: no row is drawn for nothing", () => {
    const shown = [r(1), r(2), r(3)];
    expect(afterRead(shown, [r(1), r(2), r(3)])).toBe(shown);
    const next = afterRead(shown, [r(1), r(2, { like_count: 1 }), r(3)]);
    expect(next[1].like_count).toBe(1);
    expect([next[0] === shown[0], next[2] === shown[2]]).toEqual([true, true]);
  });

  it("keeps a reply just sent until a read has it, and lets it go like any other after that", () => {
    const shown = [r(1), r(2)];
    expect(afterRead(shown, [r(1)], new Set([uuid(102)]))).toBe(shown);
    expect(ids(afterRead(shown, [r(1)]))).toEqual([1]);
  });
});

describe("what the reader did to a reply of their own", () => {
  it("stands over a read a moment old: saved words, one taken down, and one that leaves its place", () => {
    const at = "2026-10-02T12:00:00.000Z";
    const out = withOwn([r(1, { body: "Before." }), r(2), r(3)], { [uuid(101)]: { body: "After.", edited_at: at }, [uuid(102)]: { gone: true }, [uuid(103)]: { withdrawn: true } });
    expect(ids(out)).toEqual([1, 3]);
    expect([out[0].body, out[0].edited_at]).toEqual(["After.", at]);
    // Removed by its author, and not a word of it is left to draw.
    expect([out[1].body, out[1].removed_by_author]).toEqual(["", true]);
  });

  it("gives way to a read that has the edit, or a later one from another phone", () => {
    const own = { [uuid(101)]: { body: "After.", edited_at: "2026-10-02T12:00:00.000Z" } };
    // The database writes the same moment another way.
    for (const edited_at of ["2026-10-02T12:00:00+00:00", "2026-10-02T12:05:00+00:00"]) expect(withOwn([r(1, { body: "As read.", edited_at })], own)[0].body).toBe("As read.");
    expect(withOwn([r(1, { body: "As read.", edited_at: "2026-10-02T11:00:00+00:00" })], own)[0].body).toBe("After.");
  });

  it("changes nothing where there is nothing of theirs", () => {
    const shown = [r(1)];
    expect(withOwn(shown, {})).toBe(shown);
    expect(withOwn(shown, { [uuid(109)]: { gone: true } })[0]).toBe(shown[0]);
  });
});
