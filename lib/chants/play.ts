"use client";

import { useSyncExternalStore } from "react";

import { openNowPlaying } from "@/lib/player/sheet";
import { currentSrc, play, setLoopMode, setTrack, usePersistentAudio } from "@/lib/prayers/persistentAudioStore";

import { clearedNow } from "./clearedClient";
import { captionsFor, chantMediaUrl, loadTiming, sameRecording, type WordsPrefs, type WordsView } from "./media";
import { chantSrc } from "./offline";
import type { ChantIndexVariant, ChantLine, ChantTiming } from "./types";
import { onWordsPrefs, wordsPrefs } from "./wordsPrefs";

/**
 * Play one recording of a chant through the app's one player (1.7): the mini
 * player above the tabs, Now Playing, the lock screen. Used by a chant's page
 * and by Pray with chant.
 *
 * Called from the tap itself, and only for a recording the live list says may
 * play (lib/chants/live.ts): a phone lets a page start sound only in answer
 * to a touch, and an await before play() can lose that. So the recording
 * starts at once, and its timed words follow when the timing file arrives
 * (usually at once too: a chant's page asks for it as it opens).
 */
export type PlayRequest = {
  slug: string;
  /** The chant's name in the reader's language. */
  title: string;
  variant: ChantIndexVariant;
  /** The words, when the caller has them (a chant's page). */
  lines?: ChantLine[];
  /**
   * Their timing, when the caller has it in hand: cleared words switched on
   * in the admin carry their own (build 86 note 78, lib/chants/cleared.ts).
   * Otherwise the version's timing file is read.
   */
  timing?: ChantTiming;
  /** Its picture: a square for the lock screen, and the icon whole for the player. */
  cover?: { src: string; whole?: string };
  prefs: WordsPrefs;
  /** Round and round until stopped: Pray with chant, under a prayer. */
  loop?: boolean;
  /** Open Now Playing on its words. A chant's page, which lights the words
   *  itself, keeps the page (1.8). */
  open?: boolean;
};

/**
 * Who sings it. Never "Purify" for a recording Purify did not make: the
 * performer when known, else the version's own name ("Français").
 */
export function artistOf(variant: Pick<ChantIndexVariant, "performer" | "label" | "setting">): string {
  if (variant.performer) return variant.performer;
  return [variant.setting, variant.label].filter(Boolean).join(" · ");
}

/**
 * The words in a timing file: the Church's, held line for line by the data test, and since 2.2 (N49) each line's sound
 * and English with it (timing.server.ts). So a chant begun on the Chants home, by the player's own next or under a
 * prayer reads as one begun on its own page does.
 */
export function wordsOfTiming(timing: ChantTiming): ChantLine[] {
  return timing.lines.map(({ text, translit, en }) => ({ text, ...(translit ? { translit } : {}), ...(en ? { en } : {}) }));
}

/**
 * Each version's words of every chant whose page the reader has opened, kept
 * while the app is open, so the player's own previous and next
 * (components/player/PlayerSteps.tsx) and Pray with chant hand over the words
 * a chant's page does: the English with them, and the switch on the player's
 * Words screen stays when the player steps to the next version (2026-12-03).
 * Only what the pages carry already; a chant whose page was not opened plays
 * with the words in its timing file (wordsOfTiming).
 */
const seenWords = new Map<string, Map<string, { lines: ChantLine[]; timing?: ChantTiming }>>();

/** A chant's page, as it shows: its versions' words, as it shows them (cleared words included). */
export function rememberChantWords(slug: string, variants: readonly { id: string; lines: ChantLine[]; clearedTiming?: ChantTiming }[]): void {
  seenWords.set(slug, new Map(variants.map((v) => [v.id, { lines: v.lines, timing: v.clearedTiming }])));
}

