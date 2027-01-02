// The saint's page in a language that is not English (December 2026, seen while the ten great saints were put into the
// app's other twenty): what stays English stands on the page's own side in Arabic and Urdu, and a door's word is whole.

import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

const read = (rel: string) => fs.readFileSync(path.join(process.cwd(), rel), "utf8");
/** Each opening tag that sets its own direction, with its class. */
const directed = (code: string) =>
  [...code.matchAll(/<(h1|p|dd|span)\s[^<]*?dir=(?:"ltr"|\{textDir\([^)]*\)\})[^<]*?className=(?:"([^"]*)"|\{cn\(([^}]*)\)\})/g)].map((m) => ({ tag: m[1], cls: m[2] ?? m[3] }));

describe("the saint's page in every language", () => {
  it("sets his English name, and each English fact, on the page's own side in Arabic and Urdu", () => {
    const hero = directed(read("components/saints/SaintHero.tsx"));
    expect(hero.map((e) => e.tag)).toEqual(["h1"]);
    // On a phone without his picture the name is centred, and stays so.
    expect(hero[0].cls).toContain('hero ? "rtl:text-right" : "md:rtl:text-right"');
    for (const file of ["components/saints/SaintFacts.tsx", "components/saints/SaintStudyRail.tsx"]) {
      const lines = directed(read(file)).filter((e) => e.tag === "dd" || /\bblock\b/.test(e.cls));
      expect(lines.length, file).toBeGreaterThan(0);
      for (const line of lines) expect(line.cls, `${file}: ${line.cls}`).toContain("rtl:text-right");
    }
  });

  it("keeps the word on each door whole from 360 wide up", () => {
    const doors = read("components/saints/SaintDoors.tsx");
    // A door is as wide as its word at least, and a word may break under 360 alone.
    expect(doors).toContain("min-[360px]:min-w-min");
    expect(doors).toContain('className="ui-choice saint-head-in mx-auto max-w-[420px] md:mx-0"');
    expect(doors.match(/overflow-wrap:anywhere|line-clamp/g)).toHaveLength(2);
    expect(doors).toMatch(/max-\[360px\]:line-clamp-2 max-\[360px\]:\[overflow-wrap:anywhere\]/);
    expect(doors.match(/className=\{DOOR_NAME\}/g)).toHaveLength(2);
  });

  it("lets the pinned row go when the doors have come back, however many words the browser hands over at once", () => {
    // The last is how things stand. On a busy page the first, "gone up", kept the row over the saint's name (2026-12-27).
    const doors = read("components/saints/SaintDoors.tsx");
    expect(doors).toMatch(/\(entries\) => \{[^}]*const entry = entries\[entries\.length - 1\];/);
    expect(doors).not.toContain("([entry]) =>");
  });
});
