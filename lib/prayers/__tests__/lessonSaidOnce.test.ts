// A lesson says its prayer once (his yes of 2026-12-14 to the minimalist batch, 5: "Jesus Prayer text shown
// twice"). The Jesus Prayer's lesson opened its introduction with the prayer in quotation marks, and its Prayer
// section, below, gave it again. The Prayer section is the prayer's place on the page; the introduction does not
// repeat it, in any language the lessons are written in.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

const DIR = join(process.cwd(), "data/prayers/learning");
type Lesson = { id: string; intro?: string; prayer?: string };
const files = readdirSync(DIR).filter((f) => /^lessons(\.[a-z-]+)?\.json$/.test(f));

describe("a lesson's prayer, said once", () => {
  it("is in its Prayer section, and its introduction does not repeat it", () => {
    expect(files.length).toBeGreaterThan(0);
    for (const f of files) {
      const raw = JSON.parse(readFileSync(join(DIR, f), "utf8"));
      const lessons: Lesson[] = Array.isArray(raw) ? raw : (raw.lessons ?? Object.values(raw));
      for (const l of lessons) {
        if (!l.prayer || !l.intro) continue;
        const first = l.prayer.split("\n")[0].trim();
        expect(l.intro.includes(first), `${f}: ${l.id}`).toBe(false);
      }
    }
  });
});
