// The line a reader with nothing gathered is offered as their first (lib/florilegium/example.ts): a Father's words, which
// are never ours to change. Held to the library that Today reads them from.

import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

import { FIRST_LINE } from "@/lib/florilegium/example";

const ROOT = path.resolve(__dirname, "..", "..", "..");
const plain = (name: string) => name.replace(/\./g, "");

type Word = { text: string; shown: { href: string; author: string; work: string } };

describe("the first line", () => {
  it("is St. John Chrysostom's, word for word and from the place the library has it", () => {
    const { words } = JSON.parse(fs.readFileSync(path.join(ROOT, "data/today/saint-words.json"), "utf8")) as { words: Record<string, Word> };
    const his = words[FIRST_LINE.saintSlug ?? ""];
    expect(FIRST_LINE.text).toBe(his.text);
    expect(FIRST_LINE.href).toBe(his.shown.href);
    expect(FIRST_LINE.work).toBe(his.shown.work);
    expect(plain(FIRST_LINE.author)).toBe(plain(his.shown.author));
  });
});
