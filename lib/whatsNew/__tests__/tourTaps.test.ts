// A tap while the guided tour shows a stop (2.0, his word of 2026-11-29: "when
// on the guided update showcase make it lock click anywhere else other than
// the buttons"). Blockers stand over everything but the tour's own words
// (Next, Back, Skip), over the lit thing too unless the stop asks for a try,
// so a tap anywhere else does nothing and the tour stays.
//
// This takes back 1.9's rule (build 93 note 8; the owner, in the journal under
// its stop: "when I click title or anything ... Honestly, just buggy"), where a
// tap was let through to the page and ended the tour. What a reader would
// notice if this broke: a tap beside the tour's words that leaves the tour, or
// opens what is under it.

import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { tourFor } from "@/lib/whatsNew/tour";
import { tapBlockers } from "@/lib/whatsNew/tourDom";

const layer = fs.readFileSync(path.join(process.cwd(), "components/whats-new/tour/TourLayer.tsx"), "utf8");
const css = fs.readFileSync(path.join(process.cwd(), "app/globals.css"), "utf8");

describe("a tap while the tour shows a stop", () => {
  it("meets a blocker over every stop and under the close, everywhere but the tour's own words", () => {
    expect(layer).toMatch(
      /state\.phase === "step" \? tapBlockers\(Boolean\(found && shownStep\?\.tryIt\)\) : state\.phase === "end" \? tapBlockers\(false\) : \[\]/,
    );
    // Each blocker a div of its own, keyed by name, hidden from screen readers (allowed by the mirror
    // check by reason since 2026-12-05: it stands where the lit thing was measured).
    expect(layer).toMatch(/blockers\.map\(\(b\) => \([\s\S]*?<div\s+key=\{b\.name\}\s+aria-hidden\s+className="tour-block"/);
    // The blockers take the tap; the tour's root, which holds them and its words, takes none of its own.
    expect(css).toMatch(/\.tour-block \{\s*position: absolute;\s*pointer-events: auto;/);
    expect(css).toMatch(/\.tour-root \{\s*position: fixed;\s*inset: 0;[\s\S]*?pointer-events: none;/);
  });

  it("lets nothing through to the page and nothing end the tour but its own words", () => {
    expect(layer).not.toContain('document.addEventListener("pointerdown"');
    expect(layer).not.toMatch(/tapEndsTour/);
  });

  it("holds the whole screen, the lit thing too, unless the stop asks for a try", () => {
    expect(tapBlockers(false).map((b) => b.name)).toEqual(["above", "below", "before", "after", "over"]);
    expect(tapBlockers(true).map((b) => b.name)).toEqual(["above", "below", "before", "after"]);
  });

  it("leaves a field the reader is in with its focus as the tour goes", () => {
    expect(layer).toMatch(/const onThePage = now instanceof HTMLElement && now !== document\.body && !root\?\.contains\(now\);\s*if \(back\?\.isConnected && !onThePage\) back\.focus\(\{ preventScroll: true \}\);/);
  });

  it("holds on every stop of the 1.9 tour, none of which asks for a try", () => {
    const steps = tourFor("1.9")?.steps ?? [];
    expect(steps.map((s) => s.id)).toEqual(["journal", "verse", "bibles", "plans", "creed", "history"]);
    for (const s of steps) expect(tapBlockers(Boolean(s.tryIt)).some((b) => b.name === "over"), s.id).toBe(true);
  });
});
