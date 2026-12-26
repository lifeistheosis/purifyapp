// The current release's headline, as the top of /whats-new shows it. What it brings is the note's own rows from 2.1
// (components/whats-new/ReleaseBoard.tsx): each opens the thing itself, where a pill here opened a picture of it, so
// `items` stays empty and the paragraph under the headline is gone (his word, 2026-12-25: "more simplified, more
// clean"). What follows is how it came to be.
//
// Added 2026-09-27 at the owner's ask, after the 1.4 announcement image went
// out with these pills on it: tapping one should show what it looks like.
// Every picture is a real screenshot of the live site or app, framed, in
// public/whats-new/<version>/. Replace the set with each release that has
// something to show; strings are catalog keys.
//
// The 2.1 set, as 2.0's: its headline and no pills (his word, 2026-12-18: "it should not show v2.0 as the latest
// version on the v2.1 version"). The 2.0 set had its headline and no pills, as 1.7's to 1.9's had: a pill
// opens a real screenshot, taken from the live site, and 2.0's features in
// the apps are live only once the store builds are. So the top of What's New
// says what 2.0 is in words (its strings in all 21 languages, held by
// highlightsSub.test.ts) and draws no pill. The 1.6 pills and their pictures
// left with the 1.6 set; the 1.6 release email keeps its own picture.

import manifest from "@/data/library/new.json";

import { featureRelease } from "./version";

export type Highlight = {
  /** The pill's own name, unique in its set. */
  id: string;
  /** Catalog key for the pill and the popup's heading. */
  label: string;
  /** Catalog key for the line under the picture. */
  caption: string;
  image: { src: string; width: number; height: number };
  /** Drawn in gold, the release's headline feature. */
  accent?: boolean;
};

export const RELEASE_HIGHLIGHTS = {
  version: "2.1",
  eyebrow: "whatsnew.highlights.eyebrow",
  title: "whatsnew.highlights.title",
  // Written here, after the line above, when they come: the release tools
  // read the pictures from this point on (scripts/lib/release-live.mjs).
  items: [] as Highlight[],
};

/**
 * A release's headline by its key in the word lists, or null for an older one, which has its note's own English line.
 *
 * The release before this one keeps its headline too: the page and the bell tell of it until this one's day
 * (lib/whatsNew/opens.ts), and with this one's line in its place twenty languages read it in English from the day the
 * website or a store takes the new version (found 2026-12-26). A new release's line goes into `whatsnew.highlights.title`
 * and the one that stood there into `whatsnew.highlights.before`.
 */
export function headlineKey(version: string): string | null {
  if (version === RELEASE_HIGHLIGHTS.version) return RELEASE_HIGHLIGHTS.title;
  return version === featureRelease(manifest.since.version) ? "whatsnew.highlights.before" : null;
}
