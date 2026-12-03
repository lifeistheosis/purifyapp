import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

// Testers mode's mark (components/onboarding/TestersMark.tsx), SCOPE B9 of 2.0:
// it stood at the height of the Bible's chapter pill and covered it ("v 1 of
// 51, John 1, Listen"), and "Testing as Another Christian tradition ·
// Completely new" lost its last word at a phone's width. Measured on the
// export, 390 by 844: the mark 699 to 746, the pill's bar 676 to 746.

const root = join(__dirname, "..", "..", "..");
const read = (p: string) => readFileSync(join(root, p), "utf8");

describe("the Testers mark", () => {
  const mark = read("components/onboarding/TestersMark.tsx");
  const css = read("app/globals.css");

  it("stands over the highest piece at the screen's foot, measured, not at the pills' own height", () => {
    expect(mark).toContain("visibleBand(el)");
    expect(mark).toContain('"--testers-lift"');
    const at = css.indexOf(".testers-mark {");
    expect(css.slice(at, css.indexOf("}", at))).toMatch(/bottom: calc\(var\(--testers-lift,/);
    // The pills a reader reads over mark themselves as the foot, so the measure sees them.
    for (const pill of ["components/bible/MobileChapterPill.tsx", "components/saints/MobileWorkPill.tsx", "components/reading/TextPill.tsx"]) {
      expect(read(pill), pill).toContain('data-screen-edge="bottom"');
    }
  });

  it("gives its words two lines rather than cut them short", () => {
    expect(mark).not.toMatch(/className="truncate"/);
    expect(mark).toContain("line-clamp-2");
  });
});
