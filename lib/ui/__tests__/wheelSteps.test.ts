// The reader's wheels on a computer (2.0; his word of 2026-11-29: "allow a scroller effect
// ... vertical scroller effect on desktop when the user scrolls on the books or translation
// or chapter #"): how a turn steps, and where the three wheels stand.

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { STEP_PX, stepOf, stepTo, wheelPixels } from "@/lib/ui/wheelSteps";

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

describe("a turn of the wheel", () => {
  it("is one step a notch, whatever the mouse sends", () => {
    expect(stepOf(0, 100)).toEqual({ step: 1, carried: 0 }); // Chrome on Windows
    expect(stepOf(0, -100)).toEqual({ step: -1, carried: 0 });
    expect(stepOf(0, wheelPixels(3, 1, 900))).toEqual({ step: 1, carried: 0 }); // three lines
    // A hard flick is still one step: the choice a reader looks for is never skipped.
    expect(stepOf(0, 2000).step).toBe(1);
  });

  it("gathers a trackpad's small amounts, one step for each STEP_PX", () => {
    let carried = 0;
    let steps = 0;
    for (let i = 0; i < 20; i++) {
      const r = stepOf(carried, 8);
      carried = r.carried;
      steps += r.step;
    }
    expect(steps).toBe(Math.floor((20 * 8) / STEP_PX));
  });

  it("answers a turn the other way at once", () => {
    expect(stepOf(30, -45)).toEqual({ step: -1, carried: 0 });
    expect(stepOf(30, -10)).toEqual({ step: 0, carried: -10 });
  });

  it("stops at either end, never wrapping round", () => {
    expect(stepTo(0, -1, 50)).toBe(0);
    expect(stepTo(49, 1, 50)).toBe(49);
    expect(stepTo(3, 1, 50)).toBe(4);
  });
});

describe("the wheels in the reader", () => {
  const picker = read("components/bible/WheelPicker.tsx");

  it("are a computer's alone, and never take the page's own scroll", () => {
    expect(picker).toContain('window.matchMedia("(hover: hover) and (pointer: fine)")');
    // A wheel the moment the pointer arrives, or while the page still moves, goes to the page.
    expect(picker).toContain("if (!engaged && (now - enteredAt < SETTLE_MS || now - pageScrolledAt < PAGE_SCROLL_MS)) return;");
    expect(picker).toContain('root.addEventListener("wheel", onWheel, { passive: false });');
    // Pinch to zoom and a sideways glide pass by.
    expect(picker).toContain("if (!fine.matches || e.ctrlKey || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;");
  });

  it("show a column that fades at its ends, hidden from assistive technology, still with motion off", () => {
    expect(picker).toMatch(/aria-hidden\s+data-wheel-column=""/);
    expect(picker).toContain('maskImage: "linear-gradient(to bottom, transparent 0, #000 34%, #000 66%, transparent 100%)"');
    expect(picker).toContain('transition: reduced ? "none" :');
    // Escape lets it go unchosen; the wheel at rest opens the one in the middle.
    expect(picker).toContain('if (e.key === "Escape" && live.current.at !== null) close(false);');
    expect(picker).toContain("rest = setTimeout(() => close(true), REST_MS);");
  });

  it("stand on the chapter under the book's name, the book's pill and the translation's pill", () => {
    expect(read("components/bible/ChapterScreen.tsx")).toMatch(
      /<ChapterWheel slug=\{slug\} chapter=\{chapter\}>\s*<T k="bible\.chapterN" replacements=\{\{ n: chapter \}\} \/>\s*<\/ChapterWheel>/,
    );
    expect(read("components/bible/BookSwitcher.tsx")).toMatch(/<BookWheel currentSlug=\{currentSlug\}>\s*<ReaderPill/);
    expect(read("components/bible/TranslationSwitcher.tsx")).toMatch(
      /<TranslationWheel currentSlug=\{currentSlug\} configuredLicensed=\{configuredLicensed\}>\s*<ReaderPill/,
    );
  });

  it("open what each list opens, the same way", () => {
    const wheels = read("components/bible/ReaderWheels.tsx");
    expect(wheels).toContain("router.push(`/bible/${slug}/${n}`)");
    expect(wheels).toContain("router.push(`/bible/${slug}/1`)");
    expect(wheels).toContain("if (tr) choose(tr);");
    expect(wheels).toContain("if (b) chooseBible(b);");
    // Only what one click opens: an English that can be picked, a Bible ready here that has this book.
    expect(wheels).toContain("list.filter((tr) => isSelectable(tr, configuredLicensed))");
    expect(wheels).toContain("(!native || Boolean(saved[b.id])) && hasBook(b, currentSlug)");
  });
});
