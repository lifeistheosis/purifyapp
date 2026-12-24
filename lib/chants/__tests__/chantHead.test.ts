import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { chantHead } from "@/lib/chants/head";
import { firstSentence, liveChants } from "@/lib/chants/registry.server";

// A chant is found by the words people type (2026-12-24, his-notes 40). What he
// would notice if this broke: "prayer rope lyrics" on Google, and a title that
// does not say the page has them.
describe("a chant's title and description, as a search engine shows them", () => {
  it("say the page has the lyrics, by the chant's own name, whole in the space Google gives", () => {
    const chants = liveChants();
    expect(chants.length).toBeGreaterThanOrEqual(6);
    for (const chant of chants) {
      const head = chantHead(chant.title, firstSentence(chant.about.what));
      expect(head.title, chant.slug).toBe(`${chant.title} lyrics and meaning`);
      expect(`${head.title} | Purify`.length, chant.slug).toBeLessThanOrEqual(60);
      expect(head.description, chant.slug).toContain(`The lyrics of ${chant.title}`);
      expect(head.description, chant.slug).toContain(firstSentence(chant.about.what));
      expect(`${head.title} ${head.description}`, chant.slug).not.toContain("\u2014");
    }
  });

  it("are the ones the page gives, and its heading keeps the name alone", () => {
    const route = fs.readFileSync(path.join(process.cwd(), "app/(app)/chants/[slug]/page.tsx"), "utf8");
    expect(route).toContain("return chantHead(chant.title, firstSentence(chant.about.what));");
    expect(route).toContain("title={chant.title}");
  });
});
