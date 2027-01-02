// "See" in English is two words: a bishop's see, a fact about a saint, and the verb that sends a reader on. The dictionary
// borrowed the first for the second, so German read "Sitz The Prayer of St. Ephrem" and Arabic "the chair" (found Jan 2).
import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

describe("the word that sends a reader on", () => {
  it("is its own, apart from a bishop's see", () => {
    const dictionary = readFileSync("components/dictionary/Dictionary.tsx", "utf8");
    expect(dictionary).toContain('t("readOn.see")');
    expect(dictionary).not.toContain("saints.see");
    // And under the heresies, before the councils' link.
    const heresies = readFileSync("app/(app)/heresies/page.tsx", "utf8");
    expect(heresies).toContain('<T k="readOn.see" />');
    expect(heresies).not.toContain("saints.see");
    expect(readFileSync("components/saints/SaintFacts.tsx", "utf8")).toContain('labelKey: "saints.see"');
  });
});
