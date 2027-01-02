"use client";

// How a reader's card stands while they change it (N42, "they have to scroll all the way back up to see the change"):
// over the choices on a phone, held there while they pass under it, and beside them wherever there is room for both. It is
// never so tall that the choices are out of sight, and in few words where the letters are large or the screen is low.

import { useMemo, useSyncExternalStore } from "react";

import { onPhoneLetters } from "@/lib/ui/phoneLetters";

export type Stage = {
  /** Over the choices, or beside them: its head alone on a phone held on its side, the whole profile on a tablet or a computer. */
  way: "stack" | "side" | "wide";
  /** The band's height and the face's width, in px. */
  band: number;
  face: number;
  /** The head in its low form: the face beside the name. */
  low: boolean;
  /** The phone's letters are so large that the card says the name alone. */
  large: boolean;
  /** Large for the screen: it says the name alone while its look is chosen, where a row of tools stands under it too. */
  tight: boolean;
};

const LARGE = 1.45;

const within = (least: number, v: number, most: number) => Math.round(Math.min(most, Math.max(least, v)));

/** The card takes near a third of a phone's height: 84 to 150 of cloth, and a face of 72 to 112 on its hem. */
export function stageFor(width: number, height: number, letters = 1): Stage {
  const large = letters > LARGE;
  // Low as it is, or low for its letters.
  const low = height < 600 * letters;
  const tight = large || (low && letters > 1.1);
  if (width >= 768 && height >= 600) return { way: "wide", band: 128, face: 112, low: false, large, tight: large };
  if (width >= 600 && height < 600) return { way: "side", band: 84, face: 76, low: false, large, tight: large };
  return { way: "stack", band: within(84, height * 0.135, 150), face: within(72, height * 0.115, 112), low: low || large, large, tight };
}

// The keyboard takes half of an Android phone's window: at one width the tallest height seen is the screen's own, so that
// the card does not change its form under the reader's typing.
let seen = { width: 0, height: 0 };
function room(): string {
  const { innerWidth: width, innerHeight: height } = window;
  if (width !== seen.width || height > seen.height) seen = { width, height };
  const letters = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--letters")) || 1;
  return `${seen.width} ${seen.height} ${letters}`;
}

function subscribe(again: () => void): () => void {
  window.addEventListener("resize", again);
  const stop = onPhoneLetters(again);
  return () => {
    window.removeEventListener("resize", again);
    stop();
  };
}

export function useStage(): Stage {
  const key = useSyncExternalStore(subscribe, room, () => "390 844 1");
  return useMemo(() => {
    const [width, height, letters] = key.split(" ").map(Number);
    return stageFor(width, height, letters);
  }, [key]);
}