export function playChant(req: PlayRequest): void {
  // The copy saved on the phone, when there is one (1.9, lib/chants/offline.ts).
  const src = chantSrc(req.slug, req.variant);
  const meta = {
    title: req.title,
    artist: artistOf(req.variant),
    art: req.cover?.src,
    icon: req.cover?.whole,
    rtl: Boolean(req.variant.rtl),
    seconds: req.variant.audio.durationSec,
    // A sung chant is never sped up (1.8): always as recorded, whatever the
    // read-aloud's speed (lib/player/speed.ts).
    rate: 1,
  };
  setTrack(src, meta);
  if (req.loop) setLoopMode("inf");
  play();
  if (req.open) openNowPlaying({ view: "words" });

  // The words as sung, where their clearance is on (note 78), whoever asked:
  // a chant's page hands them over already, Pray with chant hands none.
  const cleared = clearedNow(req.slug, req.variant.id);
  // The player's own previous and next, and Pray with chant, hand over no
  // words: they are the chant's page's, when the reader has opened it.
  const seen = req.lines ? undefined : seenWords.get(req.slug)?.get(req.variant.id);
  const lines = cleared?.lines ?? req.lines ?? seen?.lines;
  const inHand = cleared?.timing ?? req.timing ?? seen?.timing;
  if (inHand && lines) {
    keepPlayerWords({ src, lines, timing: inHand, label: req.variant.label, language: req.variant.language });
    setTrack(src, { ...meta, captions: captionsFor(lines, inHand, req.prefs) });
    return;
  }

  if (!req.variant.timing) return;
  void loadTiming(req.variant.timing).then((timing) => {
    // Gone, or another recording chosen since the tap: nothing to hand over.
    if (!timing || currentSrc() !== src) return;
    const words = lines ?? wordsOfTiming(timing);
    keepPlayerWords({ src, lines: words, timing, label: req.variant.label, language: req.variant.language });
    // Still the same recording: setTrack with the same address keeps the
    // playback where it is and only hands over the words.
    setTrack(src, { ...meta, captions: captionsFor(words, timing, req.prefs) });
  });
}

/**
 * The words of the chant in the player, kept with its recording so the
 * player's own Words screen can show them another way (2026-12-03, the
 * owner: "allow the user to change the lyric mode on here"): the words as
 * sung, their sound, or each word over its sound, by the same switch and the
 * same kept choice as on the chant's page (lib/chants/wordsPrefs.ts), so the
 * two always agree. A chant's page hands its words over, the player's own
 * steps and Pray with chant find them where that page was opened
 * (rememberChantWords), and every other start has its timing file's.
 */
export type PlayerWords = { src: string; lines: ChantLine[]; timing: ChantTiming; label: string; language: string };

let playerWords: PlayerWords | null = null;
const wordsListeners = new Set<() => void>();
let following = false;

/** How these words are shown: the kept choice, or as sung for a version with no sound written out. */
function shownFor(lines: ChantLine[]): WordsPrefs {
  const view: WordsView = lines.some((l) => l.translit) ? wordsPrefs().view : "original";
  return { view, en: true };
}

function keepPlayerWords(next: PlayerWords): void {
  playerWords = next;
  for (const l of wordsListeners) l();
  if (following) return;
  following = true;
  // Whichever switch changed the choice, the words in the player follow it at
  // once, where the recording is: setTrack with the same address only hands
  // over the words.
  onWordsPrefs(() => {
    const kept = playerWords;
    if (!kept || currentSrc() !== kept.src) return;
    setTrack(kept.src, { captions: captionsFor(kept.lines, kept.timing, shownFor(kept.lines)) });
  });
}

function subscribeWords(listener: () => void) {
  wordsListeners.add(listener);
  return () => {
    wordsListeners.delete(listener);
  };
}

/** The chant's words in the player, when this recording has their sound written out: the switch is drawn. */
export function usePlayerWords(src: string | null): PlayerWords | null {
  const kept = useSyncExternalStore(subscribeWords, () => playerWords, () => null);
  return kept && src && kept.src === src && kept.lines.some((l) => l.translit) ? kept : null;
}

/** Ask for a recording's timing file ahead of the tap. */
export function warmTiming(variant: Pick<ChantIndexVariant, "timing">): void {
  if (variant.timing) void loadTiming(variant.timing);
}

/**
 * Whether this recording is the one in the player, and whether it is
 * sounding: for a Play that turns to Pause, and words that light as they
 * are sung.
 */
export function useChantPlayback(variant: Pick<ChantIndexVariant, "audio"> | null): {
  loaded: boolean;
  playing: boolean;
  position: number;
} {
  const audio = usePersistentAudio();
  if (!variant || !audio.src) return { loaded: false, playing: false, position: 0 };
  // Streamed, or from its copy on the phone (1.9).
  const loaded = audio.src === chantMediaUrl(variant.audio.src) || sameRecording(audio.src, variant.audio.src);
  return { loaded, playing: loaded && audio.playing, position: loaded ? audio.currentTime : 0 };
}
