import { readSpeed } from "@/lib/player/speed";
import { currentTimeNow, getAudioSnapshot, pause, play, seek, setLoopMode, setTrack, subscribeAudio } from "@/lib/prayers/persistentAudioStore";
import { readAloudManifest, readAloudSrc, takeOfSrc, verseAt, verseCaptions, type ReadAloudManifest } from "@/lib/readAloud/chapters";
import { readAloudCover } from "@/lib/readAloud/covers";
import { takeFor } from "@/lib/voices/reads";
import { FIRST_TAKE, type BibleText, type Take } from "@/lib/voices/voices";

import type { FlowItem } from "./flow";

/**
 * Today's readings, read aloud (1.8, the owner's yes of 2026-10-24): one tap
 * on Today plays the day's passages one after another, each only the verses
 * the Church reads that day, cut out of its chapter's recording by the verse
 * timings the read-aloud already carries (lib/readAloud/chapters.ts), and the
 * next chapter's when the passage runs on into it (./places.ts). A chapter
 * with no recording yet is left out.
 *
 * In a chapter opened from Today's walk, the chapter's own Listen plays the
 * same way (his note, 2026-12-23: "it kind of reads the whole verse instead of
 * like whatever was highlighted for that day"): the verses that are lit there,
 * and the rest of that reading (components/bible/useDayReading.ts).
 *
 * It plays through the app's one player, so the mini player, Now Playing and
 * the lock screen show it, with the evangelist or apostle on the cover.
 * Playing anything else ends it; so does the last verse of the last passage.
 * It plays at the reader's speed (lib/player/speed.ts), as Listen does, and
 * from 1.8 the player's previous and next step from one reading to the one
 * before or after it (listeningPlace, stepListening).
 */

/** One span to hear: a run of verses in one chapter. */
export type ListenPart = {
  book: string;
  chapter: number;
  from: number;
  /** Past the chapter's last verse means to the chapter's end. */
  to: number;
  /** What the player shows: the reference, then which reading it is. */
  title: string;
  artist: string;
  /** Which of the day's readings it is part of: the player steps from reading to reading, not from span to span. */
  reading?: number;
  /**
   * Only part of the verse, in seconds into the chapter's recording: a Verse
   * of the Day that shows part of a long verse is heard as it is shown (his
   * word, 2026-11-28: "when you click play it starts playing the whole verse
   * rather than what you see"). Kept inside the span's own times (partTimes).
   */
  cut?: { at: number; end: number };
  /** The Bible it is read from, where that is not the King James (N35). */
  text?: BibleText;
  /** The very recording it is cut out of, where no other will do: the verse of the day is measured in Heart's. Else the reader's own voice reads it. */
  take?: Take;
};

/** Who reads a part. */
function takeOfPart(part: ListenPart): Take {
  return part.take ?? takeFor(part.book, part.chapter, part.text ?? "kjv") ?? FIRST_TAKE;
}

/** Every span of every reading that has a recording, in the walk's order, in the Bible the page shows (`text`). */
export function listenParts(
  items: FlowItem[],
  names: (item: FlowItem) => { title: string; artist: string },
  text: BibleText = "kjv",
  heard: (book: string, chapter: number) => boolean = (book, chapter) => takeFor(book, chapter, text) !== null,
): ListenPart[] {
  return items.flatMap((item, reading) => {
    const { title, artist } = names(item);
    return item.places
      .filter((place) => heard(place.book, place.chapter))
      .flatMap((place) =>
        place.ranges.map(([from, to]) => ({ book: place.book, chapter: place.chapter, from, to, title, artist, reading, ...(text === "kjv" ? {} : { text }) })),
      );
  });
}

/**
 * The first span of the reading before (-1) or after (1) the one a span is
 * in, or null at either end. A span of no reading (a Verse of the Day) is one
 * of its own.
 */
function readingBeside(parts: readonly ListenPart[], at: number, by: -1 | 1): number | null {
  const same = (a: number, b: number) => a === b || (parts[a].reading !== undefined && parts[a].reading === parts[b].reading);
  const startOf = (i: number) => {
    while (i > 0 && same(i - 1, i)) i--;
    return i;
  };
  if (by < 0) {
    const start = startOf(at);
    return start > 0 ? startOf(start - 1) : null;
  }
  let next = at + 1;
  while (next < parts.length && same(next - 1, next)) next++;
  return next < parts.length ? next : null;
}

/**
 * Where a span starts and ends in its chapter's recording, in seconds: from
 * the first verse it reads to the end of its last. Null when the recording's
 * timings hold none of its verses.
 */
export function spanTimes(manifest: ReadAloudManifest, from: number, to: number): { start: number; end: number } | null {
  const inSpan = manifest.verses.filter((v) => v.n >= from && v.n <= to);
  if (!inSpan.length) return null;
  return { start: inSpan[0].at, end: inSpan[inSpan.length - 1].end };
}

