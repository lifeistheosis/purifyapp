import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// The admin's cut-out photos stand on the shop's vitrine, never on a white box (his word, 2026-12-19, on the
// Catalogue's shelf: "remove the white image background"). Fails on the old light well.
const css = readFileSync(path.join(process.cwd(), "components/admin/needed/needed.module.css"), "utf8");
const rule = (name: string) => css.match(new RegExp(`\\.${name}\\s*\\{([^}]*)\\}`))?.[1] ?? "";

describe("a cut-out photo in the admin", () => {
  it("stands on the panel's own ground with a soft pool of light a black piece still reads on", () => {
    const well = rule("thumbCut");
    expect(well).toContain("var(--adm-panel-2)");
    expect(well).toMatch(/radial-gradient\([^)]*rgb\(255 255 255 \/ 0\.1\d\)[^)]*\)/);
  });

  it("is never set on a white or light grey box", () => {
    const well = rule("thumbCut");
    expect(well).not.toMatch(/#f{3,6}\b|#f4f4f4|#dedede|\bwhite\b/i);
    expect(well).not.toMatch(/linear-gradient\(\s*#/);
  });
});
