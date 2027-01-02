/**
 * What a reader had changed on their profile and not saved, kept on this phone as the journal keeps its page (lib/journal/
 * entries.ts): the editor let all of it go without a word when it was left, the words too. Opened again within the day, it
 * stands as it stood, with "You have unsaved changes." under it and Reset beside Save. Theirs alone: another account's is
 * dropped unread.
 */
const KEY = "purify:profile.unsaved";
/** After a day the profile opens as it is: nobody is still looking for it. */
export const KEPT_MS = 24 * 60 * 60 * 1000;

type Kept = { who: string; at: number; changes: Record<string, unknown> };

/** What differs from what is saved, or nothing at all. */
export function keepUnsaved<T extends object>(who: string, draft: T, saved: T, now = Date.now()): void {
  const changes = Object.fromEntries((Object.keys(draft) as (keyof T & string)[]).filter((k) => JSON.stringify(draft[k]) !== JSON.stringify(saved[k])).map((k) => [k, draft[k]]));
  try {
    if (Object.keys(changes).length) window.localStorage.setItem(KEY, JSON.stringify({ who, at: now, changes } satisfies Kept));
    else window.localStorage.removeItem(KEY);
  } catch {
    /* storage shut: it lasts as long as the page then */
  }
}

/** The profile as it was left: what is saved, with what was not laid over it. */
export function withUnsaved<T extends object>(who: string, saved: T, now = Date.now()): T {
  try {
    const kept = JSON.parse(window.localStorage.getItem(KEY) ?? "null") as Kept | null;
    if (!kept) return saved;
    if (kept.who !== who || now - kept.at > KEPT_MS) {
      window.localStorage.removeItem(KEY);
      return saved;
    }
    // Only what this build's editor knows.
    return { ...saved, ...Object.fromEntries(Object.entries(kept.changes).filter(([k]) => k in saved)) };
  } catch {
    return saved;
  }
}
