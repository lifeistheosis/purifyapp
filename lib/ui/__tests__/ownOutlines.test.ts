// Every page waits on its own outline, or on none: never on another page's (2.1, his report of 2026-12-19,
// docs/plans/v2.1/bugs/back-and-book/: "clicking on a new book starts on this wrong screen"). Next wraps every
// page below a loading.tsx in it, so a book at /saints/<saint>/<work> opened on the saints list's outline and
// then a saint page's, under the website's bar and over its footer, as the reader never is.

import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { saintsOutlineKind } from "@/components/saints/SaintsOutlines";

const ROOT = process.cwd();
const read = (file: string) => fs.readFileSync(path.join(ROOT, file), "utf8");

function walk(dir: string, out: string[] = []): string[] {
  for (const name of fs.readdirSync(path.join(ROOT, dir))) {
    const rel = path.join(dir, name);
    if (fs.statSync(path.join(ROOT, rel)).isDirectory()) walk(rel, out);
    else out.push(rel);
  }
  return out;
}

/**
 * Outlines drawn for every page they wrap, each with its reason. A loading.tsx with pages below it is held to
 * its own page by its address (OwnOutline, SaintsRouteOutline) unless it is named here.
 */
const FOR_EVERY_PAGE_BELOW: Record<string, string> = {
  "app/(app)/account/(signed)/loading.tsx":
    "one outline for every account screen in its group: the group's layout keeps the screen's own bar up, and only the body waits",
};

describe("the outline a page waits on", () => {
  it("is its own under /saints: the list, a saint, his web, a work in the reader", () => {
    expect(saintsOutlineKind("/saints")).toBe("list");
    expect(saintsOutlineKind("/saints/john-chrysostom")).toBe("saint");
    expect(saintsOutlineKind("/saints/john-chrysostom/web")).toBe("web");
    expect(saintsOutlineKind("/saints/john-chrysostom/homilies-on-ephesians")).toBe("reader");
    expect(saintsOutlineKind("/saints/john-chrysostom/homilies-on-ephesians?part=20")).toBe("reader");
    expect(saintsOutlineKind("/saints/icons/john-chrysostom.jpg")).toBeNull();
  });

  it("is never another page's: an outline with pages below it is drawn by the address it is opening", () => {
    const files = walk("app").filter((f) => path.basename(f) === "loading.tsx");
    expect(files.length).toBeGreaterThan(8);
    const pages = walk("app").filter((f) => path.basename(f) === "page.tsx");
    const borrowing: string[] = [];
    for (const file of files) {
      const dir = path.dirname(file);
      const below = pages.filter((p) => p.startsWith(dir + path.sep) && path.dirname(p) !== dir);
      if (below.length === 0 || file in FOR_EVERY_PAGE_BELOW) continue;
      const src = read(file);
      if (!/<OwnOutline\b|<SaintsRouteOutline\b/.test(src)) borrowing.push(`${file} (${below.length} pages below)`);
    }
    expect(borrowing).toEqual([]);
  });

  it("is the reader's for a work: its bar of plates, so the website's bar steps aside, and no other page's", () => {
    expect(read("app/(app)/saints/[slug]/[work]/loading.tsx")).toContain("<ReaderOutline />");
    const outlines = read("components/saints/SaintsOutlines.tsx");
    const reader = outlines.slice(outlines.indexOf("export function ReaderOutline"));
    expect(reader).toContain("<MobileTopBar plates back");
    expect(read("app/globals.css")).toMatch(/html:not\(\.is-native\):has\(\[data-mobile-topbar\]\) \[data-appnav\] \{\s*display: none;/);
  });
});
