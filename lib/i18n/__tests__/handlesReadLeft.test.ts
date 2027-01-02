// A reader's @handle, and Purify's own, is read from the left in every language. In Arabic and Urdu a sign with no
// direction of its own goes to the end of its line, so the footer said "purifymylife@" and "purify.app@" (seen on
// 2026-12-26, live since those languages came).

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import { describe, expect, it } from "vitest";

const FILES = execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard", "components", "app"], { encoding: "utf8" })
  .split("\n")
  // As the folder stands: a part taken out and one just written are not in git's list until they are saved.
  .filter((f) => f && fs.existsSync(f))
  // The owner's own screens are in English alone.
  .filter((f) => f.endsWith(".tsx") && !/__tests__|^components\/admin\/|^app\/(admin|owner)\//.test(f));

describe("a handle drawn on the page", () => {
  it("keeps its @ in front of it in Arabic and Urdu", () => {
    const loose: string[] = [];
    let seen = 0;
    for (const file of FILES) {
      for (const m of fs.readFileSync(file, "utf8").matchAll(/<(\w+)([^<>]*)>\s*@(?:\{[^}]+\}|[a-z][\w.]*)\s*<\/\1>/g)) {
        seen++;
        if (m[1] !== "bdi" && !m[2].includes('dir="ltr"')) loose.push(`${file}: ${m[0]}`);
      }
    }
    expect(seen).toBeGreaterThanOrEqual(7);
    expect(loose).toEqual([]);
  });
});
