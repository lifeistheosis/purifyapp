// A council's page, part by part (2.1, round 4, item 3, his yes of 2026-12-18): Chalcedon's page
// ran to eleven screens on a phone with no way to see what it held. Under the facts now stands a
// Contents as a Theology study's is drawn, each part a row a finger can take that moves to it.
//
// What a reader would notice if this broke: a row that moves nowhere (its part has no anchor), a
// part named that the council does not have, or pills in place of rows.

import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

const read = (f: string) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const PAGE = read("app/(app)/councils/[slug]/page.tsx");
const CONTENTS = read("components/councils/CouncilContents.tsx");

describe("a council's contents", () => {
  // A part's words are a key, or the page's own name for one (those the council answered are called otherwise in a test build).
  const ids = [...PAGE.matchAll(/\{ id: "(council-[a-z]+)", k: ("[a-zA-Z.]+"|OPPOSED) \}/g)].map((m) => ({ id: m[1], k: m[2] }));

  it("lists the page's parts, each only when the council has it", () => {
    expect(ids.map((x) => x.id)).toEqual([
      "council-documents",
      "council-defined",
      "council-condemned",
      "council-context",
      "council-parties",
      "council-heresies",
      "council-history",
    ]);
    for (const { id } of ids) expect(PAGE, id).toMatch(new RegExp(`\\? \\[\\{ id: "${id}"`));
  });

  it("moves to a part that is there: every row's anchor stands on the page, clear of the top bar", () => {
    for (const { id } of ids) expect(PAGE, id).toMatch(new RegExp(`id="${id}" className="[^"]*scroll-mt-24`));
    expect(CONTENTS).toContain("href={`#${part.id}`}");
  });

  it("glides to a part as a change inside a page moves, and cross-fades into one further than a glide (gate 2.1-4)", () => {
    // The bare anchor jumped there in one frame: the motion walk's four cuts on Ancyra's page.
    expect(CONTENTS).toMatch(/^"use client";/);
    expect(CONTENTS).toContain("onClick={(e) => goToPart(e, part.id)}");
    expect(CONTENTS).toContain('part.scrollIntoView({ block: "start", behavior: scrollBehavior() });');
    expect(CONTENTS).toMatch(/if \(beyondGlide\(part\)\) \{\s*movePage\(\(\) => part\.scrollIntoView\(\{ block: "start" \}\)\);/);
    expect(CONTENTS).toContain("notePageMoved();");
  });

  it("names each part in its own heading's words", () => {
    for (const { id, k } of ids) {
      if (id === "council-documents") continue; // the door's own words
      expect(PAGE, k).toContain(k === "OPPOSED" ? "<T k={OPPOSED} />" : `<T k=${k} />`);
    }
  });

  it("is rows a finger can take, numbered as a study's parts are, and stands under the facts", () => {
    expect(CONTENTS).toContain('"ui-row');
    expect(CONTENTS).toContain('className="path-node');
    expect(CONTENTS).not.toMatch(/rounded-pill/);
    expect(PAGE.indexOf("data-council-facts")).toBeLessThan(PAGE.indexOf("<CouncilContents parts={parts} />"));
    expect(PAGE.indexOf("<CouncilContents parts={parts} />")).toBeLessThan(PAGE.indexOf("<CouncilFathers"));
  });
});
