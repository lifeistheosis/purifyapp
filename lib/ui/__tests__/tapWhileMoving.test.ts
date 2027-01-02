import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { SECOND_HALF_MS, isGiven } from "@/lib/ui/tapWhileMoving";

/**
 * A tap made while the page is still moving is answered (note N57, January 2,
 * 2027; lib/ui/tapWhileMoving.ts). The browser's part is walked by
 * docs/plans/update-notes/system/checks/thru.mjs on a built app.
 */
describe("a tap the moving picture took", () => {
  it("is given to the page once the page is there", () => {
    expect(isGiven(true, 1000)).toBe(true);
    expect(isGiven(true, Number.POSITIVE_INFINITY)).toBe(true);
  });

  it("is not given to the page being left, nor when it is the second half of a double tap", () => {
    expect(isGiven(false, 1000)).toBe(false);
    expect(isGiven(true, SECOND_HALF_MS - 1)).toBe(false);
  });

  it("is listened for where every page switch is wired", () => {
    const wired = readFileSync(join(process.cwd(), "components/nav/RouteTransition.tsx"), "utf8");
    expect(wired).toContain("useEffect(() => answerTapsWhileMoving(), []);");
  });
});
