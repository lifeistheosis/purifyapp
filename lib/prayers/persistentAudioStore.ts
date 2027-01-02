"use client";

import { useSyncExternalStore } from "react";

import { keepLevel, keptLevel } from "@/lib/player/volume";

/**
 * Persistent in-memory audio player. Keeps a single `HTMLAudioElement`
 * alive at module scope (outside React) so playback survives route
 * changes, component unmounts, and any UI reorganisation. The actual
 * `<audio>` is never inserted into the DOM — modern browsers play
 * an `HTMLAudioElement` regardless of its mount state, so there is
 * nothing for React to tear down on navigation.
 *
 * Why this lives at module scope rather than in a layout-mounted
 * component:
 *
 *  - `AnthemPage` currently owns an `<audio ref>` inside its
 *    `AudioPlayer` component. The moment the user navigates away,
 *    React unmounts the page, the ref is dropped, and the
 *    underlying audio element is GC'd. Audio stops mid-line.
 *  - A layout-mounted React component would work, but every UI
 *    surface that wants to start a track would need to thread
 *    state through context. The store pattern (already used by
 *    `installPromptStore` and `ReaderPrefs`) is simpler: one
 *    module, multiple subscribers via `useSyncExternalStore`.
 *
 * Consumers (1.7):
 *  - `lib/chants/play.ts` loads a chant's recording with its cover and
 *    timed words, for the chant pages and Pray with chant.
 *  - `components/prayers/NowPlayingBar.tsx`, the mini player, and
 *    `components/player/NowPlayingSheet.tsx`, Now Playing with its live
 *    captions (`components/player/LiveCaptions.tsx`), render against
 *    this one snapshot: no local audio ref, no local play state.
 */

export type LoopMode = "off" | "inf" | 3 | 7 | 12;

/** One timed line of words: a chant's lines, the read-aloud's verses.
 *  `time` is where the line starts, in seconds, and `end`, when the timing
 *  file knows it, where the singing or reading of it stops. `text` is what is
 *  sung or read, in its own words. `en` (1.8, Sing along) is the English of a
 *  line sung in another language, drawn over it as the line to read, the
 *  sung words under it. `sub` goes under the sung words: a transliteration
 *  where the script is not Latin. `n` is a verse's number, for "Verse 4 of
 *  51" over the words. Where a chant's reader chose (notes 56 and 59),
 *  `latin` says `text` is the sung words' sound in Latin letters, and `pairs`
 *  is each sung word's sound, word for word, drawn under that word.
 *  `wordTimes` (build 86 note 78) is each word of `text`'s own start and
 *  end, from a chant's version 2 timing file, word for word. */
export type CaptionSource = {
  time?: number;
  end?: number;
  text: string;
  en?: string;
  sub?: string[];
  n?: number;
  latin?: boolean;
  pairs?: string[];
  wordTimes?: [number, number][];
}[];

/** Whether the player stops by itself at the end of the track. A timer of
 *  so many minutes is lib/player/sleep.ts's (1.7): it times the ambience
 *  too, so it outlives the track. */
export type SleepTimer = { kind: "off" } | { kind: "end" };

export type AudioSnapshot = {
  /** Current src, or null if nothing has been loaded. */
  src: string | null;
  title: string | null;
  artist: string | null;
  playing: boolean;
  currentTime: number;
  duration: number;
  /** How long it is by its own record, in seconds, or 0: said while the file has not said it itself (2.2, N49). */
  seconds: number;
  volume: number;
  loopMode: LoopMode;
  /** The picture of what plays, square (1.7): the lock screen's too. */
  art: string | null;
  /** The same picture whole, four wide by five high, where there is one (2.2, N49: a chant's icon, lib/chants/wholeIcon.ts). */
  icon: string | null;
  /** A bundled picture shown when `art` cannot load (1.7): a read-aloud
   *  cover is on the website, and an app with no signal shows the plate. */
  artFallback: string | null;
  /** Timed lines for the live captions (1.7), or null for none. */
  captions: CaptionSource | null;
  /** Right-to-left captions (Arabic). Each line also sets its own
   *  direction, so a Latin transliteration under it reads left to right. */
  rtl: boolean;
  /** Playback speed: 1 is as recorded. */
  rate: number;
  sleep: SleepTimer;
  /**
   * The reader asked for the track and it could not be loaded, after the
   * player's own tries (below, "A recording that would not load"). Play is
   * still theirs to tap: it loads the recording again.
   */
  failed: boolean;
};

