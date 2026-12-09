// The search engines' data (a page's application/ld+json) is written on the
// website alone (2.1, the owner's yes of 2026-12-09 to
// docs/plans/v2.1/size.md, fix 2). In the apps no crawler ever reads a page,
// and 612 saint, work and History pages carried it in their payloads. A page
// that writes it again keeps it out of the apps with !IS_STATIC_EXPORT.
import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

const ROOT = process.cwd();

function sources(dir: string): string[] {
  const out: string[] = [];
  for (const entry of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
    const rel = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name !== "__tests__" && entry.name !== "node_modules") out.push(...sources(rel));
    } else if (/\.tsx$/.test(entry.name)) out.push(rel);
  }
  return out;
}

describe("the search engines' data", () => {
  const files = [...sources("app"), ...sources("components")].filter((f) =>
    fs.readFileSync(path.join(ROOT, f), "utf8").includes('type="application/ld+json"'),
  );

  it("is written by the pages that describe a saint, a work and an event", () => {
    expect(files).toEqual(
      expect.arrayContaining([
        path.join("app", "(app)", "history", "[slug]", "page.tsx"),
        path.join("app", "(app)", "saints", "[slug]", "page.tsx"),
        path.join("app", "(app)", "saints", "[slug]", "[work]", "page.tsx"),
      ]),
    );
  });

  it.each(files)("%s writes it on the website alone", (file) => {
    const code = fs.readFileSync(path.join(ROOT, file), "utf8");
    const all = code.split('type="application/ld+json"').length - 1;
    const kept = [...code.matchAll(/!IS_STATIC_EXPORT\s*&&\s*\(?\s*<script\s+type="application\/ld\+json"/g)].length;
    expect(kept).toBe(all);
  });
});
