// Greek and Hebrew are set in Cardo (--font-greek), whose bold has most capitals and eight small letters (μ ο π ό ϊ ὀ ὁ ὸ)
// and no more: a word set bold came out with those heavy and the rest light, as "μορφῇ" on its own card did.
import fs from "node:fs";
import path from "node:path";

import { expect, it } from "vitest";

const ROOT = path.resolve(__dirname, "../../..");

it("no word of the Greek face is set bold", () => {
  const files = (fs.readdirSync(path.join(ROOT, "components"), { recursive: true }) as string[]).filter((f) => f.endsWith(".tsx"));
  let places = 0;
  for (const file of files) {
    const code = fs.readFileSync(path.join(ROOT, "components", file), "utf8");
    for (const { index } of code.matchAll(/style=\{(GREEK|\{[^}]*--font-greek)/g)) {
      places++;
      // Its own tag, and the one it stands in where the two are next to each other.
      const before = code.slice(0, index), own = before.lastIndexOf("<"), around = before.slice(0, own).trimEnd();
      const tags = code.slice(around.endsWith(">") ? around.lastIndexOf("<") : own, code.indexOf(">", index));
      expect(tags, `${file}: ${tags}`).not.toMatch(/\bfont-(medium|semibold|bold)\b/);
    }
  }
  expect(places).toBeGreaterThan(8);
});
