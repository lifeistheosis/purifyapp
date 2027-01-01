// A Bible's text mended by its printed page (the Portuguese, January 1, 2027).
// What a reader would meet if this broke: a word of Scripture changed that no
// one listed, or the misprints back again ("you shall be a mermaid" for "you
// shall indeed", Mark 10:39; a line of Matthew 4:16 gone).

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import LIST from "@/scripts/bibles/mends/pt-almeida-1911.json";
import { layMends } from "@/scripts/bibles/mends.mjs";

type Books = Map<string, [number | string, string][][]>;
const DIR = path.resolve(__dirname, "../../../../public/bibles/pt-almeida-1911");
const read = (name: string) => JSON.parse(fs.readFileSync(path.join(DIR, `${name}.json`), "utf8"));
const listed: { book: string }[] = read("index").books;
const books: Books = new Map(listed.map(({ book }) => [book, read(book).chapters]));
const hash = (s: string) => crypto.createHash("sha256").update(s).digest("hex").slice(0, 12);
/** A Bible's version, as scripts/bibles/build.mjs counts it. */
const version = (of: Books) => hash([...of.values()].map((chapters) => hash(`${JSON.stringify(chapters)}{}`)).join(""));
const verses = [...books].flatMap(([book, chapters]) => chapters.flatMap((ch, c) => ch.map(([label, text]) => ({ at: `${book} ${c + 1}:${label}`, text }))));
const verse = (at: string) => verses.find((v) => v.at === at)?.text;

describe("the Portuguese Bible's mends", () => {
  it("are every difference from the transcription: taken off, they leave its own text, letter for letter", () => {
    expect(version(books)).toBe(read("index").version);
    expect(version(layMends(books, LIST, { undo: true }) as Books)).toBe(LIST.source.files);
    expect(version(layMends(layMends(books, LIST, { undo: true }), LIST) as Books)).toBe(version(books));
  });

  it("each name the page they were read from", () => {
    expect(LIST.words.filter(([, , , , page]) => !/^(NT )?\d+$/.test(page))).toEqual([]);
    expect(Object.values(LIST.marks).flat().filter((line) => !/^\d+:\d+ [.,;:?!] (NT )?\d+$/.test(line))).toEqual([]);
  });

  it("leave no stray sign, and every bracket opened is closed", () => {
    const stray = /[*_#|\\/<>{}[\]=+~^`´¨]|--|\d| {2}|\( | [,.;:?!)]|[.,;:?!]{2}|[,;:?!]\p{L}|\p{Ll}\.\p{L}|\p{Ll}\p{Lu}/u;
    expect(verses.filter((v) => stray.test(v.text)).map((v) => v.at)).toEqual([]);
    const brackets = verses.map((v) => v.text.replace(/[^()]/g, "")).join("");
    expect(brackets.replaceAll("()", "")).toBe("");
  });

  it("close every verse with a mark, but those the printed page leaves open", () => {
    expect(verses.filter((v) => /\p{L}$/u.test(v.text)).map((v) => v.at).sort()).toEqual([...LIST.open].sort());
  });

  it("give back what was lost or read wrong", () => {
    expect(verse("matthew 4:16")).toContain("sombra da morte");
    expect(verse("mark 10:39")).toContain("sereis");
    expect(verse("romans 10:12")).toContain("rico para com todos");
    expect(verse("jeremiah 6:28")).toMatch(/são duros como bronze e ferro: todos elles são corruptores\.$/);
    expect(verse("1-john 2:13")).toContain("aquelle que é desde o principio");
  });
});
