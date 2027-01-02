// The Library's new books stay on their shelf while the app is open (January 2027): each stopped being new the moment it had
// been seen, so the shelf emptied while the reader was in one of its books, and Back brought them to another place.

import fs from "node:fs";
import path from "node:path";

import { beforeEach, describe, expect, it } from "vitest";

import { arrivals, closeForTests } from "@/lib/reading/arrivals";

describe("the shelf of what is new", () => {
  beforeEach(closeForTests);

  it("keeps a book that has been seen, in its place", () => {
    expect(arrivals(["mark", "luke", "moses"])).toEqual(["mark", "luke", "moses"]);
    expect(arrivals(["moses"])).toEqual(["mark", "luke", "moses"]);
    // Before the marks have been read on coming back, too: the page is as tall at once.
    expect(arrivals([])).toEqual(["mark", "luke", "moses"]);
  });

  it("takes in one that has become new since, after the others", () => {
    arrivals(["mark"]);
    expect(arrivals(["amos", "mark"])).toEqual(["mark", "amos"]);
  });

  it("is empty for a reader with nothing new, and at the next opening of the app", () => {
    expect(arrivals([])).toEqual([]);
    arrivals(["mark"]);
    closeForTests();
    expect(arrivals([])).toEqual([]);
  });

  it("is what the room draws", () => {
    const src = fs.readFileSync(path.join(process.cwd(), "components/reading/ReadingRoom.tsx"), "utf8");
    expect(src).toContain("return arrivals(now).flatMap((key) => cards.get(key) ?? []);");
  });
});
