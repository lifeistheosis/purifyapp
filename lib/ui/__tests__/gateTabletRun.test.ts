import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

/**
 * Admin's part 2 of the gate (2026-11-12): the screens at a tablet's width,
 * 800 by 1280 and 1032 by 1376, open reader, the five palettes, by the
 * pixels. The iOS app is universal, so the iPad is a platform of its own.
 * The fails that fell to Updates 2 (the arbiter's 17:00 UTC), each held here
 * so the next edit cannot put it back; each case fails on the code that run
 * walked. The Plus page's plan cards are held in faintText.test.ts, with the
 * graphite card they follow.
 */

const ROOT = process.cwd();
const read = (file: string) => fs.readFileSync(path.join(ROOT, file), "utf8");
const HALO = [
  "0 0 1px color-mix(in srgb, var(--color-night) 95%, transparent)",
  "0 0 3px color-mix(in srgb, var(--color-night) 90%, transparent)",
  "0 0 6px color-mix(in srgb, var(--color-night) 80%, transparent)",
];

describe("the house's close halo (fail 10)", () => {
  it("is drawn in the page's ground on every palette, for a word that stands on a picture", () => {
    // "The Song of the Theotokos" read 3.58:1 on Candlelight and "The Prologue of John" 3.93 on Stone at 800 and 1032. Those
    // names stand under their pictures now (gateFinalRunOne.test.ts holds them there); the halo is the other screens'.
    const css = read("app/globals.css");
    const halo = /\.words-halo \{([^}]*)\}/.exec(css)?.[1] ?? "";
    for (const layer of HALO) expect(halo).toContain(layer);
  });
});
