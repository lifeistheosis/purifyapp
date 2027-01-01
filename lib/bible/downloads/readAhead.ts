/**
 * A downloaded Bible's book, read as the finger lands on its door (2.1, N3).
 *
 * A chapter in a Bible the reader downloaded is drawn from a file on the
 * phone, which was first asked for once the page was up: so the page came in
 * on grey lines, and its words took their place in the middle of the switch.
 * A finger is on the glass for some eighty milliseconds before the tap is a
 * tap, and the phone reads a book in less. So it is read then, with the map of
 * its numbers, and the chapter is drawn with its words.
 *
 * A finger that goes on to scroll has read one file it did not need, kept with
 * the last few (./store.ts). The English is in the page itself and reads
 * nothing.
 */
import { readBibleChoice } from "./choice";

/** The book a chapter's address opens: "romans" of "/bible/romans/1/". */
export function bookOfAddress(path: string): string | null {
  return /^\/bible\/([a-z0-9-]+)\/\d+\/?$/.exec(path)?.[1] ?? null;
}

/** Reads `book` in the Bible the reader has chosen, where that is one they downloaded. */
export async function readBookAhead(book: string): Promise<void> {
  const id = readBibleChoice();
  if (!id) return;
  try {
    const [{ readBibleBook }, { loadCompareMap }] = await Promise.all([import("./store"), import("@/lib/bible/compare")]);
    await Promise.all([readBibleBook(id, book), loadCompareMap(id)]);
  } catch {
    // The page reads it itself, as it did before.
  }
}

/** Listens for a finger on any door to a chapter. Answers the way to stop. */
export function watchBibleDoors(): () => void {
  const onDown = (event: PointerEvent) => {
    const door = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[href]") : null;
    const book = door && door.origin === window.location.origin ? bookOfAddress(door.pathname) : null;
    if (book) void readBookAhead(book);
  };
  document.addEventListener("pointerdown", onDown, { capture: true, passive: true });
  return () => document.removeEventListener("pointerdown", onDown, { capture: true });
}
