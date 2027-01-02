import { useSyncExternalStore } from "react";

import bundled from "@/data/readAloud/index.json";
import others from "@/data/readAloud/takes.json";
import { isCarried } from "@/lib/media/carried";
import { streamedUrl } from "@/lib/media/streamed";
import { isNativeClient } from "@/lib/platform/native";
import type { CaptionSource } from "@/lib/prayers/persistentAudioStore";
import { FIRST_TAKE, FIRST_VOICE, takeFolder, takeOfFolder, VOICES, type Take } from "@/lib/voices/voices";

import { savedSrc } from "./offline";

/**
 * Read-aloud (1.7): a chapter read by a voice, verse by verse, each verse's
 * start and end known, so the reader lights the verse being read
 * (components/bible/ReadAloudFollow.tsx). The audio and its timings are made
 * ahead by Homebase/tools/tts-bakeoff/read_bible.py and shipped under
 * public/audio/read/<book>/<chapter>.{mp3,json}.
 *
 * Every chapter, not John 1 alone (the owner, 2026-10-20: "the reader's not
 * there anymore. So, let's get that"; John 1's voice for all of it, the New
 * Testament first). The whole Bible is about 86 hours of audio, so the files
 * live on the website alone and the apps ask for them there
 * (lib/media/streamed.ts), and the list of chapters that have a reading is
 * the website's too: data/readAloud/index.json is the copy a build carries,
 * public/audio/read/index.json the copy the apps ask the website for, so a
 * chapter read after an app was built still gets Listen. Both are written by
 * scripts/read-aloud-index.mjs from the files themselves.
 *
 * Free for every reader in Kokoro's "Heart", John 1's. She was the only voice
 * from his word of 2026-11-16 ("only leave one the standard prerecorded
 * voices") until N35: a TAKE (lib/voices/voices.ts) is another voice's reading,
 * or a reading of another Bible's words, and each has its own recording, its
 * own timings and its own list of chapters. Which one a chapter is heard in is
 * lib/voices/reads.ts's to say; here every address takes the take it is asked
 * for, and Heart's King James where none is named.
 */
export type ReadAloudVerse = { n: number; at: number; end: number; text?: string };
export type ReadAloudManifest = { voice: string; seconds: number; verses: ReadAloudVerse[] };

/** Where the website keeps the list of chapters that have a reading, and the other takes' lists, by their folders. */
export const READ_ALOUD_INDEX = "/audio/read/index.json";
export const READ_ALOUD_TAKES = "/audio/read/takes.json";

/**
 * Where the recordings are (1.8): Purify's own bucket on Cloudflare R2, at
 * audio.purifyapp.net, for the website and the apps alike. The New Testament
 * alone is 295 MB of sound and the whole Bible about 1.5 GB, too much for the
 * public repository the website is built from (the owner's yes of
 * 2026-10-24; Homebase/tools/r2/README.md has how it was set up and how files
 * go in). Each chapter's timings and the list of chapters stay on the website,
 * small and made with the app; only the sound is the bucket's. The bucket
 * answers the website's and both apps' origins (its CORS policy, in the
 * README), and the website lets its pages play from it
 * (lib/security/headers.ts, media-src).
 */
export const READ_ALOUD_RECORDINGS = "https://audio.purifyapp.net/read";

/** Where a take's files for a chapter are on the website, without their ending. */
function takePath(book: string, chapter: number, take: Take): string {
  const folder = takeFolder(take);
  return `/audio/read/${folder ? `${folder}/` : ""}${book}/${chapter}`;
}

/**
 * A chapter's recording: in the bucket, the same address on the website and in
 * the apps, Heart's King James at its root and every other take in its folder.
 * A new voice's first chapters are not in it: a build for Ven's own phone
 * carries those itself (lib/media/carried.ts), so he hears them before he says
 * whether the rest is read and kept there (docs/plans/v2.1/voices.md).
 */
export function readAloudRecording(book: string, chapter: number, take: Take = FIRST_TAKE): string {
  const own = `${takePath(book, chapter, take)}.mp3`;
  if (takeFolder(take) && isCarried(own)) return own;
  return `${READ_ALOUD_RECORDINGS}${own.slice("/audio/read".length)}`;
}

const RECORDING = new RegExp(
  `/(?:audio/)?read/((?:(?:${VOICES.map((v) => v.id)
    .filter((id) => id !== FIRST_VOICE)
    .join("|")})/)?(?:web/)?)([a-z0-9-]+)/(\\d+)\\.mp3(?:$|\\?)`,
);

/**
 * The chapter a recording reads, from its address: the bucket's
 * (…/read/<book>/<chapter>.mp3), or a copy saved on the phone
 * (…/audio/read/<book>/<chapter>.mp3), as the website's own was before 1.8.
 * The player steps to the chapters either side of it and opens it to read
 * (1.8, lib/player/steps.ts).
 */
export function readingOfSrc(src: string | null): { book: string; chapter: number } | null {
  const m = src ? RECORDING.exec(src) : null;
  return m ? { book: m[2], chapter: Number(m[3]) } : null;
}

/** Who reads in a recording, and which Bible's words, from its address: null where it is no chapter's. */
export function takeOfSrc(src: string | null): Take | null {
  const m = src ? RECORDING.exec(src) : null;
  return m ? takeOfFolder(m[1].replace(/\/$/, "")) : null;
}

/** The book a playing chapter belongs to, from its address (readingOfSrc). */
export function bookOfSrc(src: string | null): string | null {
  return readingOfSrc(src)?.book ?? null;
}

