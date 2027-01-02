"use client";

// The page a reader has just kept, said to the journal they come back to (update notes, N13): its leaf is drawn with its
// check. Told once, and for this visit alone: nothing of it is kept with the entries.

const KEPT_KEY = "purify:journal.just-kept";

export type JustKept = {
  /** Its row's key in the list (lib/journal/feed.ts). */
  key: string;
  /** Written now, and not an older page changed. */
  isNew: boolean;
};

export function sayKept(what: JustKept): void {
  try {
    window.sessionStorage.setItem(KEPT_KEY, JSON.stringify(what));
  } catch {
    /* the journal opens as it always does */
  }
}

/** Only looked at, so the journal is whole in its first frame. */
export function justKept(): JustKept | null {
  try {
    const raw = window.sessionStorage.getItem(KEPT_KEY);
    const v = raw ? (JSON.parse(raw) as JustKept) : null;
    return v && typeof v.key === "string" ? { key: v.key, isNew: v.isNew === true } : null;
  } catch {
    return null;
  }
}

export function keptSeen(): void {
  try {
    window.sessionStorage.removeItem(KEPT_KEY);
  } catch {
    /* nothing said */
  }
}

/** The browser puts its own number back a few frames after a page comes back (lib/ui/returnPlace.ts). */
const HOLD_FRAMES = 30;

/**
 * A page begun from down the list stands at the head of it once it is kept: the journal comes back at its top, where that
 * page is, and is held there for as long as the browser may still put its own number back. The reader's hand ends it.
 */
export function holdAtTop(): () => void {
  let frames = 0;
  let frame = 0;
  const stop = () => {
    window.cancelAnimationFrame(frame);
    for (const type of ["pointerdown", "touchstart", "wheel", "keydown"]) window.removeEventListener(type, stop, true);
  };
  const look = () => {
    if (window.scrollY > 0) window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    frames += 1;
    if (frames >= HOLD_FRAMES) return stop();
    frame = window.requestAnimationFrame(look);
  };
  for (const type of ["pointerdown", "touchstart", "wheel", "keydown"]) window.addEventListener(type, stop, { capture: true, passive: true });
  look();
  return stop;
}
