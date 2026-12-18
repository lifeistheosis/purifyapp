/**
 * The drops the app itself can show: the admin panel's Drop tab reads the
 * release's drop from here, where the bundler can see it.
 *
 * lib/drop/files.ts reads a drop off the disk, which a test and a script can
 * do and a page in a browser cannot. So each release that has a drop.json is
 * named once here. lib/drop/__tests__/current.test.ts fails when a release
 * has a drop on disk and this file does not carry it, or carries a stale
 * copy, so a new release cannot forget the line.
 *
 * No `server-only` and no node imports: the tab is a client component.
 */

import drop15 from "@/docs/plans/v1.5/drop.json";
import drop16 from "@/docs/plans/v1.6/drop.json";
import drop17 from "@/docs/plans/v1.7/drop.json";
import drop18 from "@/docs/plans/v1.8/drop.json";
import drop19 from "@/docs/plans/v1.9/drop.json";
import drop20 from "@/docs/plans/v2.0/drop.json";
import drop21 from "@/docs/plans/v2.1/drop.json";
import { CURRENT_VERSION, featureRelease } from "@/lib/whatsNew/version";

import type { Drop } from "./kit";

export const DROPS: Readonly<Record<string, Drop>> = {
  "1.5": drop15 as unknown as Drop,
  "1.6": drop16 as unknown as Drop,
  "1.7": drop17 as unknown as Drop,
  "1.8": drop18 as unknown as Drop,
  "1.9": drop19 as unknown as Drop,
  "2.0": drop20 as unknown as Drop,
  "2.1": drop21 as unknown as Drop,
};

/** Compares two releases as numbers: "2.10" comes after "2.9". */
export function compareReleases(a: string, b: string): number {
  const [x, y] = [a, b].map((r) => r.split(".").map(Number));
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    const d = (x[i] ?? 0) - (y[i] ?? 0);
    if (d) return d;
  }
  return 0;
}

/** The release this build is: a patch belongs to its release, and so does its drop. */
export const BUILD_RELEASE = featureRelease(CURRENT_VERSION);

/**
 * The release being made, which the admin's Releases page opens on: the newest that has a drop, and never one older
 * than this build's own. The website runs the last store release's version until the drop (CLAUDE.md, "The website
 * runs 2.0 in silence"), so the build's version alone held the page on 2.0 once 2.0 was out (his word, 2026-12-18:
 * "The release is stuck on 2.0. So, yeah, let's fix that. And move to version 2.1."). The drop carries its own note
 * while the website does not have it (./kit.ts, Drop.notes[].entry).
 */
export const DROP_RELEASE: string = [BUILD_RELEASE, ...Object.keys(DROPS)].sort(compareReleases).at(-1) ?? BUILD_RELEASE;

/** The drop of the release being made, or null when it has none yet. */
export const CURRENT_DROP: Drop | null = DROPS[DROP_RELEASE] ?? null;

/** The notes the drop's rules read: the build's own, and any note the drop carries that the build does not have yet. */
export function notesWithCarried<E extends { version: string }>(entries: readonly E[], drop: Drop | null): (E | NonNullable<Drop["notes"][number]["entry"]>)[] {
  if (!drop) return [...entries];
  const have = new Set(entries.map((e) => e.version));
  const carried = drop.notes.flatMap((n) => (n.entry && !have.has(n.version) ? [n.entry] : []));
  return [...carried, ...entries];
}
