// A saint's picture waits for somebody who knows icons (N52; docs/plans/update-notes/saints/patches.md): his first one, or
// an old icon in place of the print he has. Until then it stands in a build for Ven's own phone alone, where he shows it
// to his priest. What would go wrong without this file: a reader sees a picture nobody has looked at, or loses the one he
// has; Ven opens the saint to show it and finds the plain plate or the print; or every install of a store's app carries
// pictures that no page of it shows.

import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import { photoCredits } from "@/lib/credits/photos";
import { COVERS } from "@/lib/journal/covers";
import { COVER_ART, type CoverArt } from "@/lib/reading/coverArt";
import { SAINT_HEROES } from "@/lib/saints/heroes";
import { ICON_RIGHTS, ICONS_URL_PREFIX } from "@/lib/saints/iconRights";
import { SAINTS, type Saint } from "@/lib/saints/saints";
import { pruneWaitingIcons, waitingIcons } from "@/scripts/lib/waiting-icons.mjs";

const pictured = (saints: readonly Saint[]) => new Map(saints.filter((s) => s.iconUrl).map((s) => [s.slug, s.iconUrl!]));
const address = (file: string) => `${ICONS_URL_PREFIX}${file}`;
const registry = fs.readFileSync("lib/saints/saints.ts", "utf8");

/** Each waiting picture, and the picture readers keep until then, where the saint has one. */
const rows = Object.entries(ICON_RIGHTS)
  .filter(([, row]) => row.waits)
  .map(([file, row]) => ({ icon: address(file), until: row.until && address(row.until) }));
const waiting = rows.map((row) => row.icon).sort();
const instead = new Map(rows.filter((row) => row.until).map((row) => [row.until!, row.icon]));

const worn = (art: CoverArt | undefined) => (art?.kind === "bundled" ? art.file : undefined);

/** What his own build has: the saints, the short list Today and the calendar read, their books, and the credits page. */
async function hisBuild() {
  vi.resetModules();
  vi.stubEnv("NEXT_PUBLIC_TEST_BUILD", "1");
  const saints = await import("@/lib/saints/saints");
  const { briefOf } = await import("@/lib/saints/brief");
  const credits = await import("@/lib/credits/photos");
  const books = await import("@/lib/reading/coverArt");
  return { saints: saints.SAINTS, briefs: saints.SAINTS.map(briefOf), credits: credits.photoCredits(), books: books.COVER_ART };
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("a picture that waits for somebody who knows icons", () => {
  it("is nowhere a reader looks: on no saint's page, on no book, in no list of covers, on no list of credits", () => {
    const seen = [...pictured(SAINTS).values(), ...Object.values(COVER_ART).map(worn), ...COVERS.map((c) => c.src), ...photoCredits().map((c) => c.file)];
    expect(seen.filter((src) => src && waiting.includes(src))).toEqual([]);
    // The registry's line and the row of its rights say so together, so neither is taken off without the other.
    const byIcon = (a: { icon: string }, b: { icon: string }) => a.icon.localeCompare(b.icon);
    expect(waitingIcons(registry).sort(byIcon)).toEqual([...rows].sort(byIcon));
  });

  it("leaves a reader the picture he has today", () => {
    const readers = new Set(pictured(SAINTS).values());
    for (const { icon, until } of rows) {
      if (!until) continue;
      expect(readers.has(until), `${icon} stands for ${until}, which no saint wears`).toBe(true);
      expect(fs.existsSync(path.join("public", until)), until).toBe(true);
    }
  });

  it("is in the build for Ven's own phone, on its saint's page, in the short list, on his books, its maker named", async () => {
    const his = await hisBuild();
    const readers = pictured(SAINTS);
    const all = pictured(his.saints);
    // Nobody loses a picture there, and none is another than the readers' but the old icon that waits to take its place.
    for (const [slug, icon] of readers) expect(all.get(slug), slug).toBe(instead.get(icon) ?? icon);
    const shown = [...all].filter(([, icon]) => waiting.includes(icon));
    expect(shown.map(([, icon]) => icon).sort()).toEqual(waiting);
    // His books wear what his page wears.
    for (const [key, art] of Object.entries(COVER_ART)) {
      const now = worn(art);
      if (now) expect(worn(his.books[key]), key).toBe(instead.get(now) ?? now);
    }
    for (const [slug, icon] of shown) {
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

  it("goes with no app for a store", () => {
    expect(fs.readFileSync("scripts/native-build.mjs", "utf8")).toMatch(/if \(!TEST_BUILD\) \{\n\s*const \{ files, bytes \} = pruneWaitingIcons\(path\.join\(ROOT, "out"\)/);
    const out = fs.mkdtempSync(path.join(os.tmpdir(), "waiting-icons-"));
    const kept = rows.flatMap(({ until }) => until ?? []);
    for (const src of [...waiting, ...kept]) {
      fs.mkdirSync(path.dirname(path.join(out, src)), { recursive: true });
      fs.writeFileSync(path.join(out, src), "x");
    }
    expect(pruneWaitingIcons(out, registry)).toEqual({ files: waiting.length, bytes: waiting.length });
    expect(waiting.filter((src) => fs.existsSync(path.join(out, src)))).toEqual([]);
    expect(kept.filter((src) => !fs.existsSync(path.join(out, src)))).toEqual([]);
    fs.rmSync(out, { recursive: true });
  });
});
