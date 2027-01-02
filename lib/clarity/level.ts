// How much is explained (2.1, N39; his words: "certain sections should use a clarity level"). A section that takes things for
// granted has one row, "In plain words": with it the page begins with a short answer, and its hard words open a note. It is on
// for everyone, and off for a reader who has said that he is Orthodox (lib/onboarding/readerType.ts, saidOrthodox), which is the
// rule he gave Discover's lines. From then on the reader's own tap decides, for every section that has the row.
//
// Kept on the device alone. Nothing is counted or sent.

import { useSyncExternalStore } from "react";

import { saidOrthodox } from "@/lib/onboarding/readerType";
import type { Background, Level } from "@/lib/onboarding/space";
import { useSpace } from "@/lib/onboarding/useSpace";

export const PLAIN_KEY = "purify:plain-words";
const EVENT = "purify:plain-words";

/** Whether the plain words show: what the reader last chose, or else whether they have said that they know them. */
export function plainWords(kept: string | null, level: Level | null, background: Background | null): boolean {
  if (kept === "on" || kept === "off") return kept === "on";
  return !saidOrthodox(level, background);
}

// Where nothing can be kept (a private window), the choice lasts as long as the page does.
let here: string | null = null;

function read(): string | null {
  try {
    return window.localStorage.getItem(PLAIN_KEY) ?? here;
  } catch {
    return here;
  }
}

export function keepPlainWords(on: boolean): void {
  here = on ? "on" : "off";
  try {
    window.localStorage.setItem(PLAIN_KEY, here);
  } catch {
    // Said above.
  }
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** Whether the plain words show on this device. On in what the server sends, as for a reader who has said nothing. */
export function usePlainWords(): boolean {
  const kept = useSyncExternalStore(subscribe, read, () => null);
  const { level, background } = useSpace();
  return plainWords(kept, level, background);
}
