// The verse's window opens on a computer too (2.0: a click on a verse in the
// computer's Bible), so every sheet it opens has to open there as well. A
// sheet is hidden from 768px up unless it says `desktop` (components/ui/
// Sheet.tsx), and Study's did not: on the website, 2026-12-01, Study did
// nothing on a computer, and the Fathers' row in it could not be reached.

import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

const ROOT = process.cwd();
const WINDOW = "components/bible/VerseFocus.tsx";
/** The sheets of other files the window opens, by name. */
const SHEETS_ELSEWHERE: Record<string, string> = {
  HighlightNamesSheet: "components/bible/HighlightNamesSheet.tsx",
  PictureSheet: "components/share/PictureSheet.tsx",
};

const read = (file: string) => fs.readFileSync(path.join(ROOT, file), "utf8");

/** Each `<Sheet ...>` opening tag in a source, read to its own `>` (a `=>` inside a prop's braces is not its end). */
function sheetTags(src: string): string[] {
  const tags: string[] = [];
  for (const m of src.matchAll(/<Sheet(?=[\s/>])/g)) {
    let depth = 0;
    let quote: string | null = null;
    for (let i = m.index! + 1; i < src.length; i += 1) {
      const c = src[i];
      if (quote) {
        if (c === quote && src[i - 1] !== "\\") quote = null;
      } else if (c === '"' || c === "'" || c === "`") quote = c;
      else if (c === "{") depth += 1;
      else if (c === "}") depth -= 1;
      else if (c === ">" && depth === 0) {
        tags.push(src.slice(m.index!, i + 1));
        break;
      }
    }
  }
  return tags;
}

const saysDesktop = (tag: string) => /\sdesktop(?=[\s/>=])/.test(tag);

describe("the verse's window on a computer: every sheet it opens opens there too", () => {
  const src = read(WINDOW);

  it("knows every sheet the window opens: its own, or one named here", () => {
    const used = new Set([...src.matchAll(/<([A-Z]\w*Sheet)(?=[\s/>])/g)].map((m) => m[1]));
    expect(used.size).toBeGreaterThan(0);
    for (const name of used) {
      const own = new RegExp(`function ${name}\\b`).test(src);
      expect(own || name in SHEETS_ELSEWHERE, `${name}: add its file to SHEETS_ELSEWHERE`).toBe(true);
    }
  });

  it("each says desktop, Study's among them", () => {
    const files = [WINDOW, ...Object.values(SHEETS_ELSEWHERE)];
    let count = 0;
    for (const file of files) {
      for (const tag of sheetTags(read(file))) {
        count += 1;
        expect(saysDesktop(tag), `${file}: ${tag.replace(/\s+/g, " ").slice(0, 120)}`).toBe(true);
      }
    }
    expect(count).toBeGreaterThanOrEqual(3);
  });

  it("reads a tag to its own end, past the arrows in its props", () => {
    const tags = sheetTags(`<Sheet open={o} onClose={() => set(false)} title="a > b" desktop>x</Sheet><SheetHeader />`);
    expect(tags).toHaveLength(1);
    expect(saysDesktop(tags[0])).toBe(true);
    expect(saysDesktop(`<Sheet open={o} onClose={() => set(false)}>`)).toBe(false);
  });
});

// The Fathers' row closes the window before it opens them, as Compare, Gather
// and the journal do: in the English, on a computer, the window stood over
// the page while the rail went to the verse behind it (2026-12-01).
describe("the Fathers' row closes the verse's window first", () => {
  /** The commentary row's own words, from its key to the call that opens the Fathers. */
  function row(file: string): string {
    const src = read(file);
    const at = src.indexOf('key: "commentary"');
    expect(at, `${file}: the Fathers' row`).toBeGreaterThan(-1);
    const end = src.indexOf("openFathers(", at);
    expect(end, `${file}: it opens the Fathers`).toBeGreaterThan(at);
    return src.slice(at, end);
  }

  it("in the English (VerseRow) and beside the World English Bible (DownloadedVerse)", () => {
    expect(row("components/bible/VerseRow.tsx")).toMatch(/setShowTools\(false\)/);
    expect(row("components/bible/DownloadedVerse.tsx")).toMatch(/setOpen\(false\)/);
  });
});