/** The chapters there are, by the folder of their take ("" for Heart's King James). */
type Lists = ReadonlyMap<string, ReadonlySet<string>>;
const CARRIED: Lists = new Map([
  ["", new Set(bundled as string[])],
  ...Object.entries(others as Record<string, string[]>).map(([folder, list]) => [folder, new Set(list)] as const),
]);
let lists: Lists = CARRIED;
const listeners = new Set<() => void>();
let asked = false;

/** What the website says it has now, added to what is known. Only well formed keys are taken, and a key is only ever added. */
function add(folder: string, list: unknown): void {
  if (!Array.isArray(list) || !takeOfFolder(folder)) return;
  const had = lists.get(folder);
  const merged = new Set(had);
  for (const key of list) if (typeof key === "string" && /^[a-z0-9-]+\/\d{1,3}$/.test(key)) merged.add(key);
  if (merged.size === (had?.size ?? 0)) return;
  lists = new Map(lists).set(folder, merged);
  for (const changed of listeners) changed();
}

/**
 * In the apps, ask the website once which chapters have a reading now, in every
 * take. The build's own lists stand until the answer comes, and stand alone
 * offline.
 */
function askTheWebsite(): void {
  if (asked || typeof window === "undefined" || !isNativeClient()) return;
  asked = true;
  const ask = (path: string, take: (answer: unknown) => void) =>
    fetch(streamedUrl(path, true), { cache: "no-cache" })
      .then((r) => (r.ok ? (r.json() as Promise<unknown>) : null))
      .then(take)
      .catch(() => {});
  void ask(READ_ALOUD_INDEX, (list) => add("", list));
  void ask(READ_ALOUD_TAKES, (all) => {
    if (all && typeof all === "object") for (const [folder, list] of Object.entries(all)) add(folder, list);
  });
}

export function hasReadAloud(book: string, chapter: number, take: Take = FIRST_TAKE): boolean {
  return lists.get(takeFolder(take))?.has(`${book}/${chapter}`) ?? false;
}

/** How many chapters a take has. */
export function chaptersRead(take: Take): number {
  return lists.get(takeFolder(take))?.size ?? 0;
}

/** Be told when the website names a chapter this build does not; the first who asks sends for its lists. */
export function onChaptersRead(changed: () => void): () => void {
  listeners.add(changed);
  askTheWebsite();
  return () => {
    listeners.delete(changed);
  };
}

/** Whether this build itself lists Heart's King James of a chapter, whatever the website has said since: what a page is first drawn by. */
export function wasCarried(book: string, chapter: number): boolean {
  return CARRIED.get("")?.has(`${book}/${chapter}`) ?? false;
}

/** hasReadAloud for a component, which draws again once the website's list names the chapter. */
export function useHasReadAloud(book: string, chapter: number): boolean {
  return useSyncExternalStore(
    onChaptersRead,
    () => hasReadAloud(book, chapter),
    () => wasCarried(book, chapter),
  );
}

/**
 * A chapter's recording: the bucket's (readAloudRecording); in the apps, the
 * copy saved on the phone when the reader saved its book for offline
 * listening (lib/readAloud/offline.ts), which is Heart's.
 */
export function readAloudSrc(book: string, chapter: number, native: boolean = isNativeClient(), take: Take = FIRST_TAKE): string {
  return (native && !takeFolder(take) ? savedSrc(book, chapter) : null) ?? readAloudRecording(book, chapter, take);
}

const manifests = new Map<string, Promise<ReadAloudManifest | null>>();

/** A chapter's timings in a take: each voice says each verse at a time of its own. */
export function readAloudManifest(book: string, chapter: number, take: Take = FIRST_TAKE): Promise<ReadAloudManifest | null> {
  const key = takePath(book, chapter, take);
  let p = manifests.get(key);
  if (!p) {
    const saved = isNativeClient() && !takeFolder(take) ? savedSrc(book, chapter, "json") : null;
    const asked = fetch(saved ?? streamedUrl(`${key}.json`))
      .then((r) => (r.ok ? (r.json() as Promise<ReadAloudManifest>) : null))
      .catch(() => null);
    p = asked;
    manifests.set(key, asked);
    // Timings that could not be read (no connection) are asked for again at
    // the next Listen, not kept as missing until the app starts again (1.9).
    void asked.then((m) => {
      if (!m && manifests.get(key) === asked) manifests.delete(key);
    });
  }
  return p;
}

/**
 * The same verse in another take's recording of the chapter: where it starts there, when this one is at `t`. So a reading
 * goes on in another voice from the first word of the verse it was at (N35).
 */
export function sameVerseIn(from: ReadAloudManifest, into: ReadAloudManifest, t: number): number {
  const n = verseAt(from, t);
  return into.verses.find((v) => v.n === n)?.at ?? 0;
}

/**
 * A chapter's verses as the player's timed lines (1.8): each verse's words,
 * where it starts and ends, and its number, for Now Playing's words and its
 * "Verse 4 of 51". One place for the chapter Listen plays and for today's
 * readings (lib/readings/listen.ts), so the two read alike.
 */
export function verseCaptions(manifest: ReadAloudManifest): CaptionSource {
  return manifest.verses.map((v) => ({ time: v.at, end: v.end, text: v.text ?? "", n: v.n }));
}

/**
 * The verse being read at a moment: the last whose start has passed. The
 * pause after a verse still belongs to it.
 */
export function verseAt(manifest: ReadAloudManifest, t: number): number | null {
  let found: number | null = null;
  for (const v of manifest.verses) {
    if (v.at <= t + 0.05) found = v.n;
    else break;
  }
  return found;
}