let audioEl: HTMLAudioElement | null = null;
const subscribers = new Set<() => void>();
let snapshot: AudioSnapshot = {
  src: null,
  title: null,
  artist: null,
  playing: false,
  currentTime: 0,
  duration: 0,
  seconds: 0,
  // The level kept on this device, from the first frame after the page wakes
  // (the server's snapshot stays full; useSyncExternalStore moves between them).
  volume: typeof window === "undefined" ? 1 : keptLevel(),
  loopMode: "off",
  art: null,
  icon: null,
  artFallback: null,
  captions: null,
  rtl: false,
  rate: 1,
  sleep: { kind: "off" },
  failed: false,
};
// Remaining replays for finite loop counts. Module-level so the
// `ended` listener reads the latest value without being re-bound.
let repeatsLeft = 0;

function emit() {
  for (const cb of subscribers) {
    try {
      cb();
    } catch {
      /* ignore subscriber errors */
    }
  }
}

function update(patch: Partial<AudioSnapshot>) {
  snapshot = { ...snapshot, ...patch };
  emit();
}

/**
 * A recording that would not load (1.9, the owner's report of 2026-11-09:
 * "the chant player actually doesn't load").
 *
 * An audio element whose recording fails once (a request dropped as the phone
 * changes network, an app come back from a long sleep, a moment with no
 * signal) is left in an error state, and in that state it refuses every
 * play() from then on: it never asks the network again by itself. Until 1.9
 * nothing here listened for that, and loading the same address again was a
 * no-op (setTrack), so one failed request left that recording's Play dead
 * until the app was closed, on its page, in the mini player and in Now
 * Playing, with no word on the screen. Every recording streams, so every
 * reader of the apps could meet it, and those who listen most met it most.
 *
 * Now: a recording the reader asked for that fails is loaded again where it
 * had got to, twice, a moment apart. If it still cannot be had, the snapshot
 * says so (`failed`), and the next tap on Play loads it afresh, so a
 * connection that has come back is always found.
 */
export const RETRY_AFTER_MS = [1000, 4000] as const;
/** The reader has asked for sound and has not stopped it. */
let wanted = false;
/** How many times this recording has been loaded again since it last played. */
let retries = 0;
let retryTimer: ReturnType<typeof setTimeout> | null = null;
/** Counts every ask to play, so an answer to an earlier ask is not taken for the latest. */
let asks = 0;

function clearRetry(): void {
  if (retryTimer) clearTimeout(retryTimer);
  retryTimer = null;
}

/** Whether the element is stuck on a recording it could not load. */
function broken(a: HTMLAudioElement): boolean {
  return Boolean(a.error) || snapshot.failed;
}

/** Load the recording again from its address, to go on from where it was. */
function loadAgain(a: HTMLAudioElement): void {
  const src = snapshot.src;
  if (!src) return;
  const at = snapshot.currentTime;
  // The same recording, so its own speed: loading sets the speed back to the
  // default one, so the default is set first and the speed again after.
  a.defaultPlaybackRate = snapshot.rate;
  a.src = src;
  a.load();
  applyRate(a, snapshot.rate);
  if (at > 0) {
    try {
      // Before the recording's length is known this is where it will start.
      a.currentTime = at;
    } catch {
      /* it starts from the beginning */
    }
  }
}

/**
 * Play, and say so when it cannot. With no signal, or no source the device
 * can play, the browser refuses the promise play() returns: left uncaught,
 * that is an error on the page (the export walk counts it, 2026-10-26), and
 * the bar would go on saying it plays. A recording that failed before is
 * loaded afresh first: play() alone would be refused for ever.
 */
function tryPlay(a: HTMLAudioElement, byReader: boolean = true): void {
  wanted = true;
  if (byReader) {
    clearRetry();
    retries = 0;
  }
  if (broken(a)) {
    loadAgain(a);
    if (snapshot.failed) update({ failed: false });
  }
  const ask = ++asks;
  a.play().catch(() => {
    // Asked again since, or another recording chosen: that ask speaks for itself.
    if (ask !== asks) return;
    // A recording that failed to load brings the element's error event too,
    // which loads it again (onError). A try of the player's own that is
    // refused with no error (a phone that wants a touch first) is the end
    // of its tries: the reader's next tap on Play loads it afresh.
    update({ playing: false, ...(!byReader && wanted && !a.error ? { failed: true } : {}) });
  });
}

/** The recording failed while the reader wanted it: load it again, or say it cannot be had. */
function onError(a: HTMLAudioElement): void {
  // Put away (unload) or never asked for: nothing to say and nothing to try.
  if (!snapshot.src || !wanted) return;
  clearRetry();
  if (retries >= RETRY_AFTER_MS.length) {
    update({ playing: false, failed: true });
    return;
  }
  const src = snapshot.src;
  retryTimer = setTimeout(() => {
    retryTimer = null;
    if (snapshot.src !== src || !wanted) return;
    tryPlay(a, false);
  }, RETRY_AFTER_MS[retries]);
  retries += 1;
  update({ playing: false });
}

