// A study's Scripture opens at the verse (2.0, his report of 2026-11-30: "you're
// on the annihilation of the filioque, and then you click on scripture
// cross-reference ... It doesn't send you to the actual quote. It just sends
// you to the Bible book selection"). The theology and apologetics pages linked
// to "/bible?q=John 15:26", which the Bible's page does not read. Each case
// fails on the code before the mend.
import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { scriptureHref } from "../parseReferences";

const read = (p: string) => fs.readFileSync(path.join(process.cwd(), p), "utf8");

type Ref = { ref: string; bibleRef?: string };
function scriptureOf(dir: string): { file: string; words: string }[] {
  const out: { file: string; words: string }[] = [];
  for (const name of fs.readdirSync(path.join(process.cwd(), dir))) {
    if (!name.endsWith(".json")) continue;
    const json = JSON.parse(read(`${dir}/${name}`)) as { scripture?: Ref[] };
    for (const s of json.scripture ?? []) out.push({ file: name, words: s.bibleRef ?? s.ref });
  }
  return out;
}

describe("where a written reference opens", () => {
  it("a verse at the verse, a range lit whole, as the search opens them", () => {
    expect(scriptureHref("John 15:26")).toBe("/bible/john/15#v26");
    expect(scriptureHref(" Romans 8:9 ")).toBe("/bible/romans/8#v9");
    expect(scriptureHref("Mark 16:9-20")).toBe("/bible/mark/16#v9-20");
  });

  it("a chapter at its start, a book at its first page, several on the references' page", () => {
    expect(scriptureHref("John 3")).toBe("/bible/john/3");
    expect(scriptureHref("Acts")).toBe("/bible/acts");
    expect(scriptureHref("John 14:16, 26")).toBe(`/bible/multi?q=${encodeURIComponent("John 14:16, 26")}`);
  });

  it("the Bible's books only when the words name nothing", () => {
    expect(scriptureHref("")).toBe("/bible");
    expect(scriptureHref("zzqx 9:9")).toBe("/bible");
    expect(scriptureHref("peter, paul")).toBe("/bible");
  });
});

describe("every study's Scripture opens at its place", () => {
  const all = [...scriptureOf("data/theology"), ...scriptureOf("data/apologetics")];

  it("reads the studies' references (the Filioque's John 15:26 among them)", () => {
    expect(all.length).toBeGreaterThan(40);
    expect(all).toContainEqual({ file: "filioque.json", words: "John 15:26" });
  });

  it("each opens a chapter of the Bible, never the books", () => {
    const lost = all.filter(({ words }) => !/^\/bible\/(?:multi\?q=|[a-z0-9-]+\/\d+)/.test(scriptureHref(words)));
    expect(lost).toEqual([]);
  });

  it("the theology and apologetics pages link through scriptureHref, not the address nothing reads", () => {
    for (const file of ["components/theology/TopicReader.tsx", "components/apologetics/ApologeticsReader.tsx"]) {
      const src = read(file);
      expect(src).not.toContain("/bible?q=");
      expect(src).toContain("href={scriptureHref(s.bibleRef ?? s.ref)}");
    }
  });

  it("an old /bible?q= link goes on to the verse from the Bible's page", () => {
    expect(read("app/(app)/bible/page.tsx")).toMatch(/<BibleQueryJump \/>/);
    const jump = read("components/bible/BibleQueryJump.tsx");
    expect(jump).toMatch(/new URLSearchParams\(window\.location\.search\)\.get\("q"\)/);
    expect(jump).toMatch(/scriptureHref\(words\)/);
    expect(jump).toMatch(/router\.replace\(href\)/);
  });
});
