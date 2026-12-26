// Build 103 note 4 (the owner, 2026-12-05, about 15:02 UTC), on Verified clergy in the
// profile editor: "update this uk design it shouldn't have floating unoptimized boxes or
// buttons". His yes to the drawing (docs/plans/v2.0/profile-form/) came the same day, about
// 18:10 UTC. Every test here fails on build 103's code (83458f64).

import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

const read = (f: string) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const editor = read("components/community/profile/ProfileEditor.tsx");
const clergy = read("components/community/profile/ClergyRequestCard.tsx");

/** One exported component of a file, from its `export function` to the next one. */
function component(src: string, name: string): string {
  const at = src.indexOf(`export function ${name}`);
  expect(at, name).toBeGreaterThanOrEqual(0);
  const next = src.indexOf("\nexport function ", at + 1);
  return next > 0 ? src.slice(at, next) : src.slice(at);
}

describe("the profile form, with nothing floating", () => {
  it("chooses a book and a platform in the house's sheet, never a generic list or the system's own", () => {
    expect(editor).not.toMatch(/SearchSelect/);
    expect(editor).not.toMatch(/<select\b/);
    expect(editor).toMatch(/<BookChooser\b/);
    expect(editor).toMatch(/<PlatformChooser\b/);
    const choosers = read("components/community/profile/ProfileChoosers.tsx");
    for (const name of ["BookChooser", "PlatformChooser"]) expect(component(choosers, name), name).toMatch(/<Sheet\b/);
  });

  it("asks for the clergy seal in a sheet: the ranks as rows, no pills, no Cancel of its own", () => {
    expect(clergy).toMatch(/<Sheet\b/);
    expect(clergy).not.toMatch(/common\.cancel/);
    // The ranks are no pills (the sheet's one Send, docked at its foot, is the house's own button).
    const at = clergy.indexOf('role="radiogroup"');
    expect(at).toBeGreaterThan(0);
    expect(clergy.slice(at, clergy.indexOf("))}", at))).not.toMatch(/rounded-pill/);
    // Each rank a row in the patron chooser's look, lit with its check when chosen.
    expect(clergy).toMatch(/role="radio"[\s\S]{0,200}className=\{cn\(CHOICE_ROW, rank === r \? CHOICE_LIT : CHOICE_QUIET\)\}/);
  });

  // Its save bar: a band the whole width on the website, and on the apps' tab bar in that bar's own rounded form (his
  // note 52, 2026-12-25; lib/ui/__tests__/onTabBar.test.ts). Never a box of its own over the words.
  it("keeps its save bar at the foot, solid, and on the website the whole width", () => {
    const strip = read("components/community/profile/SaveStrip.tsx");
    const web = strip.slice(strip.lastIndexOf("  return (\n"));
    expect(web).toMatch(/data-foot-bar=""/);
    expect(web).toMatch(/"fixed inset-x-0 [^"]*\bbg-night\b[^"]*"/);
    expect(web).not.toMatch(/rounded-|shadow-|inset-x-4/);
    expect(strip).not.toMatch(/backdrop-blur|bg-night(-soft)?\//);
  });
});
