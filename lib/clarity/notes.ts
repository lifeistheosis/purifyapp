// The notes on a page's hard words (2.1, N39), one or two plain sentences each, and where in the page's text each one opens.
//
// Only a word that misleads, or that the Church alone uses, carries a mark, and only at its first place on the page: about one
// word in thirty, as in an encyclopedia. The longest form wins ("human will" is never read as "will"), and a place where a form
// means something else is named in the note's own `not` and left alone.
//
// Read while a page is built, never on a phone: the page carries the few notes it opens, and a phone never meets the patterns
// here, which an iPhone before iOS 16.4 cannot read. The words, their rules and what each rests on: data/clarity/councils.json,
// docs/plans/update-notes/prayers/councils.md, lib/clarity/__tests__/notes.test.ts.

import councils from "@/data/clarity/councils.json";

export type PlainNote = {
  id: string;
  kind: "church" | "faith" | "error" | "event" | "person" | "place";
  name: string;
  /** The forms it is written in on the pages, parted by a bar. */
  find: string;
  /** Places where such a form means something else. */
  not?: string[];
  /** The pages it belongs to, where its word means something else on another. */
  at?: string[];
  note: string;
  /** Whether the word carries a mark in the text. Without it the note stands elsewhere (a Father's under his face). */
  mark: boolean;
  priest: boolean;
  rests: string;
  /** The page that says more. */
  door?: string;
};

export const COUNCIL_NOTES = (councils as { notes: PlainNote[] }).notes;

/** A run of a text, and the note it opens, if it is a hard word at its first place. */
export type Run = { text: string; note?: PlainNote };

const word = (form: string) => new RegExp(`(?<![\\p{L}])${form.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}])`, "giu");

/**
 * Reads a page's texts one after another, in the order they stand on it, and cuts each at its hard words. It remembers what it
 * has marked, so a word opens its note once on the page.
 */
export function markerFor(page: string, notes: readonly PlainNote[] = COUNCIL_NOTES): (text: string) => Run[] {
  const here = notes.filter((n) => !n.at || n.at.includes(page));
  const forms = here
    .flatMap((note) => note.find.split("|").map((form) => ({ note, length: form.length, find: word(form) })))
    .sort((a, b) => b.length - a.length);
  const spared = new Map(here.filter((n) => n.not).map((n) => [n.id, n.not!.map(word)]));
  const marked = new Set<string>();

  return (text) => {
    const taken = new Uint8Array(text.length);
    const first = new Map<string, { from: number; to: number; note: PlainNote }>();
    for (const { note, find } of forms) {
      const other = (spared.get(note.id) ?? []).flatMap((p) => [...text.matchAll(p)].map((m) => [m.index, m.index + m[0].length]));
      for (const m of text.matchAll(find)) {
        const from = m.index;
        const to = from + m[0].length;
        if (taken.subarray(from, to).some(Boolean) || other.some(([a, b]) => a < to && b > from)) continue;
        taken.fill(1, from, to);
        if (!note.mark || marked.has(note.id)) continue;
        const was = first.get(note.id);
        if (!was || from < was.from) first.set(note.id, { from, to, note });
      }
    }
    const out: Run[] = [];
    let at = 0;
    for (const { from, to, note } of [...first.values()].sort((a, b) => a.from - b.from)) {
      if (from > at) out.push({ text: text.slice(at, from) });
      out.push({ text: text.slice(from, to), note });
      marked.add(note.id);
      at = to;
    }
    if (at < text.length) out.push({ text: text.slice(at) });
    return out;
  };
}

/** The plain line on a person, by the page of theirs that it leads to. */
export function plainLineFor(door: string, notes: readonly PlainNote[] = COUNCIL_NOTES): string | undefined {
  return notes.find((n) => n.kind === "person" && n.door === door)?.note;
}
