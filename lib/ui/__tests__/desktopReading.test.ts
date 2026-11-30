// The desktop reading standard (2.0): his word of 2026-11-30 on a Father's work
// at 1680px ("make it wider, make the text a little bit more cleaner, spaced
// out, and make this the standard for everything on desktop ... optimizes
// itself automatically to the screen"), and his yes the same day ("yes to all,
// continue"). The reader's own sizes grow with the window
// (components/reader/ReaderPrefs.tsx); the surfaces that keep their own sizes
// grow by the same proportions (lib/ui/desktopReading.ts). This holds both to
// one rule, and every reading surface to it.
import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { SIZE_CLASSES } from "@/components/reader/ReaderPrefs";
import { DESKTOP_READING } from "@/lib/ui/desktopReading";

const code = (file: string) => fs.readFileSync(path.join(process.cwd(), file), "utf8");

/** The size a clamp(min, calc(a + b·vw), max) class gives at a window's width. */
function at(cls: string, width: number): number {
  const m = /clamp\(([\d.]+)px,calc\(([\d.]+)px\+([\d.]+)vw\),([\d.]+)px\)/.exec(cls);
  if (!m) throw new Error(`not a fluid class: ${cls}`);
  const [min, a, b, max] = m.slice(1).map(Number);
  return Math.min(max, Math.max(min, a + (b * width) / 100));
}

describe("the desktop reading standard", () => {
  it("grows each text size as the reader's do: as set at 1280px, a sixth more at 1920px, and no more", () => {
    for (const [cls, base] of [
      [DESKTOP_READING.text16, 16.5],
      [DESKTOP_READING.text17, 17],
      [DESKTOP_READING.text19, 19],
    ] as const) {
      expect(at(cls, 1280), cls).toBeCloseTo(base, 1);
      expect(at(cls, 1920) / base, cls).toBeCloseTo(1.16, 2);
      expect(at(cls, 2560), cls).toBeCloseTo(at(cls, 1920), 1);
    }
    // The reader's own sizes, by the same rule.
    expect(at(SIZE_CLASSES.sm, 1920) / at(SIZE_CLASSES.sm, 1280)).toBeCloseTo(1.16, 2);
    expect(at(SIZE_CLASSES.md, 1680)).toBeCloseTo(at(DESKTOP_READING.text19, 1680), 1);
  });

  it("grows the columns with the text, so a line keeps its length", () => {
    expect(at(DESKTOP_READING.column.replace("max-w", "x"), 1280)).toBeCloseTo(683.9, 0);
    expect(at(DESKTOP_READING.column.replace("max-w", "x"), 1920)).toBeCloseTo(793.3, 1);
    expect(at(DESKTOP_READING.wide.replace("max-w", "x"), 1280)).toBeCloseTo(760, 1);
    expect(at(DESKTOP_READING.wide.replace("max-w", "x"), 1920)).toBeCloseTo(880, 1);
    // Under 1280px nothing changes: every class waits for xl.
    for (const cls of Object.values(DESKTOP_READING)) expect(cls.startsWith("xl:"), cls).toBe(true);
  });

  it("is read by the server pages that set these surfaces, so it is not a client module", () => {
    expect(code("lib/ui/desktopReading.ts")).not.toMatch(/^["']use client["']/m);
  });

  it("holds every reading surface that keeps its own sizes to it", () => {
    const uses: Record<string, string[]> = {
      "components/saints/LifeSection.tsx": ["column", "text19"],
      "components/saints/QuotesSection.tsx": ["column", "text19"],
      "components/saints/HymnsSection.tsx": ["column"],
      "components/saints/MiraclesSection.tsx": ["wide", "text19"],
      "components/saints/SaintLife.tsx": ["column"],
      "app/(app)/history/[slug]/page.tsx": ["wide"],
      "components/history/EventArticle.tsx": ["text17"],
      "app/(app)/theology/[topic]/read/page.tsx": ["column"],
      "components/theology/StudyPartText.tsx": ["text16", "text17"],
    };
    for (const [file, keys] of Object.entries(uses)) {
      const src = code(file);
      expect(src, file).toContain('import { DESKTOP_READING } from "@/lib/ui/desktopReading";');
      for (const key of keys) expect(src, `${file}: ${key}`).toContain(`DESKTOP_READING.${key}`);
    }
    // A council's document grows in the reader's own size (36em of it): its sections do not cap the column.
    expect(code("components/councils/CouncilSections.tsx")).toContain('className="mx-auto max-w-[680px] xl:max-w-[36em] scroll-mt-24"');
  });
});
