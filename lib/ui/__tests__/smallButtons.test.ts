import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

/**
 * A small button (`ui-quiet ui-small`, app/pieces.css) is 36 to the eye, and `hit-44` gives the finger the rest. Five on
 * Security stood without it until January 2, 2027. A `<span>` in the same dress is the mark on a card that opens as a whole:
 * the finger has the card. The day's timeline on Prayers keeps that mark's dress in a constant.
 */
const MARKS = ["components/prayers/DayTimeline.tsx"];

const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path) : path.endsWith(".tsx") ? [path] : [];
  });

describe("a small button", () => {
  it("is 44 to the finger, wherever it stands", () => {
    const without = ["components", "app"].flatMap(files).flatMap((file) =>
      readFileSync(file, "utf8")
        .split("\n")
        .filter((line) => line.includes("ui-small") && !line.includes("hit-44") && !line.includes("<span "))
        .map(() => file),
    );
    expect(without).toEqual(MARKS);
  });
});
