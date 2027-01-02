import { useSyncExternalStore } from "react";

import { FIRST_VOICE, isVoice, type VoiceId } from "./voices";

/**
 * The voice a reader has chosen (N35), kept on the device as the speed is (lib/player/speed.ts). Which voice then reads a
 * chapter is ./reads.ts's to say: not every voice has read every chapter.
 */
export const VOICE_KEY = "purify:player.voice";

let chosen: VoiceId | null = null;
const watchers = new Set<() => void>();

export function chosenVoice(): VoiceId {
  if (typeof window === "undefined") return FIRST_VOICE;
  if (chosen) return chosen;
  let kept: string | null = null;
  try {
    kept = window.localStorage.getItem(VOICE_KEY);
  } catch {
    /* private mode: the first voice */
  }
  return (chosen = isVoice(kept) ? kept : FIRST_VOICE);
}

export function chooseVoice(id: VoiceId): void {
  if (id === chosenVoice()) return;
  chosen = id;
  try {
    window.localStorage.setItem(VOICE_KEY, id);
  } catch {
    /* private mode: the choice lasts while the page is open */
  }
  for (const told of watchers) told();
}

export function onVoiceChosen(told: () => void): () => void {
  watchers.add(told);
  return () => {
    watchers.delete(told);
  };
}

export function useChosenVoice(): VoiceId {
  return useSyncExternalStore(onVoiceChosen, chosenVoice, () => FIRST_VOICE);
}

/** For tests: read the device again. */
export function forgetVoiceForTests(): void {
  chosen = null;
}
