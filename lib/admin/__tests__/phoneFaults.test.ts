import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// The admin's four phone faults (docs/plans/v2.1/overseer-ui-10/phone/README.md), held where each was fixed. The
// drawing there measures them with checkMock in a browser; this fails on the old code without one.
const read = (f: string) => readFileSync(path.join(process.cwd(), f), "utf8");

describe("the admin's four phone faults", () => {
  it("Content shows each saint's whole name, its link a thumb's target", () => {
    const src = read("components/admin/tabs/ContentTab.tsx");
    const start = src.indexOf("href={`/saints/${r.slug}`}");
    const link = src.slice(start, src.indexOf("{r.name}", start));
    expect(start).toBeGreaterThan(-1);
    expect(link).toContain("hit-44");
    expect(link).not.toContain("truncate");
  });

  it("every tab of the shared switch is 44 across (All was 42.7)", () => {
    expect(read("components/admin/primitives.tsx")).toMatch(/-ml-px -mt-px inline-flex min-h-11 min-w-11 /);
  });

  it("Services sets its times at the end and its notes from the start", () => {
    expect(read("components/admin/tabs/HealthTab.tsx")).not.toMatch(/\btext-right\b|\bpl-\[/);
  });

  it("Traffic's days are the tall switch, 44 by 44 under a thumb", () => {
    expect(read("components/admin/tabs/TrafficViews.tsx")).toMatch(/<Segmented label="Days"[^>]*\btall\b/);
    const css = read("app/admin/admin-theme.css");
    const rule = css.slice(css.indexOf(".adm .adm-seg-btn.adm-seg-tall {"));
    expect(rule.slice(0, rule.indexOf("}"))).toMatch(/min-height: 44px;\s*min-width: 44px;/);
  });

  it("a page's views keep their own width in the row that slides, so no name runs into the next (Traffic's seven)", () => {
    const css = read("app/admin/admin-theme.css");
    expect(css).toMatch(/\.adm-seg-scroll \.adm-seg \{\s*max-width: none;/);
    expect(css).toMatch(/\.adm-seg-scroll \.adm-seg-btn \{\s*flex: none;/);
  });

  it("More's You card: Refresh and Settings 44px under a thumb, the sync line from the start", () => {
    expect(read("components/admin/Freshness.tsx")).toMatch(/pointer-coarse:min-h-11/);
    const shell = read("components/admin/AdminShell.tsx");
    expect(shell).toMatch(/list-none items-center[^"]*pointer-coarse:min-h-11/);
    expect(shell).toContain('<div className="mt-1.5 ps-[36px]">');
    expect(shell).not.toContain("pl-[36px]");
  });
});
