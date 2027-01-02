// The reading line: how much of what is read has been read. Over a book's own page, with nothing read, its empty track stood
// across the top of the phone as a stray line (January 2027), and a third of it was full before the first word.

import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { shareRead } from "../useScrollFill";

const read = (rel: string) => fs.readFileSync(path.join(process.cwd(), rel), "utf8");

describe("the reading line", () => {
  it("is empty at the top of a page that is all reading, and full at its end", () => {
    expect(shareRead(0, 0, 4000)).toBe(0);
    expect(shareRead(1000, 0, 4000)).toBe(0.25);
    expect(shareRead(4000, 0, 4000)).toBe(1);
  });

  it("counts from where the chapter begins under its book's own page", () => {
    expect(shareRead(0, 900, 4900)).toBe(0);
    expect(shareRead(900, 900, 4900)).toBe(0);
    expect(shareRead(1900, 900, 4900)).toBe(0.25);
    expect(shareRead(4900, 900, 4900)).toBe(1);
  });

  it("is never past its ends, nor anything at all on a page that does not scroll", () => {
    expect(shareRead(-40, 0, 4000)).toBe(0);
    expect(shareRead(4100, 0, 4000)).toBe(1);
    expect(shareRead(0, 0, 0)).toBe(0);
    expect(shareRead(10, 300, 300)).toBe(0);
  });

  it("is not seen over a book's page before the reader has begun", () => {
    const src = read("components/saints/MobileWorkProgressBar.tsx");
    expect(src).toContain('line.current?.toggleAttribute("data-begun", p > 0);');
    expect(src).toMatch(/opacity-0 [^"]*data-\[begun\]:opacity-100/);
    expect(src).toContain("useScrollFill(fill, onFrame, chapterBegins);");
  });
});
