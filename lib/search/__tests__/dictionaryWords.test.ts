// The dictionary's words are listed whole, once (Gate 6c, 2026-11-17).
//
// The motion walk at CPU 4x with motion reduced, as a new reader
// (docs/handoffs/gate-6-walks/motion-6c.tsv): the dictionary's "Find a word"
// opened the search on the dictionary's words, and 295ms after the tap the row
// "Archimandrite" dropped 84px in one frame. The words were listed as soon as
// the library's lists had come, and each word's definition came after and grew
// the rows over it by a line. So the list waits for its definitions and comes
// once, whole; if they cannot be read the words are listed without them.
//
// The screen is a client component and is read as text; its frames are
// measured on the built app by scripts/motion-walk.mjs.

import fs from "node:fs";
import path from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import { DICTIONARY } from "@/lib/dictionary/terms";

import { mergeIndex } from "../engine";
import { makeReady } from "../library";
import type { SearchItem } from "../types";

const say = { t: (key: string) => key, tn: (key: string) => key };
const corpus: SearchItem[] = DICTIONARY.slice(0, 5).map((d) => ({ id: `dictionary-${d.id}`, label: d.term, href: `/dictionary#${d.id}`, group: "Topics" }));

afterEach(() => vi.restoreAllMocks());

describe("the dictionary's words in the search", () => {
  it("are listed once their definitions have come, never before", async () => {
    const palette = fs.readFileSync(path.join(process.cwd(), "components/search/CommandPalette.tsx"), "utf8");
    expect(palette).toContain('if (over.turn.kind === "dictionary" && !library.meanings) return null;');
    const bare = await makeReady({ corpus, theology: [] }, say, null);
    expect(bare?.meanings).toBe(false);
    expect(mergeIndex(corpus, []).every((row) => row.line === undefined)).toBe(true);
    const whole = await makeReady({ corpus, theology: [] }, say, DICTIONARY);
    expect(whole?.meanings).toBe(true);
    for (const row of whole!.rows) expect(row.line, row.label).toBe(DICTIONARY.find((d) => row.href.endsWith(`#${d.id}`))!.definition);
  });

  it("are listed without them when they cannot be read, so the list never waits for good", async () => {
    // What a failed read gives (lib/search/library.ts, readDefinitions): no definitions, and the library says it has all there are.
    const none = await makeReady({ corpus, theology: [] }, say, []);
    expect(none?.meanings).toBe(true);
    expect(none?.rows).toHaveLength(5);
    expect(fs.readFileSync(path.join(process.cwd(), "lib/search/library.ts"), "utf8")).toMatch(/import\("@\/lib\/dictionary\/terms"\)[\s\S]{0,260}\.catch\(\(\) => \[\]\)/);
  });
});
