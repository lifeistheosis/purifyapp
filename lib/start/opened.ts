// Which of the seven questions of Start here have been opened (2.1, N31): kept on the device alone, and only ever shown as a
// quiet check. Nothing is counted, sent or asked for.

import { useSyncExternalStore } from "react";

export const OPENED_KEY = "purify:start";
const EVENT = "purify:start";
const NONE: readonly string[] = [];

let raw: string | null = null;
let kept: readonly string[] = NONE;

/** What is kept, read leniently: anything else is nothing opened. */
export function parseOpened(text: string | null): readonly string[] {
  try {
    const list: unknown = JSON.parse(text ?? "[]");
    return Array.isArray(list) ? [...new Set(list.filter((id): id is string => typeof id === "string"))] : NONE;
  } catch {
    return NONE;
  }
}

function read(): readonly string[] {
  let now: string | null = null;
  try {
    now = window.localStorage.getItem(OPENED_KEY);
  } catch {
    return NONE;
  }
  if (now !== raw) {
    raw = now;
    kept = parseOpened(now);
  }
  return kept;
}

export function markOpened(id: string): void {
  const now = read();
  if (now.includes(id)) return;
  try {
    window.localStorage.setItem(OPENED_KEY, JSON.stringify([...now, id]));
  } catch {
    // A private window keeps nothing, and the page is the same without it.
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

/** The questions opened on this device; none on the server and in the first render. */
export function useOpened(): readonly string[] {
  return useSyncExternalStore(subscribe, read, () => NONE);
}
