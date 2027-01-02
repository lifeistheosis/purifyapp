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
  /** So little is left under it that the card alone is held: the row of tools goes up with the page. */
  short: boolean;
  /** The phone's letters are so large that the card says the name alone. */
  large: boolean;
  /** Large for the screen: it says the name alone while its look is chosen, where a row of tools stands under it too. */
  tight: boolean;
};

const LARGE = 1.45;
const BAND = [84, 150] as const;
const FACE = [72, 112] as const;
/**
 * What a phone's screen holds beside the band and the half of the face that hangs from it, in px: the page's bar, the words
 * on the card, the tools, two rows of choices (of the second at least what is drawn), the Save bar and the tab bar. In the
 * low form the same with the whole card. And what larger letters add to either (checks/rows.mjs measures it).
 */
const TAKEN = 575;
const TAKEN_LOW = 608;
const BY_LETTERS = 205;

const within = (least: number, v: number, most: number) => Math.round(Math.min(most, Math.max(least, v)));

/**
 * The card takes near a third of a phone's height: 84 to 150 of cloth, and a face of 72 to 112 on its hem. Two rows of
 * choices stay in sight under it, with the Save bar up as well: on a screen without the room for both it takes its low form.
 * `free`: the height between what the phone keeps for itself at its top and at its foot.
 */
export function stageFor(width: number, height: number, letters = 1, free = height): Stage {
  const large = letters > LARGE;
  if (width >= 768 && height >= 600) return { way: "wide", band: 128, face: 112, low: false, short: false, large, tight: large };
  if (width >= 600 && height < 600) return { way: "side", band: 84, face: 76, low: false, short: false, large, tight: large };
  const more = BY_LETTERS * (letters - 1);
  const left = free - TAKEN - more;
  const low = large || left < BAND[0] + FACE[0] / 2;
  const share = Math.min(1, left / (height * (0.135 + 0.115 / 2)));
  return {
    way: "stack",
    band: within(BAND[0], height * 0.135 * share, BAND[1]),
    face: within(FACE[0], height * 0.115 * share, FACE[1]),
    low,
    // In larger letters the low card says the name alone, and grows no more.
    short: free < TAKEN_LOW + Math.min(more, 25),
    large,
    tight: large || (low && letters > 1.1),
  };
}

// The keyboard takes half of an Android phone's window: at one width the tallest height seen is the screen's own, so that
// the card does not change its form under the reader's typing. The same for what the phone keeps for itself: its buttons
// leave its foot while the keyboard is up.
let seen = { width: 0, height: 0, kept: 0 };
function room(): string {
  const { innerWidth: width, innerHeight: height } = window;
  const root = document.documentElement;
  const look = getComputedStyle(root);
  const px = (name: string) => parseFloat(look.getPropertyValue(name)) || 0;
  const kept = px("--inset-top") + px("--inset-bottom");
  if (width !== seen.width) seen = { width, height, kept };
  else if (height > seen.height || kept > seen.kept) seen = { width, height: Math.max(height, seen.height), kept: Math.max(kept, seen.kept) };
  // The website has no tab bar at its foot.
  const bar = root.classList.contains("is-native") ? 0 : 80;
  return `${seen.width} ${seen.height} ${px("--letters") || 1} ${seen.height - seen.kept + bar}`;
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
  const key = useSyncExternalStore(subscribe, room, () => "390 844 1 763");
  return useMemo(() => {
    const [width, height, letters, free] = key.split(" ").map(Number);
    return stageFor(width, height, letters, free);
  }, [key]);
}