/**
 * The end of what was playing: a sleep timer set to the end wins over any
 * loop, then the repeats left (Loop for ever the recording's element does by
 * itself), then it stops at the start.
 */
function trackEnded(restart: () => void): void {
  if (snapshot.sleep.kind === "end") {
    if (audioEl) audioEl.loop = false;
    repeatsLeft = 0;
    wanted = false;
    update({ playing: false, currentTime: 0, sleep: { kind: "off" } });
    return;
  }
  if (repeatsLeft > 0) {
    repeatsLeft -= 1;
    restart();
    return;
  }
  const finished = snapshot.src;
  wanted = false;
  update({ playing: false, currentTime: 0 });
  // Played to its end, with no sleep and no repeat left: who follows on is told (a chant's shelf
  // plays straight through, components/chants/ChantStraightThrough.tsx).
  if (finished) {
    for (const cb of finishListeners) {
      try {
        cb(finished);
      } catch {
        /* ignore listener errors */
      }
    }
  }
}

const finishListeners = new Set<(src: string) => void>();

/**
 * Told when a recording plays to its own end: not when the sleep timer stops it at the end, not
 * while Repeat plays it again, never on pause or stop. Answers the way to stop listening.
 */
export function onTrackFinished(cb: (src: string) => void): () => void {
  finishListeners.add(cb);
  return () => {
    finishListeners.delete(cb);
  };
}

function ensureElement(): HTMLAudioElement {
  if (audioEl) return audioEl;
  if (typeof window === "undefined") {
    throw new Error("persistentAudioStore: audio unavailable on server");
  }
  const a = new Audio();
  a.preload = "metadata";

  a.addEventListener("timeupdate", () => {
    update({ currentTime: a.currentTime });
  });
  a.addEventListener("loadedmetadata", () => {
    update({ duration: a.duration });
  });
  a.addEventListener("durationchange", () => {
    update({ duration: a.duration });
  });
  a.addEventListener("play", () => {
    update({ playing: true });
  });
  a.addEventListener("pause", () => {
    update({ playing: false });
  });
  // Sound is coming: whatever failed before is over.
  a.addEventListener("playing", () => {
    retries = 0;
    clearRetry();
    if (snapshot.failed) update({ failed: false });
  });
  a.addEventListener("error", () => onError(a));
  a.addEventListener("ended", () =>
    trackEnded(() => {
      a.currentTime = 0;
      tryPlay(a);
    }),
  );

  // MediaSession integration so the OS / lock screen / Bluetooth
  // controls can play/pause the anthem even after the user has
  // navigated to another page or backgrounded the tab.
  if ("mediaSession" in navigator) {
    try {
      // Through the player's own play and pause, as its buttons are.
      navigator.mediaSession.setActionHandler("play", () => play());
      navigator.mediaSession.setActionHandler("pause", () => pause());
      navigator.mediaSession.setActionHandler("stop", () => stop());
      // Back 15 and forward 15 on the lock screen, as in the player (1.7).
      navigator.mediaSession.setActionHandler("seekbackward", () => skipBy(-15));
      navigator.mediaSession.setActionHandler("seekforward", () => skipBy(15));
    } catch {
      /* some action types may not be supported */
    }
  }

  // The level kept on this device (2.0, the volume on a computer, lib/player/volume.ts).
  const kept = keptLevel();
  if (kept < 1) {
    a.volume = kept;
    update({ volume: kept });
  }

  audioEl = a;
  return a;
}

/**
 * Load a track. If the same src is already loaded, this is a
 * no-op (the current playback position and play/pause state are
 * preserved — important for re-mounting the player on the same
 * page after a sub-navigation). If a different src is provided,
 * the track is switched and playback resets to 0.
 */
