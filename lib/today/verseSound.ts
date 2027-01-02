import { wordsOf } from "@/lib/player/captions";
import type { CaptionSource } from "@/lib/prayers/persistentAudioStore";

import { englishPrint } from "./machineVerse";

/**
 * The Verse of the Day's own recording (2.2, N50). Ven, 2026-12-29: "better daily verse reading system rather then
 * playing a section in the full entire book it has its own dedicated sentence played out. and smooth". Until then Listen
 * played a stretch of the chapter's recording, which began and ended in the middle of somebody else's sentence.
 *
 * scripts/voices/verse_of_day.py reads each chosen verse as the card shows it, in the chapters' own voice, and writes a
 * sound (public/audio/listen/verse/, about 28 KB, streamed by the apps) and a row (data/today/verse-sound.json). The row
 * travels with the day's verse (verseOfDay.ts, and a content pack's day for an app that is older than the verse), so the
 * card knows at once that there is a sound, how long it is, its shape, and when each word is said. Nothing is asked of the
 * network but the sound itself.
 *
 * The sound's name has a print of its words in it: other words, another file. A verse whose words have changed since it was
 * read has no sound of its own, and is heard out of its chapter as before (verseListen.ts).
 */
export type VerseSound = {
  /** How long the recording is, in seconds. */
  s: number;
  /** When each word of the verse begins, and last when the last one ends, in hundredths of a second. */
  at: readonly number[];
  /** The sound's own shape, from the first word to the last: bars of it, each 0 to z by how loud it is there. */
  wave: string;
};

/** Where the sounds are. One of the streamed folders (lib/media/streamed.ts): the apps ask the website for them. */
export const VERSE_SOUNDS = "/audio/listen/verse/";

type Shown = { book: string; chapter: number; verse: number; text: string | null };

/** A verse's name among the sounds: its place, and the print of the words the card shows. */
export function verseSoundName(at: Shown): string | null {
  return at.text ? `${at.book}-${at.chapter}-${at.verse}-${englishPrint(at.text)}` : null;
}

/** Its address on the website. */
export function verseSoundPath(at: Shown): string | null {
  const name = verseSoundName(at);
  return name ? `${VERSE_SOUNDS}${name}.mp3` : null;
}

/**
 * A row as it arrives with a day, rebuilt field by field, or null when it is not one, or not of these words: every word has
 * its time, each after the one before it, all inside the recording.
 */
export function readVerseSound(v: unknown, text: string | null): VerseSound | null {
  if (typeof v !== "object" || v === null || Array.isArray(v) || !text) return null;
  const { s, at, wave } = v as Record<string, unknown>;
  if (typeof s !== "number" || !(s > 0 && s < 120)) return null;
  if (typeof wave !== "string" || !/^[0-9a-z]{8,64}$/.test(wave)) return null;
  if (!Array.isArray(at) || at.length !== wordsOf(text).length + 1) return null;
  if (!at.every((t, i) => Number.isInteger(t) && t >= (i ? at[i - 1] : 0) && t <= s * 100)) return null;
  return { s, at: at.slice() as number[], wave };
}

/** The verse as the player's own line, each word at its own time. */
export function verseSoundCaptions(text: string, sound: VerseSound): CaptionSource {
  const wordTimes = wordsOf(text).map((_, i): [number, number] => [sound.at[i] / 100, sound.at[i + 1] / 100]);
  return [{ time: sound.at[0] / 100, end: sound.at[sound.at.length - 1] / 100, text, wordTimes }];
}

/** How many of the verse's words have begun at `t` seconds. */
export function wordsSaid(sound: VerseSound, t: number): number {
  let n = 0;
  while (n < sound.at.length - 1 && sound.at[n] <= t * 100) n++;
  return n;
}

/** How far the voice is between its first word and its last, 0 to 1: the silence either side is no part of it. */
export function shareSaid(sound: VerseSound, t: number): number {
  const first = sound.at[0] / 100;
  const last = sound.at[sound.at.length - 1] / 100;
  return Math.min(1, Math.max(0, (t - first) / (last - first)));
}

/** The same shape in half as many bars, the louder of each two: for a narrow phone, where all of them would run together. */
export function halfWave(wave: string): string {
  return wave.replace(/(.)(.?)/g, (_, a: string, b: string) => (b > a ? b : a));
}

/** How tall the shape's box is drawn, in the units of its own bars. */
const TALL = 24;

/**
 * The shape as a picture to cut a ground by (a mask): each bar stands on the line's middle, its ends round, as wide on every
 * screen. A rest in the voice is a dot, never nothing.
 */
export function waveImage(wave: string): string {
  const mid = TALL / 2;
  const bars = [...wave]
    .map((bar, i) => {
      const half = Math.max(0.01, (parseInt(bar, 36) / 35) * (mid - 1));
      return `M${i + 0.5} ${(mid - half).toFixed(2)}V${(mid + half).toFixed(2)}`;
    })
    .join("");
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${wave.length} ${TALL}' preserveAspectRatio='none'><path d='${bars}' fill='none' stroke='#000' stroke-width='2' stroke-linecap='round' vector-effect='non-scaling-stroke'/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}
