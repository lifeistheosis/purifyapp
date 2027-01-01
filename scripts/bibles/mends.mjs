// What Purify changed in a Bible's text, and only that. A list of mends
// (scripts/bibles/mends/<bible>.json) gives each change with the printed page it
// was read from: words as the source has them and as they stand now, and the
// marks added at the ends of verses. The build lays the list on the source's
// text, and with `undo` the same list takes every change off again, so a test
// can find the source letter for letter under ours
// (lib/bible/downloads/__tests__/mends.test.ts).

/**
 * The books with the list laid on them (or taken off). Each change must be
 * found once in its verse, and each one listed must be used: a list that no
 * longer fits its text stops the build.
 *
 * @param {Map<string, [number | string, string][][]>} books
 * @param {{ bible: string, words: string[][], marks: Record<string, string[]> }} list
 */
export function layMends(books, list, { undo = false } = {}) {
  const words = new Map();
  for (const [book, at, was, is] of list.words) {
    const key = `${book} ${at}`;
    words.set(key, [...(words.get(key) ?? []), undo ? [is, was] : [was, is]]);
  }
  const marks = new Map();
  for (const [book, lines] of Object.entries(list.marks)) {
    for (const line of lines) {
      const [at, mark] = line.split(" ");
      marks.set(`${book} ${at}`, mark);
    }
  }
  const out = new Map();
  for (const [book, chapters] of books) {
    out.set(book, chapters.map((chapter, c) => chapter.map(([label, text]) => {
      const key = `${book} ${c + 1}:${label}`;
      const mark = marks.get(key) ?? "";
      let now = text;
      if (undo && mark) {
        if (!now.endsWith(mark)) throw new Error(`${list.bible} ${key}: does not end with "${mark}"`);
        now = now.slice(0, -mark.length);
      }
      // Each change is looked for in the verse as it was given, then all are laid, the last first.
      const places = (words.get(key) ?? []).map(([from, to]) => {
        const start = now.indexOf(from);
        if (start < 0 || now.indexOf(from, start + 1) >= 0) throw new Error(`${list.bible} ${key}: "${from}" is not there once`);
        return { start, end: start + from.length, to };
      }).sort((a, b) => b.start - a.start);
      for (let i = 1; i < places.length; i += 1) if (places[i].end > places[i - 1].start) throw new Error(`${list.bible} ${key}: two changes overlap`);
      for (const p of places) now = now.slice(0, p.start) + p.to + now.slice(p.end);
      words.delete(key);
      marks.delete(key);
      return [label, undo ? now : now + mark];
    })));
  }
  const left = [...words.keys(), ...marks.keys()];
  if (left.length) throw new Error(`${list.bible}: ${left.length} changes have no verse: ${left.slice(0, 5).join(", ")}`);
  return out;
}