export function setTrack(
  src: string,
  opts: {
    title?: string;
    artist?: string;
    art?: string;
    /** The same picture whole, as the player shows it. */
    icon?: string;
    /** Shown when `art` cannot load. */
    artFallback?: string;
    /** The picture's real size, for the lock screen: "1024x1024". */
    artSize?: string;
    captions?: CaptionSource;
    rtl?: boolean;
    /**
     * How long it is by its own record: the player's line says it from the
     * first frame, before the recording has loaded and when it cannot.
     */
    seconds?: number;
    /**
     * How fast it plays (1.8): the reader's speed for the Bible read aloud
     * (lib/player/speed.ts). A new track that does not ask plays as recorded,
     * at 1, so a chant is never sped up by the speed a reading was left at.
     */
    rate?: number;
  } = {},
): void {
  const a = ensureElement();
  const sameSrc = a.src.endsWith(src) || a.src === src;
  if (!sameSrc) {
    const rate = clampRate(opts.rate ?? 1);
    // Loading a source sets the speed back to the default one, so the default
    // is set first, and the speed again after.
    a.defaultPlaybackRate = rate;
    // Another recording: what the last one could not do is not its affair.
    wanted = false;
    retries = 0;
    asks += 1;
    clearRetry();
    a.src = src;
    a.load();
    a.playbackRate = rate;
    update({
      failed: false,
      src,
      title: opts.title ?? null,
      artist: opts.artist ?? null,
      art: opts.art ?? null,
      icon: opts.icon ?? null,
      artFallback: opts.artFallback ?? null,
      captions: opts.captions ?? null,
      rtl: opts.rtl ?? false,
      rate,
      currentTime: 0,
      duration: 0,
      seconds: opts.seconds ?? 0,
    });
  } else {
    // Refresh what the consumer passed: a remount keeps the playback.
    if (opts.rate !== undefined) applyRate(a, clampRate(opts.rate));
    update({
      src,
      title: opts.title ?? snapshot.title,
      artist: opts.artist ?? snapshot.artist,
      art: opts.art ?? snapshot.art,
      icon: opts.icon ?? snapshot.icon,
      artFallback: opts.artFallback ?? snapshot.artFallback,
      captions: opts.captions ?? snapshot.captions,
      rtl: opts.rtl ?? snapshot.rtl,
      seconds: opts.seconds ?? snapshot.seconds,
      rate: opts.rate !== undefined ? clampRate(opts.rate) : snapshot.rate,
    });
  }
  // MediaSession metadata for OS lock-screen controls, with the picture.
  if ("mediaSession" in navigator && (opts.title || opts.artist)) {
    try {
      const art = opts.art ?? snapshot.art;
      navigator.mediaSession.metadata = new MediaMetadata({
        title: opts.title ?? "",
        // Never "Purify" for a recording Purify did not make: the chant
        // player names the singer, or the version when nobody is known.
        artist: opts.artist ?? "",
        album: "Purify",
        ...(art ? { artwork: [{ src: new URL(art, window.location.href).href, sizes: opts.artSize ?? "512x512", type: pictureType(art) }] } : {}),
      });
    } catch {
      /* MediaMetadata unsupported on some browsers */
    }
  }
}

/** The picture's type from its name, for the lock screen. */
function pictureType(src: string): string {
  if (/\.png(\?|$)/i.test(src)) return "image/png";
  if (/\.webp(\?|$)/i.test(src)) return "image/webp";
  return "image/jpeg";
}

/** What is loaded now, outside React: a caller that waited for something
 *  (a chant's timed words) checks it is still the same track. */
export function currentSrc(): string | null {
  return snapshot.src;
}

/** Where the track is this instant: the element's own clock, which moves
 *  smoothly, where the snapshot only moves on timeupdate (four times a
 *  second). For the live captions' word-by-word light. */
export function currentTimeNow(): number {
  return audioEl ? audioEl.currentTime : snapshot.currentTime;
}

/** A speed the player will take: 0.5 to 2. */
function clampRate(rate: number): number {
  return Number.isFinite(rate) ? Math.max(0.5, Math.min(2, rate)) : 1;
}

/** The element's speed now, and the one a reload falls back to. */
function applyRate(a: HTMLAudioElement, rate: number): void {
  a.defaultPlaybackRate = rate;
  a.playbackRate = rate;
}

/** Playback speed, for reading aloud (1 is as recorded). */
export function setRate(rate: number): void {
  const r = clampRate(rate);
  if (audioEl) applyRate(audioEl, r);
  update({ rate: r });
}

/** Back or forward by so many seconds, inside the track. */
export function skipBy(seconds: number): void {
  const a = ensureElement();
  const end = Number.isFinite(a.duration) && a.duration > 0 ? a.duration : snapshot.duration;
  const t = Math.max(0, Math.min(end || 0, a.currentTime + seconds));
  a.currentTime = t;
  update({ currentTime: t });
}

/** Stop by itself at the end of the track, or not. Set through
 *  lib/player/sleep.ts, which keeps the one timer for everything that plays. */
export function setSleep(next: SleepTimer): void {
  update({ sleep: next });
}

