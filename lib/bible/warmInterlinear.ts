// The Greek a chapter would turn to, read while its ••• sheet is open.
//
// Build 102 note 7, the owner, 2026-12-04: "Turning on the interlinear Greek
// is a little buggy and it's a little low FPS." Measured on the export at a
// phone's speed, switched on from John 1's ••• sheet: the chapter's Greek and
// the lexicon were read only on the tap, the chapter was drawn anew as they
// came, and the Greek face's parts came after it (lib/ui/warmFaces.ts), so the
// sheet's switch stood still for four long frames, the longest 400ms.
//
// The ••• sheet is where the switch is. So once it has risen, the Greek for
// the chapter under it is read (the same files the switch reads, kept by
// lib/bible/chapterData.ts, so the switch finds them read), and the Greek
// face's parts its words need are fetched. Most readers open the sheet for
// something else; in the apps the files are in the bundle, so reading them
// costs the phone a moment's idle work and no data. In a browser it stays
// away when the reader asked to save data or is on a mobile connection
// (wouldSpendData), as the commentary's reading ahead does.

import { familyOf, partsText, warmFaces, whenSettled } from "@/lib/ui/warmFaces";

import { loadInterlinear, loadStrongs, loadWebGreek } from "./chapterData";
import { wouldSpendData } from "./warmCommentary";
import { appChaptersOf } from "./webGreek";

/** How long the sheet is left to rise before its Greek is read (useDraggableSheet's OPEN_MS, and a frame). */
export const RISE_MS = 460;

/**
 * Read the chapter's Greek and fetch its faces once the sheet has risen and
 * the phone is idle. `web`: the page is the World English Bible, which finds
 * the Greek through its own map of the book first (lib/bible/webGreek.ts).
 * Returns the way to call it off (the sheet closed before it began).
 */
export function warmInterlinear(book: string, chapter: number, web: boolean, native: boolean): () => void {
  if (typeof window === "undefined") return () => {};
  const connection = (navigator as Navigator & { connection?: Parameters<typeof wouldSpendData>[1] }).connection;
  if (wouldSpendData(native, connection)) return () => {};
  return whenSettled(() => {
    // The WEB's chapter stands at one or more of the app's chapters, as its places say.
    const chapters = web
      ? loadWebGreek(book).then((file) => {
          const at = file?.chapters[String(chapter)];
          return at ? appChaptersOf(at) : [];
        })
      : Promise.resolve([chapter]);
    const lines = chapters.then((list) => Promise.all(list.map((c) => loadInterlinear(book, c))));
    void Promise.all([lines, loadStrongs()]).then(([read]) => {
      const words = read.flatMap((l) => (l ? [...Object.values(l.text), ...Object.values(l.hebrew ?? {}).map((line) => line[1])] : []));
      if (words.length) warmFaces(familyOf("--font-greek"), partsText(words), ["normal"]);
    });
  }, RISE_MS);
}
