"use client";

import { useSyncExternalStore } from "react";

import { getAudioSnapshot } from "@/lib/prayers/persistentAudioStore";
import { readingOfSrc, takeOfSrc } from "@/lib/readAloud/chapters";

import type { BibleText } from "./voices";

export { useVoiceName } from "./reads";

/**
 * The sheet where the voice is chosen (N35), opened from wherever a voice is met: the reading bar while a chapter is read,
 * the reader's settings, the full player. A module store like the ambience's (lib/ambience/sheet.ts), so all of them open
 * the one sheet, mounted once in the root frame (components/reader/voices/VoicesSheet.tsx).
 */
export type VoicesAt = {
  book: string;
  chapter: number;
  /** The words the page shows: null where they are of a Bible no voice reads. */
  text: BibleText | null;
};

type State = { open: boolean; overPlayer: boolean; at: VoicesAt | null };

const SHUT: State = { open: false, overPlayer: false, at: null };
let state = SHUT;
const subscribers = new Set<() => void>();

function set(next: State): void {
  state = next;
  for (const told of subscribers) told();
}

/** The chapter the player holds, as the sheet speaks of it. */
function inThePlayer(): VoicesAt | null {
  const { src } = getAudioSnapshot();
  const reading = readingOfSrc(src);
  return reading && { ...reading, text: takeOfSrc(src)?.text ?? "kjv" };
}

/** `overPlayer`: opened from inside the full player, so it stands over it. `at`: the chapter it was opened from, where that is not the one being played. */
export function openVoices(o: { overPlayer?: boolean; at?: VoicesAt } = {}): void {
  set({ open: true, overPlayer: Boolean(o.overPlayer), at: o.at ?? inThePlayer() });
}

export function closeVoices(): void {
  if (state.open) set({ ...state, open: false });
}

export function useVoicesSheet(): State {
  return useSyncExternalStore(
    (told) => {
      subscribers.add(told);
      return () => {
        subscribers.delete(told);
      };
    },
    () => state,
    () => SHUT,
  );
}
