// The Bible's first-time words (2.1, his yes of 2026-12-14 to the minimalist batch, 8: "show 'Before you
// read' and the red-dot note only the first time"). Two things stood on every visit:
//
//   - a book's introduction ("Before you read", or "About this book" where the book has no facts) at the
//     head of its first chapter, now shown the first time a reader opens that book, and not again;
//   - the line under the title that says the verse numbers marked in red open the Fathers, now shown on
//     the first chapter that has them, and not again.
//
// A third since 2026-12-27, at a chapter's end (components/reader/WayOn.tsx): the line that says the next
// chapter opens when a reader keeps scrolling, shown until it has once carried them on.
//
// What this device has seen is kept in its storage and read before the first paint (BIBLE_PREPAINT, in
// app/layout.tsx, as lib/streak/streakPrepaint.ts does), so neither is drawn and then taken away: the page
// never moves under the reader. A chapter opened from another (a page change in the app) reads it again
// before it paints (components/bible/BibleFirstTime.tsx, applySeen). The words on the page where they are
// first shown stay until the reader leaves it; app/globals.css hides them from the next one.

import { READING_FLOW_PREPAINT_LINE } from "@/lib/reader/flowDefault";

export const HINT_KEY = "purify.bible.hintSeen";
export const INTROS_KEY = "purify.bible.introsSeen";
export const ONWARD_KEY = "purify.bible.onwardSeen";
export const HINT_SEEN = "data-bible-hint-seen";
export const INTRO_SEEN = "data-bible-intro-seen";
export const ONWARD_SEEN = "data-bible-onward-seen";

/** The books whose introduction this device has shown, read safely. */
export function readIntrosSeen(): string[] {
  try {
    const list = JSON.parse(window.localStorage.getItem(INTROS_KEY) ?? "[]") as unknown;
    return Array.isArray(list) ? list.filter((b): b is string => typeof b === "string") : [];
  } catch {
    return [];
  }
}

/** Whether this device has shown the red verse numbers' line. */
export function readHintSeen(): boolean {
  try {
    return window.localStorage.getItem(HINT_KEY) === "1";
  } catch {
    return false;
  }
}

/** Whether a pull past a chapter's end has carried this device's reader on. */
export function readCarriedOn(): boolean {
  try {
    return window.localStorage.getItem(ONWARD_KEY) === "1";
  } catch {
    return false;
  }
}

/** A pull past the end has carried the reader on: the line that says so is not shown from the next chapter on. */
export function markCarriedOn(): void {
  try {
    window.localStorage.setItem(ONWARD_KEY, "1");
  } catch {
    // A device that keeps nothing shows it again.
  }
}

/** Before a chapter paints: mark <html> with what this device has already seen, for this chapter. */
export function applySeen(book: string, chapter: number): void {
  const root = document.documentElement;
  root.toggleAttribute(HINT_SEEN, readHintSeen());
  root.toggleAttribute(ONWARD_SEEN, readCarriedOn());
  root.toggleAttribute(INTRO_SEEN, chapter === 1 && readIntrosSeen().includes(book));
}

/** After the page has shown them: not again from the next chapter on. */
export function markSeen(book: string, shown: { intro: boolean; hint: boolean }): void {
  try {
    if (shown.hint) window.localStorage.setItem(HINT_KEY, "1");
    if (shown.intro) {
      const seen = readIntrosSeen();
      if (!seen.includes(book)) window.localStorage.setItem(INTROS_KEY, JSON.stringify([...seen, book]));
    }
  } catch {
    // A device that keeps nothing shows them again; nothing is lost.
  }
}

/**
 * The same reading as applySeen, before the first paint of a page loaded whole, and the reader's choice of
 * paragraphs (lib/reader/flowDefault.ts, a plain string). Calls nothing imported, so the string
 * depends on nothing else's bundling order (as lib/streak/streakPrepaint.ts). A chapter's address is
 * /bible/<book>/<chapter>/, the apps' with the trailing slash.
 */
export const BIBLE_PREPAINT = [
  "(function(){try{",
  "var s=window.localStorage,d=document.documentElement;",
  READING_FLOW_PREPAINT_LINE,
  "if(s.getItem('purify.bible.hintSeen')==='1')d.setAttribute('data-bible-hint-seen','');",
  "if(s.getItem('purify.bible.onwardSeen')==='1')d.setAttribute('data-bible-onward-seen','');",
  "var m=/^\\/bible\\/([a-z0-9-]+)\\/1\\/?$/.exec(location.pathname);",
  "if(m){var a=JSON.parse(s.getItem('purify.bible.introsSeen')||'[]');",
  "if(Array.isArray(a)&&a.indexOf(m[1])>=0)d.setAttribute('data-bible-intro-seen','');}",
  "}catch(e){}})();",
].join("");