/**
 * The voice going quiet over its last seconds, for the sleep timer (N68: "The voice stops dead when the timer ends").
 *
 * The level follows the clock and not the count of steps: with the screen off a phone runs a page's timers once a second at
 * the most, and a fade counted in steps would then be cut in the middle. Only the element's own level moves. The level the
 * reader set (`snapshot.volume`) stays as it is and is laid back on once the voice has stopped, so the next Play is as loud as
 * before. An iPhone lets no page set an element's level: there the voice stops at its time, as it always did.
 */
const FADE_STEP_MS = 100;
let fade: ReturnType<typeof setInterval> | null = null;

/** Whatever is fading is as loud as the reader had it again. */
function endFade(): void {
  if (!fade) return;
  clearInterval(fade);
  fade = null;
  if (audioEl) audioEl.volume = snapshot.volume;
}

/** Nothing happens where nothing plays. A pause or another level, set meanwhile, takes the fade away; a chapter that runs on into
 *  the next one goes on fading, since the clock it follows is the timer's. */
export function fadeOutVoice(seconds: number, now: () => number = Date.now): void {
  endFade();
  const a = audioEl;
  if (!a || a.paused || seconds <= 0) return;
  const from = now();
  fade = setInterval(() => {
    const left = Math.max(0, 1 - (now() - from) / (seconds * 1000));
    // By the square, as the ear hears loudness: an even line sounds loud to the last second and then drops.
    a.volume = snapshot.volume * left * left;
  }, FADE_STEP_MS);
}

/** The reader has chosen another time, or none, while the voice was going quiet. */
export const keepVoice = endFade;

export function play(): void {
  const a = ensureElement();
  tryPlay(a);
}

export function pause(): void {
  wanted = false;
  clearRetry();
  if (audioEl) audioEl.pause();
  endFade();
}

export function toggle(): void {
  const a = ensureElement();
  if (a.paused) tryPlay(a);
  else pause();
}

export function seek(t: number): void {
  const a = ensureElement();
  a.currentTime = t;
  update({ currentTime: t });
}

export function setVolume(v: number): void {
  const a = ensureElement();
  endFade();
  const clamped = Math.max(0, Math.min(1, v));
  a.volume = clamped;
  update({ volume: clamped });
  keepLevel(clamped);
}

export function setLoopMode(mode: LoopMode): void {
  const a = ensureElement();
  a.loop = mode === "inf";
  repeatsLeft = typeof mode === "number" ? mode : 0;
  update({ loopMode: mode });
}

export function stop(): void {
  wanted = false;
  clearRetry();
  if (audioEl) {
    audioEl.pause();
    audioEl.currentTime = 0;
  }
  endFade();
  update({ playing: false, currentTime: 0 });
}

/**
 * Put the player away entirely: stop, and forget what was loaded.
 *
 * Distinct from stop(), which rewinds but deliberately keeps the track
 * loaded so the anthem page's own controls still have something to resume.
 * The now-playing bar needs the other meaning, because it renders whenever
 * a track is loaded: dismissing it has to actually clear the track or the
 * bar simply sits there rewound and will not go away.
 */
export function unload(): void {
  wanted = false;
  retries = 0;
  clearRetry();
  if (audioEl) {
    audioEl.pause();
    audioEl.removeAttribute("src");
    audioEl.load();
  }
  endFade();
  update({
    src: null,
    title: null,
    artist: null,
    art: null,
    icon: null,
    artFallback: null,
    captions: null,
    rtl: false,
    playing: false,
    currentTime: 0,
    duration: 0,
    seconds: 0,
    sleep: { kind: "off" },
    failed: false,
  });
}

function subscribe(cb: () => void): () => void {
  subscribers.add(cb);
  return () => {
    subscribers.delete(cb);
  };
}

function getSnapshot(): AudioSnapshot {
  return snapshot;
}

/** The player outside React (1.7): the ambience lowers itself under a voice
 *  that is playing, and the sleep timer watches for the end of a track. */
export const subscribeAudio = subscribe;
export const getAudioSnapshot = getSnapshot;

// SSR: stable identity for `useSyncExternalStore` hydration safety.
const SERVER_SNAPSHOT: AudioSnapshot = {
  src: null,
  title: null,
  artist: null,
  playing: false,
  currentTime: 0,
  duration: 0,
  seconds: 0,
  volume: 1,
  loopMode: "off",
  art: null,
  icon: null,
  artFallback: null,
  captions: null,
  rtl: false,
  rate: 1,
  sleep: { kind: "off" },
  failed: false,
};
function getServerSnapshot(): AudioSnapshot {
  return SERVER_SNAPSHOT;
}

export function usePersistentAudio(): AudioSnapshot {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
