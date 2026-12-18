import index from "@/data/changelog/release-index.json";

/** One release as the bell's history says it: its number, its day and its name. */
export type ReleaseIndexRow = { version: string; date: string; title: string };

/**
 * Every release, newest first (2.1, the bell's history of updates; docs/plans/v2.1/notifications-revamp/). A small
 * copy of each note's version, date and name in data/changelog/entries.json, so the bell, which every screen
 * carries, does not carry every note (AGENTS.md, "A page carries what it shows"). `release.mjs note` writes both;
 * lib/whatsNew/__tests__/releaseIndex.test.ts holds them in step.
 */
export const RELEASE_INDEX: readonly ReleaseIndexRow[] = index as ReleaseIndexRow[];
