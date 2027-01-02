"use client";

import type { DownloadableBible } from "@/lib/bible/downloads/catalog";
import { currentTimeNow, getAudioSnapshot, play, seek, setLoopMode, setTrack } from "@/lib/prayers/persistentAudioStore";
import { readSpeed } from "@/lib/player/speed";
import { chapterAskedFor, readingsInChosenVoice } from "@/lib/readings/listen";
import { takeFor } from "@/lib/voices/reads";
import { FIRST_TAKE, sameTake, takeOfFolder, textShown, type BibleText, type Take } from "@/lib/voices/voices";

import { readAloudManifest, readAloudSrc, readingOfSrc, sameVerseIn, takeOfSrc, verseCaptions, type ReadAloudManifest } from "./chapters";
import { coverName, readAloudCover } from "./covers";
import { placeIn, watchPlaces } from "./resume";

/** Where the reader stopped in this chapter. Heard in another voice then, it is the start of the verse they were at. */
async function placeToBegin(book: string, chapter: number, take: Take, manifest: ReadAloudManifest | null): Promise<number> {
  const place = placeIn(book);
  if (!place || place.chapter !== chapter) return 0;
  const was = takeOfFolder(place.take ?? "") ?? FIRST_TAKE;
  if (sameTake(was, take)) return place.at;
  const then = await readAloudManifest(book, chapter, was);
  return then && manifest ? sameVerseIn(then, manifest, place.at) : 0;
}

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
 *
 * `text` is the Bible it is read from (N35): the page's own, or, for the
 * player's previous and next, the one that is being read. Who reads it is the
 * voice the reader chose, where that voice has (lib/voices/reads.ts).
 */
export async function startReading(
  book: string,
  chapter: number,
  title: string,
  t: (key: string) => string,
  text: BibleText = takeOfSrc(getAudioSnapshot().src)?.text ?? "kjv",
): Promise<void> {
  chapterAskedFor();
  const cover = readAloudCover(book);
  // Ask for the picture now, while the timings load, so Now Playing and the
  // lock screen have it when they open. In the apps it is the website's.
  if (typeof Image !== "undefined") {
    const warm = new Image();
    warm.decoding = "async";
    warm.src = cover.src;
  }
  const take = takeFor(book, chapter, text) ?? FIRST_TAKE;
  const manifest = await readAloudManifest(book, chapter, take);
  const at = await placeToBegin(book, chapter, take, manifest);
  setTrack(readAloudSrc(book, chapter, undefined, take), {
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
  if (at > 0) seek(at);
  setLoopMode("off");
  play();
}

/**
 * The voice was changed while the player holds a chapter (N35): it is loaded
 * in the one that reads it now, from the first word of the verse it was at,
 * and goes on where it was playing (`goOn`). Nothing else about it changes:
 * the title, the cover, the speed, the loop and the sleep timer are the
 * reader's as they were. What is not a chapter of the Bible just goes on.
 */
export async function readOnInChosenVoice(goOn: boolean): Promise<void> {
  const s = getAudioSnapshot();
  const reading = readingOfSrc(s.src);
  const was = takeOfSrc(s.src);
  const take = reading && was ? takeFor(reading.book, reading.chapter, was.text) : null;
  if (!reading || !was || !take || sameTake(was, take)) {
    if (goOn) play();
    return;
  }
  if (await readingsInChosenVoice(goOn)) return;
  const at = currentTimeNow();
  const [then, now] = await Promise.all([readAloudManifest(reading.book, reading.chapter, was), readAloudManifest(reading.book, reading.chapter, take)]);
  // Something else was put on meanwhile.
  if (getAudioSnapshot().src !== s.src) return;
  const cover = readAloudCover(reading.book);
  setTrack(readAloudSrc(reading.book, reading.chapter, undefined, take), {
    title: s.title ?? undefined,
    artist: s.artist ?? undefined,
    art: s.art ?? undefined,
    icon: s.icon ?? undefined,
    artFallback: s.artFallback ?? undefined,
    artSize: cover.size ?? undefined,
    captions: now ? verseCaptions(now) : undefined,
    seconds: now?.seconds,
    rate: s.rate,
  });
  const start = then && now ? sameVerseIn(then, now, at) : 0;
  if (start > 0) seek(start);
  if (goOn) play();
}

/**
 * Listen on a chapter, in the words the page shows it in: the English of the
 * app, or from N35 the World English Bible (lib/voices/voices.ts, textShown).
 * Only where a voice has read it, and never over a chapter shown in any other
 * downloaded Bible: the English over a Russian page would be another text than
 * the one shown (Updates 15's finding of 2026-11-13). The phone's own voices,
 * which read every chapter in any Bible from build 95 note 25, are gone (his
 * word of 2026-11-16). False where there is nothing to play, and the page
 * offers no Listen there.
 */
export async function listenToChapter(o: {
  book: string;
  chapter: number;
  title: string;
  t: (key: string) => string;
  /** The downloaded Bible the page shows the chapter in, or null for the English. */
  bible: DownloadableBible | null;
}): Promise<boolean> {
  const text = textShown(o.bible);
  if (!text || !takeFor(o.book, o.chapter, text)) return false;
  await startReading(o.book, o.chapter, o.title, o.t, text);
  return true;
}
