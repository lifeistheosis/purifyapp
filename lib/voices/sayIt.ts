"use client";

import { useSyncExternalStore } from "react";

import { getAudioSnapshot, pause } from "@/lib/prayers/persistentAudioStore";
import { readOnInChosenVoice } from "@/lib/readAloud/play";
import { VERSE_DONE_MS, type VersePhase } from "@/lib/today/verseVoice";

import { chooseVoice, chosenVoice } from "./chosen";
import { sampleSrc } from "./samples";
import type { VoiceId } from "./voices";

/**
 * A voice chosen by its sound (N35): a tap on one is heard in it at once, and it is the reader's from then on.
 *
 * It speaks on an element of its own, so the app's one player keeps what it holds. What plays there is stopped from the
 * first tap, for two voices are never heard together, and goes on as the sheet closes: a chapter in the voice chosen, from
 * the first word of the verse it was at, and anything else just as it was (readOnInChosenVoice).
 */
type State = { voice: VoiceId | null; phase: VersePhase };

const REST: State = { voice: null, phase: "rest" };
let state = REST;
const watchers = new Set<() => void>();
const ticks = new Set<() => void>();

const sounds = new Map<VoiceId, HTMLAudioElement>();
let sounding: HTMLAudioElement | null = null;
let over: ReturnType<typeof setTimeout> | null = null;
let frame = 0;
/** What played when the sheet was first tapped goes on when it closes. */
let waits = false;
/** The voice there was as the sheet opened. */
let before: VoiceId | null = null;

function be(next: State): void {
  if (next.voice === state.voice && next.phase === state.phase) return;
  state = next;
  for (const told of watchers) told();
  tick();
}

function tick(): void {
  if (frame) cancelAnimationFrame(frame);
  frame = 0;
  for (const told of ticks) told();
  if (ticks.size && state.phase === "reading") frame = requestAnimationFrame(tick);
}

function hush(): void {
  if (over) clearTimeout(over);
  over = null;
  sounding?.pause();
  sounding = null;
}

const savesData = () => (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;

/** The voice's own element, made once: asked for as the sheet opens, so a tap is answered by the voice and not by a wait. */
function soundOf(id: VoiceId): HTMLAudioElement | null {
  const src = sampleSrc(id);
  if (!src) return null;
  const made = sounds.get(id);
  if (made && !made.error) return made;
  const el = new Audio();
  el.preload = savesData() ? "none" : "auto";
  el.src = src;
  el.addEventListener("ended", () => {
    if (el !== sounding) return;
    be({ voice: id, phase: "done" });
    over = setTimeout(() => {
      over = null;
      sounding = null;
      be(REST);
    }, VERSE_DONE_MS);
  });
  sounds.set(id, el);
  return el;
}

/** The sheet is open: the voices stand ready. */
export function readyVoices(ids: readonly VoiceId[]): void {
  before = chosenVoice();
  for (const id of ids) soundOf(id);
}

/** A tap on a voice: it is chosen and says the verse. A tap on the one that is speaking stops it, and another starts it again. */
export function tapVoice(id: VoiceId): void {
  const speaking = state.voice === id && state.phase === "reading";
  hush();
  chooseVoice(id);
  if (speaking) return be(REST);
  if (getAudioSnapshot().playing) {
    waits = true;
    pause();
  }
  const el = soundOf(id);
  if (!el) return be(REST);
  sounding = el;
  el.currentTime = 0;
  be({ voice: id, phase: "reading" });
  el.play().catch(() => {
    // No connection, or stopped before it began: the choice stands, and nothing is heard of it.
    if (el === sounding) {
      sounding = null;
      be(REST);
    }
  });
}

/** The sheet is closed: what was stopped for the voices goes on, in the one chosen. */
export function leaveVoices(): void {
  hush();
  be(REST);
  const goOn = waits;
  const changed = before !== null && before !== chosenVoice();
  waits = false;
  before = null;
  if (goOn || changed) void readOnInChosenVoice(goOn || getAudioSnapshot().playing);
}

/** The clock of the voice that is speaking, as the player's own is asked (lib/player/clock.ts). */
export const sampleClock = {
  subscribe(told: () => void): () => void {
    ticks.add(told);
    tick();
    return () => {
      ticks.delete(told);
    };
  },
  now: (): number => sounding?.currentTime ?? 0,
};

export function useSpeaking(): State {
  return useSyncExternalStore(
    (told) => {
      watchers.add(told);
      return () => {
        watchers.delete(told);
      };
    },
    () => state,
    () => REST,
  );
}
