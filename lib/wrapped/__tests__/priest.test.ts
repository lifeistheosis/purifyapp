import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

// Ven's priest reads the personal words of Purify Wrapped before July (docs/plans/update-notes/wrapped/for-his-priest.md).
// What he reads is what the app says: a line changed in one is changed in the other, and he is shown it again.
const page = readFileSync("docs/plans/update-notes/wrapped/for-his-priest.md", "utf8");
const words = JSON.parse(readFileSync("lib/i18n/messages/en.json", "utf8")) as Record<string, string>;
const every = page.slice(page.indexOf("## Every line"));
const bare = (line: string) => line.replace(/\{[^}]+\}|\[[^\]]+\]/g, "…");
const lines = [...every.matchAll(/"([^"]+)"/g)].map((m) => bare(m[1]));
/** What is no word to a reader about themselves: buttons, what the look and the film are, and the test build's list. */
const OTHER = /^wrappedNew\.(name|close|stop|goOn|door|opens|stays|again|away|try\..*|look\..*|film\.(head|ours|line|making|made)(Still)?|.*\.one)$/;

describe("what his priest reads of Purify Wrapped", () => {
  it("is what the app says, word for word", () => {
    const said = new Set(Object.entries(words).flatMap(([k, v]) => (k.startsWith("wrappedNew.") ? [bare(v)] : [])));
    expect(lines.filter((line) => !said.has(line))).toEqual([]);
  });

  it("is all of it", () => {
    const shown = new Set(lines);
    expect(Object.keys(words).filter((k) => k.startsWith("wrappedNew.") && !OTHER.test(k) && !shown.has(bare(words[k])))).toEqual([]);
  });
});
