import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// The admin's cut-out photos stand on the shop's plate, never on a white box (his word, 2026-12-19, on the
// Catalogue's shelf: "remove the white image background") and with no light behind them (2026-12-26: "i dont like that
// glow/highlight design"). Fails on the old light well, and on the pool of light that came after it.
const css = readFileSync(path.join(process.cwd(), "components/admin/needed/needed.module.css"), "utf8");
const rule = (name: string) => css.match(new RegExp(`\\.${name}\\s*\\{([^}]*)\\}`))?.[1] ?? "";

describe("a cut-out photo in the admin", () => {
  it("stands on one flat tone, a step off the panel's own ground that a black piece still reads on", () => {
    const well = rule("thumbCut");
    // The shop's own step (.shop-vitrine, app/globals.css), of the admin's ink into the admin's panel.
    const shop = readFileSync(path.join(process.cwd(), "app/globals.css"), "utf8").match(/\.shop-vitrine\s*\{\s*background:\s*color-mix\(in srgb, var\(--color-paper\) (\d+)%, var\(--color-night-soft\)\);\s*\}/)?.[1];
    expect(shop, "the shop's plate is one flat tone").toBeTruthy();
    expect(well).toContain(`color-mix(in srgb, var(--adm-ink) ${shop}%, var(--adm-panel-2))`);
    expect(well).not.toMatch(/gradient|shadow/);
  });

  it("is never set on a white or light grey box", () => {
    const well = rule("thumbCut");
    expect(well).not.toMatch(/#f{3,6}\b|#f4f4f4|#dedede|\bwhite\b/i);
    expect(well).not.toMatch(/linear-gradient\(\s*#/);
  });
});