/**
 * Where a part is heard: its span's times, or its cut's, kept inside them. A
 * cut that falls outside its verse (timings remade since it was measured) is
 * not trusted: the whole span is heard, never a word of another verse.
 */
export function partTimes(manifest: ReadAloudManifest, part: Pick<ListenPart, "from" | "to" | "cut">): { start: number; end: number } | null {
  const span = spanTimes(manifest, part.from, part.to);
  if (!span || !part.cut) return span;
  const { at, end } = part.cut;
  return at >= span.start && end <= span.end && at < end ? { start: at, end } : span;
}

type Run = {
  parts: ListenPart[];
  at: number;
  src: string;
  start: number;
  end: number;
  /** The player is at this span's first verse (a fresh chapter has to load first). */
  placed: boolean;
  /** The next span's timings are on their way. */
  loading: boolean;
  /** Where the player was when last seen, to tell the span's end from a pause. */
  last: number;
};

let run: Run | null = null;
let stopWatching: (() => void) | null = null;
/** The recording the day's readings ended on, until a chapter is asked for or something else is heard. */
let endedOn: string | null = null;

/**
 * Where the readings are, for the player's previous and next (1.8): the
 * recording being heard, and the reading before and after the one being
 * heard by their titles, or null at either end. Null when no reading is
 * being heard.
 */
export type ListeningPlace = { src: string; previous: string | null; next: string | null };

const titleBeside = (current: Run, by: -1 | 1): string | null => {
  const at = readingBeside(current.parts, current.at, by);
  return at === null ? null : current.parts[at].title;
};

let place: ListeningPlace | null = null;
const placeWatchers = new Set<() => void>();

/** Say where the readings are now, to whoever shows it, when it changes. */
function tellPlace(): void {
  const current = run;
  const next: ListeningPlace | null =
    current && current.at >= 0
      ? { src: current.src, previous: titleBeside(current, -1), next: titleBeside(current, 1) }
      : null;
  if (next?.src === place?.src && next?.previous === place?.previous && next?.next === place?.next) return;
  place = next;
  for (const watcher of placeWatchers) watcher();
}

/** Where the readings are now (ListeningPlace). */
export function listeningPlace(): ListeningPlace | null {
  return place;
}

/** Be told when the readings move on, start or stop. */
export function subscribeListening(watcher: () => void): () => void {
  placeWatchers.add(watcher);
  return () => {
    placeWatchers.delete(watcher);
  };
}

/** Whether today's readings are what the player is reading now. */
export function isListening(): boolean {
  return run !== null;
}

/**
 * Whether what the player holds is the day's readings, heard now or to their
 * end: the chapter's page does not then read on into the next chapter
 * (components/bible/ReadAloud.tsx, ReadAloudFollow), as it does when the
 * chapter itself was asked for.
 */
export function heardAsReadings(src: string | null): boolean {
  return src !== null && (run?.src === src || endedOn === src);
}

/** A chapter is asked for whole (lib/readAloud/play.ts): it is no longer the day's readings that are heard. */
export function chapterAskedFor(): void {
  endedOn = null;
}

/**
 * What a start came to (1.9, the gate's offline walk: Listen on Today changed
 * nothing a reader could see): a part was put on the player; none could be,
 * as none of their timings could be read (no connection, and the book not
 * saved on the phone), so the control that started it says so; or it was
 * started over or let go before it could say, which needs no answer.
 */
export type ListenStart = "playing" | "unheard" | "replaced";

/** Hear the parts from the first. Starting again starts over. */
export function startListening(parts: ListenPart[]): Promise<ListenStart> {
  stopListening();
  endedOn = null;
  if (!parts.length) return Promise.resolve("unheard");
  run = { parts, at: -1, src: "", start: 0, end: 0, placed: false, loading: false, last: 0 };
  stopWatching = subscribeAudio(watch);
  return playPart(0);
}

/** Let go of the readings; whatever is playing goes on as it is. */
export function stopListening(): void {
  stopWatching?.();
  stopWatching = null;
  clearEndTimer();
  run = null;
  tellPlace();
}

/**
 * A span's end, on the moment (2.0). The player says where it is about four
 * times a second, so a span stopped only on that news runs up to a quarter
 * of a second past its end: the walk of 2026-11-28 heard Luke 10:20 run 0.17 s
 * on, and a part that ends inside its verse would let the next word begin.
 * Once the end is nearer than the next news, a timer stops it there, by the
 * player's own clock (currentTimeNow).
 */
const NEAR = 0.45;
let endTimer: ReturnType<typeof setTimeout> | null = null;

function clearEndTimer(): void {
  if (endTimer) clearTimeout(endTimer);
  endTimer = null;
}

