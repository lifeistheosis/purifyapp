"use client";

import type { DownloadableBible } from "@/lib/bible/downloads/catalog";
import { play, seek, setLoopMode, setTrack } from "@/lib/prayers/persistentAudioStore";
import { readSpeed } from "@/lib/player/speed";
import { chapterAskedFor } from "@/lib/readings/listen";

import { hasReadAloud, readAloudManifest, readAloudSrc, verseCaptions } from "./chapters";
import { coverName, readAloudCover } from "./covers";
import { startOf, watchPlaces } from "./resume";

/**
 * Load a chapter's reading into the app's one player and play it (1.7):
 * Listen on the chapter's pill and in the computer's toolbar, a reading that
 * rolls on into the next chapter (components/bible/ReadAloud.tsx), and from
 * 1.8 the player's own previous and next (components/player/PlayerSteps.tsx).
 * It plays at the reader's speed, kept on the device (lib/player/speed.ts).
 *
 * Its cover is an icon of the book's saint or prophet, and the line under
 * the title names them (lib/readAloud/covers.ts).
 *
 * From 1.9 it begins where the reader stopped in that chapter, kept for each
 * book however the reading was stopped, the lock screen too
 * (lib/readAloud/resume.ts).
 */
export async function startReading(book: string, chapter: number, title: string, t: (key: string) => string): Promise<void> {
  chapterAskedFor();
  const cover = readAloudCover(book);
  // Ask for the picture now, while the timings load, so Now Playing and the
  // lock screen have it when they open. In the apps it is the website's.
  if (typeof Image !== "undefined") {
    const warm = new Image();
    warm.decoding = "async";
    warm.src = cover.src;
  }
  const manifest = await readAloudManifest(book, chapter);
  setTrack(readAloudSrc(book, chapter), {
    title,
    // The saint or prophet on the cover, "St. John the Theologian"; the plain
    // "Read aloud" where the cover is the manuscript plate.
    artist: coverName(cover, t) ?? t("readAloud.by"),
    art: cover.src,
    artFallback: cover.fallback,
    artSize: cover.size ?? undefined,
    captions: manifest ? verseCaptions(manifest) : undefined,
    seconds: manifest?.seconds,
    rate: readSpeed(),
  });
  watchPlaces();
  // Set before it has loaded, this is where the recording begins once it has.
  const at = startOf(book, chapter);
  if (at > 0) seek(at);
  setLoopMode("off");
  play();
}

/**
 * Listen on a chapter: Heart's recording, the only voice (his word of
 * 2026-11-16, about 22:35 UTC: "remove locally LLM voices ... only leave one
 * the standard prerecorded voices"). Only where the English has its
 * recording (lib/readAloud/chapters.ts: the New Testament today), and never
 * over a chapter shown in a downloaded Bible, which Heart does not read: the
 * English over a Russian page would be another text than the one shown
 * (Updates 15's finding of 2026-11-13). The phone's own voices, which read
 * every chapter in any Bible from build 95 note 25, are gone. False where
 * there is nothing to play, and the page offers no Listen there.
 */
export async function listenToChapter(o: {
  book: string;
  chapter: number;
  title: string;
  t: (key: string) => string;
  /** The downloaded Bible the page shows the chapter in, or null for the English. */
  bible: DownloadableBible | null;
}): Promise<boolean> {
  if (o.bible || !hasReadAloud(o.book, o.chapter)) return false;
  await startReading(o.book, o.chapter, o.title, o.t);
  return true;
}
