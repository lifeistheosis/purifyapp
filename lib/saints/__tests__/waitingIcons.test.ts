// A saint's first picture waits for somebody who knows icons (N52; docs/plans/update-notes/saints/patches.md). Until then
// it stands in a build for Ven's own phone alone, where he shows it to his priest. What would go wrong without this file:
// a reader sees a picture nobody has looked at, or Ven opens the saint to show it and finds the plain plate.

import fs from "node:fs";

import { afterEach, describe, expect, it, vi } from "vitest";

import { photoCredits } from "@/lib/credits/photos";
import { COVERS } from "@/lib/journal/covers";
import { SAINT_HEROES } from "@/lib/saints/heroes";
import { ICON_RIGHTS, ICONS_URL_PREFIX } from "@/lib/saints/iconRights";
import { SAINTS, type Saint } from "@/lib/saints/saints";

const pictured = (saints: readonly Saint[]) => new Map(saints.filter((s) => s.iconUrl).map((s) => [s.slug, s.iconUrl!]));
const waiting = Object.entries(ICON_RIGHTS).filter(([, row]) => row.waits).map(([file]) => `${ICONS_URL_PREFIX}${file}`).sort();

/** What his own build has: the saints, the short list Today and the calendar read, and the credits page. */
async function hisBuild() {
  vi.resetModules();
  vi.stubEnv("NEXT_PUBLIC_TEST_BUILD", "1");
  const saints = await import("@/lib/saints/saints");
  const { briefOf } = await import("@/lib/saints/brief");
  const credits = await import("@/lib/credits/photos");
  return { saints: saints.SAINTS, briefs: saints.SAINTS.map(briefOf), credits: credits.photoCredits() };
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("a picture that waits for somebody who knows icons", () => {
  it("is nowhere a reader looks: on no saint's page, in no list of covers, on no list of credits", () => {
    const seen = [...pictured(SAINTS).values(), ...COVERS.map((c) => c.src), ...photoCredits().map((c) => c.file)];
    expect(seen.filter((src) => waiting.includes(src))).toEqual([]);
    // The registry's line and the row of its rights say so together, so neither is taken off without the other.
    const lines = [...fs.readFileSync("lib/saints/saints.ts", "utf8").matchAll(/iconUrl: waits\("([^"]+)"\)/g)].map((m) => m[1]);
    expect(lines.sort()).toEqual(waiting);
  });

  it("is in the build for Ven's own phone, on its saint's page, in the short list, its maker named", async () => {
    const his = await hisBuild();
    const readers = pictured(SAINTS);
    const all = pictured(his.saints);
    // Nobody loses a picture there, and none is another than the readers'.
    for (const [slug, icon] of readers) expect(all.get(slug), slug).toBe(icon);
    const more = [...all].filter(([slug]) => !readers.has(slug));
    expect(more.map(([, icon]) => icon).sort()).toEqual(waiting);
    for (const [slug, icon] of more) {
      expect(his.briefs.find((b) => b.slug === slug)?.iconUrl, slug).toBe(icon);
      const row = ICON_RIGHTS[icon.slice(ICONS_URL_PREFIX.length)];
      // A photograph that asks for its maker's name: the credits page has it, and the page shows this picture and no other.
      if (!/^cc by/i.test(row.license)) continue;
      expect(his.credits.find((c) => c.file === icon)?.photographer, slug).toBe(row.credit);
      expect(SAINT_HEROES[slug], slug).toBeUndefined();
    }
  });

  it("is written into the short list for that build alone, and taken out again", () => {
    const build = fs.readFileSync("scripts/native-build.mjs", "utf8");
    expect(build).toContain('run("node --experimental-strip-types scripts/emit-saint-briefs.mjs --check", { NEXT_PUBLIC_TEST_BUILD: "" });');
    expect(build).toMatch(/if \(TEST_BUILD\) \{[^}]*const was = fs\.readFileSync\(briefs\);[^}]*process\.on\("exit", \(\) => fs\.writeFileSync\(briefs, was\)\);/);
  });
});
