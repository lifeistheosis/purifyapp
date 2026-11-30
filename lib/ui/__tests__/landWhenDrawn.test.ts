// A verse searched for while reading in a downloaded Bible lands on the verse
// (2.0, his report of 2026-11-30: "when you search up a verse on the Bible
// section, it actually doesn't lead you down to the verse as it used to do").
// The downloaded Bible's words come after the page and take the place of the
// English it was drawn with, so the landing found no verse, or a line that was
// taken away. Each case fails on the code before the mend.
import fs from "node:fs";
import path from "node:path";

import { describe, expect, it, vi } from "vitest";

import { LINE_WAIT_MS, landWhenDrawn, type DrawnWatch } from "../readingPlace";

const read = (p: string) => fs.readFileSync(path.join(process.cwd(), p), "utf8");

type Line = { isConnected: boolean };

/** A page whose lines, hand and clock the case moves itself. */
function fakePage() {
  const heard = { changed: null as null | (() => void), moved: null as null | (() => void), done: null as null | (() => void), waitMs: 0, stopped: 0 };
  const page: DrawnWatch = {
    watch: (changed) => {
      heard.changed = changed;
      return () => (heard.stopped += 1);
    },
    hand: (moved) => {
      heard.moved = moved;
      return () => (heard.stopped += 1);
    },
    wait: (done, ms) => {
      heard.done = done;
      heard.waitMs = ms;
      return () => (heard.stopped += 1);
    },
  };
  return { page, heard };
}

describe("landing on a verse drawn after the page", () => {
  it("lands when the verse is drawn, having found none at arrival", () => {
    const { page, heard } = fakePage();
    let verse: Line | null = null;
    const again = vi.fn();
    landWhenDrawn(() => verse as unknown as Element, () => null, again, { page });
    heard.changed!(); // the downloaded book still loading: nothing to land on
    expect(again).not.toHaveBeenCalled();
    verse = { isConnected: true };
    heard.changed!();
    expect(again).toHaveBeenCalledTimes(1);
  });

  it("lands again when the line landed on is taken away and the verse drawn anew (the English, then the downloaded Bible)", () => {
    const { page, heard } = fakePage();
    const english: Line = { isConnected: true };
    let landed: Line | null = english;
    let verse: Line | null = english;
    const again = vi.fn(() => (landed = verse));
    landWhenDrawn(() => verse as unknown as Element, () => landed as unknown as Element, again, { page });
    heard.changed!(); // other lines changed; the verse landed on still stands
    expect(again).not.toHaveBeenCalled();
    english.isConnected = false;
    verse = null;
    heard.changed!(); // taken away, the new words not yet drawn
    expect(again).not.toHaveBeenCalled();
    verse = { isConnected: true };
    heard.changed!();
    expect(again).toHaveBeenCalledTimes(1);
    heard.changed!(); // landed on the new line: nothing more to do
    expect(again).toHaveBeenCalledTimes(1);
  });

  it("never fights a hand: the reader's first touch, wheel or key ends the wait", () => {
    const { page, heard } = fakePage();
    let verse: Line | null = null;
    const again = vi.fn();
    landWhenDrawn(() => verse as unknown as Element, () => null, again, { page });
    heard.moved!();
    expect(heard.stopped).toBe(3);
    verse = { isConnected: true };
    heard.changed!();
    expect(again).not.toHaveBeenCalled();
  });

  it("waits a few seconds at most, and stops when told (the page left)", () => {
    const first = fakePage();
    landWhenDrawn(() => null, () => null, vi.fn(), { page: first.page });
    expect(first.heard.waitMs).toBe(LINE_WAIT_MS);
    expect(LINE_WAIT_MS).toBeLessThanOrEqual(10000);
    first.heard.done!();
    expect(first.heard.stopped).toBe(3);

    const second = fakePage();
    const again = vi.fn();
    const stop = landWhenDrawn(() => ({ isConnected: true }) as unknown as Element, () => null, again, { page: second.page });
    stop();
    stop();
    expect(second.heard.stopped).toBe(3);
    second.heard.changed!();
    expect(again).not.toHaveBeenCalled();
  });

  it("the chapter's verse landing waits for its verse, and stops with the page", () => {
    const src = read("components/bible/VerseFocusFlash.tsx");
    expect(src).toMatch(/stopWaiting = landWhenDrawn\(\s*\(\) => document\.getElementById\(`v\$\{from\}`\),\s*\(\) => landedOn,/);
    expect(src).toMatch(/if \(!head\) return;\s*landedOn = head;/);
    expect(src).toMatch(/return \(\) => \{\s*live = false;\s*stopWaiting\?\.\(\);/);
  });
});
