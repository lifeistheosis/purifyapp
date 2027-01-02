// The gate's walk asks Today what a reader must be able to do there (scripts/export-walk.mjs, section 23), and finds each part
// by its mark. In the days after Today was made new it still asked for the old page: a dozen questions said NO at once, and a
// real fault among them was read as one more of those. A mark that is renamed or taken away fails here, with the change.

import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

/** Every file a page is made of, from its own file on: what it imports, and what a tap fetches. */
function filesOf(page: string, found = new Set<string>()): Set<string> {
  const file = ["", ".tsx", ".ts", "/index.ts", "/index.tsx"].map((end) => page + end).find((f) => fs.existsSync(f) && fs.statSync(f).isFile());
  if (!file || found.has(file) || file.endsWith(".json")) return found;
  found.add(file);
  for (const [, to] of fs.readFileSync(file, "utf8").matchAll(/(?:from|import)\s*\(?\s*"((?:@\/|\.\.?\/)[^"]+)"/g)) filesOf(to.startsWith("@/") ? to.slice(2) : path.join(path.dirname(file), to), found);
  return found;
}
const walk = fs.readFileSync("scripts/export-walk.mjs", "utf8");
const begins = walk.indexOf("await section(23, ");
const asked = walk.slice(begins, walk.indexOf("\n});\n", begins));

describe("the gate's questions on Today", () => {
  it("look for parts that Today draws", () => {
    const today = [...filesOf("components/today/TodayMobileV3.tsx")];
    expect(today).toContain("components/today/FirstScreen.tsx");
    // Still on the website's own page of the day, and no more on Today: its marks were what the walk asked for.
    expect(today).not.toContain("components/today/ChurchTodayRail.tsx");
    const drawn = today.map((f) => fs.readFileSync(f, "utf8")).join("\n");
    const marks = new Set([...asked.matchAll(/\[(data-[a-z-]*[a-z])/g), ...asked.matchAll(/\.((?:tf|vod|one|story)-[a-z]+)/g), ...asked.matchAll(/#(today-[a-z-]*[a-z])/g)].map((m) => m[1]));
    expect(marks.size).toBeGreaterThan(10);
    for (const mark of marks) expect(drawn.includes(mark), `the walk looks for ${mark}`).toBe(true);
  });

  it("use words the catalog has", () => {
    const en = JSON.parse(fs.readFileSync("lib/i18n/messages/en.json", "utf8"));
    const keys = [...asked.matchAll(/en\["([^"]+)"\]/g)].map((m) => m[1]);
    expect(keys.length).toBeGreaterThan(5);
    for (const key of keys) expect(en[key], key).toBeTruthy();
  });
});
