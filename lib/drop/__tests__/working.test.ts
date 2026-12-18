// The admin's Releases page opens on the release being made (his word, 2026-12-18: "The release is stuck on 2.0. So,
// yeah, let's fix that. And move to version 2.1."). It opened on the build's own version, and the website runs the
// last store release's version until the drop (CLAUDE.md, "The website runs 2.0 in silence"), so it stayed on 2.0
// after 2.0 was out. Now it opens on the newest release with a drop, and the drop carries the note it speaks for, so
// the website, which has no copy of the next release's note until the drop, checks it the same way.
import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { ENTRIES } from "@/lib/whatsNew/entries";
import { RELEASE_EMAIL } from "@/lib/whatsNew/releaseEmail";

import { checkDrop } from "../check";
import { carryNotes } from "../compose";
import { BUILD_RELEASE, CURRENT_DROP, DROPS, DROP_RELEASE, compareReleases, notesWithCarried } from "../current";

const newest = Object.keys(DROPS).sort(compareReleases).at(-1)!;

describe("the release the Releases page opens on", () => {
  it("orders releases as numbers", () => {
    expect(compareReleases("2.10", "2.9")).toBeGreaterThan(0);
    expect(compareReleases("2.1", "2.1")).toBe(0);
    expect(compareReleases("1.9", "2.0")).toBeLessThan(0);
  });

  it("is the newest with a drop, never older than this build's own", () => {
    expect(DROP_RELEASE).toBe(compareReleases(newest, BUILD_RELEASE) >= 0 ? newest : BUILD_RELEASE);
    expect(compareReleases(DROP_RELEASE, BUILD_RELEASE)).toBeGreaterThanOrEqual(0);
    expect(DROP_RELEASE).toBe("2.1");
    expect(CURRENT_DROP?.release).toBe("2.1");
  });

  it("carries the note it speaks for, as data/changelog/entries.json has it", () => {
    const drop = CURRENT_DROP!;
    for (const n of drop.notes) {
      expect(n.entry, `${n.version}: run node scripts/drop.mjs draft ${drop.release}`).toBeTruthy();
      const mine = ENTRIES.find((e) => e.version === n.version);
      // Where this build has the note (the branch), the drop's copy is that note, word for word.
      if (mine) expect(n.entry, `${n.version}: run node scripts/drop.mjs draft ${drop.release}`).toEqual(carryNotes(drop, ENTRIES).notes.find((x) => x.version === n.version)!.entry);
    }
  });

  it("checks clean on a website that has no copy of the note: the drop's own copy is read", () => {
    const drop = CURRENT_DROP!;
    const website = ENTRIES.filter((e) => !drop.covers.includes(e.version));
    expect(website.some((e) => drop.covers.includes(e.version))).toBe(false);
    const refused = (entries: Parameters<typeof checkDrop>[1]["entries"]) =>
      checkDrop(drop, { entries, email: RELEASE_EMAIL, today: "2026-12-18" }).filter((f) => f.level === "error");
    // Without it, every point and the drop itself would be refused for a note that "does not exist".
    expect(refused(notesWithCarried(website, drop) as typeof website)).toEqual([]);
    expect(notesWithCarried(website, drop).map((e) => e.version)).toEqual([...drop.covers, ...website.map((e) => e.version)]);
    // And where the build has it, nothing is carried twice.
    const withNote = [...drop.notes.map((n) => n.entry!), ...website];
    expect(notesWithCarried(withNote, drop).length).toBe(withNote.length);
  });

  it("is what the admin's route reads its notes with", () => {
    const route = fs.readFileSync(path.join(process.cwd(), "app/api/admin/drop/route.ts"), "utf8");
    expect(route).toContain("notesWithCarried(");
    expect(route).toContain("const drop = CURRENT_DROP;");
  });
});
