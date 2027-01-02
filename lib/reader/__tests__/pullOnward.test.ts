// A reader's report, 2026-11-30 (Android 1.9): "immediately after I release my
// finger, the page automatically jumps back to the top". The page was turning
// to the next chapter at the end of every swipe that reached an end. The turn
// asks now for a pull begun with the page at its end (lib/reader/pullOnward.ts).

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { CARRY_ON_PX, END_PX, FINGER_END_PX, GO_BACK_PX, NEW_WHEEL_GAP_MS, newPullState, noteEnd, noteKey, noteTouchEnd, noteTouchMove, noteTouchStart, noteWheel, PULL_UP_PX, pullingOnward, stillHeld } from "../pullOnward";

/** A page 3000 px long, `left` px from its end. */
const stands = (s: ReturnType<typeof newPullState>, left: number, now: number) => noteEnd(s, left, 3000 - left, now);
/** A page resting at its end since a second ago. */
const atItsEnd = (left = 0) => {
  const s = newPullState();
  stands(s, left, 1000);
  return s;
};

describe("the pull onward", () => {
  it("does not turn the page for a swipe that runs out at the end (the reported jump)", () => {
    const s = newPullState();
    stands(s, 400, 0);
    noteTouchStart(s, 0, 800);
    noteTouchMove(s, 100, 500);
    stands(s, 100, 100);
    noteTouchEnd(s);
    stands(s, 0, 300); // the swipe's fling reaches the end
    expect(pullingOnward(s, 400)).toBe(false);
    expect(pullingOnward(s, 900)).toBe(false);
  });

  it("does not turn it however far past the end that swipe ran, once it lifts", () => {
    const s = newPullState();
    stands(s, 200, 0);
    noteTouchStart(s, 0, 900);
    noteTouchMove(s, 330, 200);
    stands(s, 0, 330);
    expect(pullingOnward(s, 330)).toBe(true); // while it is down it may yet be held
    noteTouchEnd(s);
    expect(pullingOnward(s, 340)).toBe(false);
    expect(stillHeld(s)).toBe(false);
  });

  it("turns it for a pull that begins with the page resting at its end", () => {
    const s = atItsEnd();
    noteTouchStart(s, 2000, 760); // a new finger, at the end
    noteTouchMove(s, 2050, 760 - PULL_UP_PX);
    expect(pullingOnward(s, 2100)).toBe(true);
    // ...and not once the gesture is long over.
    expect(pullingOnward(s, 2050 + 1600)).toBe(false);
  });

  // Ven on Android 121, 2026-12-28: "when you scroll all the way down it doesnt go to the next section".
  it("holds on through a thumb's roll, and the 15 to 22 px the page drifts with it", () => {
    const s = atItsEnd();
    noteTouchStart(s, 2000, 760);
    noteTouchMove(s, 2130, 470);
    expect(pullingOnward(s, 2130)).toBe(true);
    noteTouchMove(s, 2160, 478);
    noteTouchEnd(s);
    stands(s, 22, 2300);
    expect(stillHeld(s)).toBe(true);
  });

  it("counts the next pull too, begun where that roll left the page", () => {
    const s = atItsEnd(22);
    noteTouchStart(s, 2000, 760);
    noteTouchMove(s, 2060, 600);
    expect(pullingOnward(s, 2060)).toBe(true);
    // Its end is a place, and it has an edge.
    const far = atItsEnd(FINGER_END_PX + 1);
    noteTouchStart(far, 2000, 760);
    noteTouchMove(far, 2060, 600);
    expect(pullingOnward(far, 2060)).toBe(false);
  });

  it("never turns the page for a finger that draws it back up, or only rests", () => {
    const s = atItsEnd();
    noteTouchStart(s, 2000, 500);
    noteTouchMove(s, 2300, 540);
    stands(s, 40, 2300);
    expect(pullingOnward(s, 2310)).toBe(false);
    const rests = atItsEnd();
    noteTouchStart(rests, 2000, 500);
    noteTouchMove(rests, 2100, 500 - PULL_UP_PX + 1);
    expect(pullingOnward(rests, 2110)).toBe(false);
  });

  it("is called off by a finger that goes back, and taken up again by one that goes on", () => {
    const s = atItsEnd();
    noteTouchStart(s, 2000, 700);
    noteTouchMove(s, 2200, 420);
    expect(stillHeld(s)).toBe(true);
    noteTouchMove(s, 2250, 420 + GO_BACK_PX);
    expect(stillHeld(s)).toBe(true);
    noteTouchMove(s, 2260, 420 + GO_BACK_PX + 1);
    expect(stillHeld(s)).toBe(false);
    expect(pullingOnward(s, 2260)).toBe(false);
    noteTouchMove(s, 2400, 420);
    expect(pullingOnward(s, 2400)).toBe(true);
  });

  it("is not called off by another finger laid down while the end is held", () => {
    const s = atItsEnd();
    noteTouchStart(s, 2000, 700);
    noteTouchMove(s, 2080, 400);
    noteTouchEnd(s);
    noteTouchStart(s, 2300, 700);
    expect(stillHeld(s)).toBe(true);
  });

  it("goes on with one long drag: held 120 px past the end, and only while it is held", () => {
    const s = newPullState();
    stands(s, 200, 0);
    noteTouchStart(s, 10, 860);
    noteTouchMove(s, 500, 660);
    stands(s, 0, 500); // 200 px up, and the page came to its end with it
    expect(pullingOnward(s, 500)).toBe(false);
    noteTouchMove(s, 600, 660 - CARRY_ON_PX + 1);
    expect(pullingOnward(s, 600)).toBe(false);
    noteTouchMove(s, 610, 660 - CARRY_ON_PX);
    expect(pullingOnward(s, 610)).toBe(true);
    expect(stillHeld(s)).toBe(true);
    noteTouchEnd(s);
    expect(stillHeld(s)).toBe(false);
  });

  it("forgets the end once the page leaves it", () => {
    const s = newPullState();
    stands(s, 0, 100);
    stands(s, 300, 200);
    noteTouchStart(s, 300, 700);
    noteTouchMove(s, 310, 600);
    expect(pullingOnward(s, 320)).toBe(false);
    noteKey(s, 330);
    expect(pullingOnward(s, 340)).toBe(false);
  });

  it("takes a trackpad's glide as one gesture, and a new turn of the wheel at the end as a pull", () => {
    const s = newPullState();
    for (let t = 0; t <= 600; t += 50) noteWheel(s, t); // one glide
    stands(s, 0, 400); // it reaches the end mid-glide
    expect(pullingOnward(s, 620)).toBe(false);
    noteWheel(s, 600 + NEW_WHEEL_GAP_MS + 50); // a fresh turn after a pause
    expect(pullingOnward(s, 950)).toBe(true);
  });

  it("takes a key pressed at the end as a pull", () => {
    const s = atItsEnd();
    noteKey(s, 1500);
    expect(pullingOnward(s, 1520)).toBe(true);
  });

  it("asks a wheel and a key for the end itself, as it always did", () => {
    for (const note of [noteWheel, noteKey]) for (const [left, is] of [[END_PX, true], [END_PX + 1, false]] as const) {
      const s = atItsEnd(left);
      note(s, 2000);
      expect(pullingOnward(s, 2010)).toBe(is);
      expect(stillHeld(s)).toBe(is);
    }
  });

  it("is one rule for all three readers: the Bible, a Father's work and a council", () => {
    const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");
    for (const p of ["components/reader/WayOn.tsx", "components/reading/PartEnd.tsx"]) {
      expect(read(p), p).toContain('import { usePullOnward } from "@/lib/reader/usePullOnward";');
      expect(read(p), p).not.toMatch(/touchstart|scrollHeight/);
    }
    expect(read("components/saints/WritingReader.tsx")).toContain("<PartEnd head={head} title={content.title} next={next} words={following} onGo={go}>");
    expect(read("components/councils/CouncilReader.tsx")).toContain("<PartEnd key={head.n} head={head} title={title} next={next} words={following} onGo={go}>");
  });

  it("keeps a council's next name on the screen where the pull is made: nothing stands under it but the page's own room", () => {
    // The checker of 122, 2026-12-28: under the name stood half a screen of nothing, then the source, and only past those
    // did the pull open the next canon; by then its name was off the screen. Since N24 the source stands under the last
    // section alone, so the next section's name is the last thing of every other.
    const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");
    expect(read("components/reading/PartEnd.tsx")).not.toMatch(/min-h-\[\d+dvh\]/);
    const reader = read("components/councils/CouncilReader.tsx");
    expect(reader).toContain('${next ? ", [data-council-foot]" : ""} { display: none; }');
    // The page's room is kept once, by its last thing: this article, or the source's foot under the last section.
    expect(reader).toContain('className={`${next ? "pb-24 safe-pb-reader" : "pb-4"} ${');
    expect(read("app/(app)/councils/[slug]/[document]/page.tsx")).toMatch(/<footer id="source" data-council-foot="" className="[^"]*\bsafe-pb-reader\b/);
  });

  it("is not the only way on: a work's next chapter can be tapped", () => {
    const src = readFileSync(join(process.cwd(), "components/reading/PartEnd.tsx"), "utf8");
    const way = src.slice(src.indexOf("<a\n"), src.indexOf("</a>"));
    expect(way).toContain("href={`#s${to}`}");
    expect(way).toContain("onGo(to);");
    expect(way).toContain("min-h-11");
    for (const part of ["{pill(next)}", "{line.name}", "<ChevronRight"]) expect(way, part).toContain(part);
  });

  it("is never a gesture in a sheet or a menu, and a sheet that opens while the end is held keeps the page", () => {
    for (const p of ["lib/reader/usePullOnward.ts"]) {
      const src = readFileSync(join(process.cwd(), p), "utf8");
      expect(src, p).toContain("taken = takenByPanel(e.target);");
      expect(src, p).toMatch(/if \(taken\) return;\s*finger = e\.changedTouches\[0\]\.identifier;\s*noteTouchStart\(/);
      expect(src, p).toContain("if (taken || !at) return;");
      expect(src, p).toContain("if (takenByPanel(e.target)) {");
      expect(src, p).toContain("if (!scrollsOn(e)) return;");
      expect(src, p).toContain("if (panelsOpen() > panels) {");
    }
  });
});
