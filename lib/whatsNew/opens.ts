/**
 * One day for a whole update (the Herald, docs/HERALD.md; his word, 2026-12-25: "at January 1st we fully go live on
 * v2.1").
 *
 * A version's notes, its red outlines and numbers, the bell's light and its tour open together and by themselves, at
 * midnight in New York on the day in its note. So the website may carry the version any day before, in silence, and a
 * store may approve it early: until the day a reader is told of the version before it, and on the day nobody has to
 * press anything. The moment is written into data/library/new.json by scripts/new-in-release.mjs.
 */

import manifest from "@/data/library/new.json";

import { CURRENT_VERSION, featureRelease } from "./version";

export const OPENS_AT = Date.parse(manifest.opens);

/** Whether this build's version is told of yet. */
export const isTold = (now: number = Date.now()): boolean => now >= OPENS_AT;

/** The version a reader is told of: this build's, or until its day the one before it. */
export const toldVersion = (now?: number): string => (isTold(now) ? CURRENT_VERSION : manifest.since.version);

/** Whether a note may be shown: every one but this version's own before its day. */
export const mayTell = (version: string, now?: number): boolean => isTold(now) || featureRelease(version) !== manifest.release;
