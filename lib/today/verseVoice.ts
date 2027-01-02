"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";

import { useOwnPlayer } from "@/lib/player/pagePlayer";
import { getAudioSnapshot, pause, play, seek, setLoopMode, setTrack, subscribeAudio, unload, type AudioSnapshot } from "@/lib/prayers/persistentAudioStore";
import { readAloudCover } from "@/lib/readAloud/covers";
import { isListening } from "@/lib/readings/listen";
import { streamedUrl } from "@/lib/media/streamed";

import { verseSoundCaptions, verseSoundPath, type VerseSound } from "./verseSound";

/**
 * The Verse of the Day, read alone (2.2, N50): its own sentence, out of its own recording, on the app's one player.
 *
 * ONE PLAYER, and nothing lost by it. The verse is a few seconds long, so it is a word said in between: what the player held
 * before it (a chant half heard, a chapter) is there again when it is over, where it was, playing if it was playing. A reader
 * who had nothing on has nothing on after it: no bar stays behind for a verse that has been read.
 *
 * ITS OWN SMALL PLAYER is the card itself (components/today/VerseVoice.tsx), so while the card is on the screen the small
 * player at the foot steps aside for it (useOwnPlayer), and shows it if the reader goes on to another page.
 *
 * ITS OWN PACE. The recording is made at a calm one, and is played as it was made, whatever speed the reader has set for
 * whole chapters.
 *
 * AT ONCE. The recording is asked for as the card comes into sight (warmVerse), so the tap is answered by the voice and not
 * by a wait.
 */
export type VersePhase =
  /** Nothing of it is heard. */
  | "rest"
  | "reading"
  /** Stopped by the reader on the way. */
  | "paused"
  /** Its last word is said: a moment of its own, and then it is at rest. */
  | "done";

/** How long the end stands before the player goes back to what it held. */
export const VERSE_DONE_MS = 700;

type Run = {
  src: string;
  /** What the player held before it. */
  held: AudioSnapshot | null;
  /** Its sound has come: before that, standing still at the start is waiting, and after it, being back there is the end. */
  began: boolean;
  /** It is over, and the player goes back in a moment. */
  over: ReturnType<typeof setTimeout> | null;
  /** Tells whoever asked whether it could be heard. */
  answer: (heard: boolean) => void;
};

let run: Run | null = null;
let stopWatching: (() => void) | null = null;
const watchers = new Set<() => void>();
const tell = () => {
  for (const w of watchers) w();
};

/** What the player holds, to be given back. Not today's readings: they are a walk of their own, and any other Listen ends it (lib/readings/listen.ts). */
function heldNow(): AudioSnapshot | null {
  const s = getAudioSnapshot();
  return s.src && !s.failed && !isListening() ? s : null;
}

function forget(): void {
  if (run?.over) clearTimeout(run.over);
  stopWatching?.();
  stopWatching = null;
  run = null;
}

/** The player goes back to what it held, or to nothing. */
function giveBack(): void {
  const held = run?.held;
  forget();
  if (!held?.src) unload();
  else {
    setTrack(held.src, {
      title: held.title ?? undefined,
      artist: held.artist ?? undefined,
      art: held.art ?? undefined,
      icon: held.icon ?? undefined,
      artFallback: held.artFallback ?? undefined,
      captions: held.captions ?? undefined,
      rtl: held.rtl,
      seconds: held.seconds,
      rate: held.rate,
    });
    setLoopMode(held.loopMode);
    if (held.currentTime > 0) seek(held.currentTime);
    // A timer set to stop at the end of what plays has stopped it: it waits, where it was.
    if (held.playing && held.sleep.kind !== "end") play();
  }
  tell();
}

function watch(): void {
  const now = run;
  if (!now) return;
  const s = getAudioSnapshot();
  if (s.src !== now.src) {
    // Something else was put on: it stays, and what was held before the verse is let go.
    forget();
    now.answer(true);
  } else if (s.failed) {
    giveBack();
    now.answer(false);
  } else if (s.playing) {
    if (s.currentTime > 0) {
      now.began = true;
      now.answer(true);
    }
  } else if (now.began && s.currentTime === 0 && !now.over) {
    now.over = setTimeout(giveBack, VERSE_DONE_MS);
  }
  tell();
}

