import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { wayBack } from "@/lib/ui/keepFocus";

/**
 * The keys stay in what is open, and come back to what opened it (note N57,
 * January 2, 2027; lib/ui/keepFocus.ts). The browser's part is walked by
 * docs/plans/update-notes/system/checks/keys.mjs on a built app.
 */

const read = (rel: string) => readFileSync(join(process.cwd(), rel), "utf8");
const el = (isConnected: boolean) => ({ isConnected }) as HTMLElement;

describe("the way back from a sheet", () => {
  it("is what opened it", () => {
    const from = el(true);
    expect(wayBack({ from, under: null })).toBe(from);
  });

  it("is the sheet under it, when the row that opened it is gone", () => {
    const root = el(true);
    expect(wayBack({ from: el(false), under: { root, from: el(true), under: null } })).toBe(root);
  });

  it("is what opened the first sheet, when that sheet made way for this one", () => {
    const opener = el(true);
    expect(wayBack({ from: el(false), under: { root: el(false), from: opener, under: null } })).toBe(opener);
  });

  it("is nowhere when nothing of it stands: the page moved on", () => {
    expect(wayBack({ from: el(false), under: null })).toBeNull();
    expect(wayBack({ from: null, under: null })).toBeNull();
  });
});

describe("the house's sheet and its confirm dialog hold the keys", () => {
  for (const name of ["Sheet", "ConfirmDialog"]) {
    it(`${name} gives its own root, which takes the focus`, () => {
      const code = read(`components/ui/${name}.tsx`);
      expect(code).toContain("useKeepFocus(mounted, root);");
      expect(code).toMatch(/<div\s+ref=\{root\}\s+tabIndex=\{-1\}/);
    });
  }

  it("and the sheet itself wears no ring", () => {
    expect(read("app/pieces.css")).toMatch(/\[aria-modal="true"\]\[tabindex="-1"\]:focus-visible \{\s*outline: none;/);
  });

  it("Enter on Cancel is Cancel's", () => {
    expect(read("components/ui/ConfirmDialog.tsx")).toContain('if ((e.target as Element | null)?.closest?.("button")) return;');
  });

  it("runs on the older phones' engine too", () => {
    expect(read("lib/ui/keepFocus.ts")).not.toMatch(/findLast|\.at\(|toReversed/);
  });
});