function stopAtEnd(current: Run, rate: number): void {
  const left = (current.end - currentTimeNow()) / rate;
  if (left > NEAR) return;
  endTimer = setTimeout(() => {
    endTimer = null;
    const s = getAudioSnapshot();
    if (run !== current || current.loading || !s.playing || s.src !== current.src) return;
    // Late by more than a moment's worth, or early: the player's own news decides.
    if (currentTimeNow() < current.end - 0.06) return stopAtEnd(current, rate);
    finishSpan(current);
  }, Math.max(0, left * 1000));
}

/** The span is heard: on to the next, or the readings' end. */
function finishSpan(current: Run): void {
  clearEndTimer();
  // Marked first, so the pause's own news does not move it on twice.
  current.loading = true;
  pause();
  void playPart(current.at + 1);
}

/**
 * The reading before (-1) or after (1) the one being heard, from its first
 * verse (1.8, the player's previous and next). Nothing at either end.
 */
export function stepListening(by: -1 | 1): void {
  const current = run;
  if (!current || current.at < 0) return;
  const to = readingBeside(current.parts, current.at, by);
  if (to === null) return;
  // Marked first, so the player's news of the change does not move it on twice.
  current.loading = true;
  void playPart(to);
}

/**
 * The voice was changed while the readings are heard (N35): the span goes on
 * in the one that reads it now, from the first word of the verse it was at.
 * False where no reading is on the player.
 */
export async function readingsInChosenVoice(goOn: boolean): Promise<boolean> {
  const current = run;
  if (!current || current.at < 0 || current.loading || getAudioSnapshot().src !== current.src) return false;
  const part = current.parts[current.at];
  // The verse of the day keeps the voice it is measured in.
  if (part.take) {
    if (goOn) play();
    return true;
  }
  current.loading = true;
  const t = currentTimeNow();
  const then = await readAloudManifest(part.book, part.chapter, takeOfSrc(current.src) ?? FIRST_TAKE);
  if (run !== current) return true;
  await playPart(current.at, { verse: (then && verseAt(then, t)) ?? undefined, still: !goOn });
  return true;
}

/** `verse`: begin at that verse of the span. `still`: put it on the player, and leave it at rest. */
async function playPart(i: number, o: { verse?: number; still?: boolean } = {}): Promise<ListenStart> {
  const current = run;
  if (!current) return "replaced";
  const part = current.parts[i];
  if (!part) {
    // The readings' end. When none of them was ever put on, what else is
    // playing was not theirs to pause: it goes on as it is.
    if (current.at >= 0) {
      endedOn = current.src;
      pause();
    }
    stopListening();
    return current.at >= 0 ? "playing" : "unheard";
  }
  current.loading = true;
  const take = takeOfPart(part);
  const manifest = await readAloudManifest(part.book, part.chapter, take);
  // Stopped, or started over, while the timings were on their way.
  if (run !== current) return "replaced";
  const times = manifest ? partTimes(manifest, part) : null;
  if (!manifest || !times) return playPart(i + 1);
  const src = readAloudSrc(part.book, part.chapter, undefined, take);
  const cover = readAloudCover(part.book);
  const from = o.verse === undefined ? undefined : manifest.verses.find((v) => v.n === o.verse)?.at;
  const start = Math.max(times.start, from ?? 0);
  Object.assign(current, { at: i, src, start, end: times.end, last: start });
  tellPlace();
  setTrack(src, {
    title: part.title,
    artist: part.artist,
    art: cover.src,
    artFallback: cover.fallback,
    artSize: cover.size ?? undefined,
    captions: verseCaptions(manifest),
    seconds: manifest.seconds,
    rate: readSpeed(),
  });
  setLoopMode("off");
  // A second span in the chapter already loaded can be placed at once; a
  // chapter that is still loading is placed when its length is known (watch).
  const loaded = getAudioSnapshot().duration > 0 && getAudioSnapshot().src === src;
  current.placed = loaded;
  current.loading = false;
  if (loaded) seek(start);
  if (!o.still) play();
  return "playing";
}

function watch(): void {
  // Every piece of news sets the end's timer again: a pause, a seek or a new speed moves it.
  clearEndTimer();
  const current = run;
  if (!current || current.loading || current.at < 0) return;
  const s = getAudioSnapshot();
  // Something else was put on: the readings give way to it.
  if (s.src !== current.src) {
    stopListening();
    return;
  }
  if (!current.placed) {
    if (s.duration > 0) {
      current.placed = true;
      seek(current.start);
    }
    return;
  }
  // The span's last verse is read, or the recording ran out at the chapter's
  // end (the player rewinds itself to 0 then, so the last place seen says it).
  const ranOut = !s.playing && s.currentTime === 0 && current.last >= current.end - 1;
  if (s.currentTime >= current.end || ranOut) {
    finishSpan(current);
    return;
  }
  current.last = s.currentTime;
  if (s.playing && current.end - s.currentTime < 1) stopAtEnd(current, s.rate || 1);
}