/** Where a verse's reading stands. */
export function versePhase(src: string | null): VersePhase {
  if (!src || run?.src !== src) return "rest";
  if (run.over) return "done";
  return getAudioSnapshot().playing || !run.began ? "reading" : "paused";
}

export type VerseToHear = { book: string; chapter: number; verse: number; text: string; sound: VerseSound; title: string; artist: string };

/** Read it from its first word, pause it, or go on from the pause. Answers whether it could be heard. */
export function toggleVerse(src: string, at: VerseToHear): Promise<boolean> {
  if (run?.src === src) {
    if (run.over) {
      // Asked for again in its last moment: once more, from the start.
      clearTimeout(run.over);
      run.over = null;
      play();
    } else if (!run.began) giveBack();
    else if (getAudioSnapshot().playing) pause();
    else play();
    tell();
    return Promise.resolve(true);
  }
  // A verse being read when another is asked for: what was held before the first is still what is given back.
  const held = run ? run.held : heldNow();
  forget();
  const cover = readAloudCover(at.book);
  setTrack(src, {
    title: at.title,
    artist: at.artist,
    art: cover.src,
    artFallback: cover.fallback,
    artSize: cover.size ?? undefined,
    captions: verseSoundCaptions(at.text, at.sound),
    seconds: at.sound.s,
    rate: 1,
  });
  setLoopMode("off");
  return new Promise((answer) => {
    run = { src, held, began: false, over: null, answer };
    stopWatching = subscribeAudio(watch);
    play();
    tell();
  });
}

/** Its card leaves the screen: a verse that waits is put away, and one being read goes on, in the small player. */
function leave(src: string): void {
  if (run?.src === src && !(run.began && getAudioSnapshot().playing)) giveBack();
}

// --- The recording, asked for ahead --------------------------------------------

let warmed: HTMLAudioElement | null = null;

const savesData = () => (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;

/** Ask for the recording before it is played: the player's own element finds it there. Not on a phone told to save data. */
export function warmVerse(src: string): void {
  if (warmed?.src.endsWith(src) || savesData()) return;
  warmed = new Audio();
  warmed.preload = "auto";
  warmed.src = src;
  warmed.load();
}

/** It was asked for ahead and could not be had: ask once more, and answer whether it can be now. */
function askAgain(a: HTMLAudioElement): Promise<boolean> {
  return new Promise((done) => {
    a.addEventListener("loadedmetadata", () => done(true), { once: true });
    a.addEventListener("error", () => done(false), { once: true });
    a.load();
  });
}

const watchPhase = (w: () => void) => {
  watchers.add(w);
  return () => {
    watchers.delete(w);
  };
};

export type VerseVoice = {
  /** The verse's own recording, or null where it has none. */
  sound: VerseSound | null;
  phase: VersePhase;
  /** Answers whether it could be heard: false with no connection and nothing kept, for the card to say so. */
  toggle: () => Promise<boolean>;
  warm: () => void;
};

/** The card's own player. */
export function useVerseVoice(at: VerseToHear | null): VerseVoice {
  const path = at ? verseSoundPath(at) : null;
  const src = path ? streamedUrl(path) : null;
  useOwnPlayer(path ? [path] : []);
  const phase = useSyncExternalStore(
    watchPhase,
    () => versePhase(src),
    () => "rest" as const,
  );
  useEffect(() => (src ? () => leave(src) : undefined), [src]);
  const warm = useCallback(() => {
    if (src) warmVerse(src);
  }, [src]);
  return {
    sound: at?.sound ?? null,
    phase,
    warm,
    toggle: async () => {
      if (!src || !at) return true;
      const refused = versePhase(src) === "rest" && warmed?.src.endsWith(src) && warmed.error ? warmed : null;
      if (refused && !(await askAgain(refused))) return false;
      return toggleVerse(src, at);
    },
  };
}

/** Test seam. */
export function resetVerseForTests(): void {
  forget();
  warmed = null;
}
