// What stands under the field, for the words typed and the place the search
// is turned to (N18). Pure, so each rule is tested against the real lists in
// lib/search/__tests__/answer.test.ts.
//
// One list, best first, with the first answer always at the same height. It
// was a list in groups of three under nine headings, and the place a reader
// was turned to could answer "nothing found" while the next one had it. Now
// what is not in the place is looked for around it, and then by a near
// spelling, and the line over the rows says which.

import { behind, inDoor, kindIn, nearSpelling, results, vocabulary, type SearchRow, type Vocabulary } from "./engine";
import type { Library } from "./library";
import { DOORS, DOOR_KINDS, EVERYTHING, doorOf, type DoorId, type KindId, type Turn } from "./places";

/** What the reader has asked: the words, trimmed, and where they look. */
export type Asked = { words: string; turn: Turn };

export type Answer = {
  rows: readonly SearchRow[];
  /**
   * How they came: `list`, nothing is typed and these are all the place
   * holds; `found`, the words found them in it; `wider`, they stand outside
   * it, which holds none; `near`, a near spelling found them; `nothing`.
   */
  how: "list" | "found" | "wider" | "near" | "nothing";
  /** Where the rows are from: the turn that was asked for, or the nearest one around it that had any. */
  from: Turn;
  /** The words as the library spells them, when that is what found the rows. */
  near: string | null;
  /** The doors with an answer behind them, and the kinds of the asked door with one. */
  doors: ReadonlySet<DoorId>;
  kinds: ReadonlySet<KindId>;
};

/** What only the Bible's own parser can say of the words (./references.ts): a typed reference, and books by their abbreviations. */
export type Parsed = { lead?: readonly SearchRow[]; boost?: readonly string[] };

const spelled = new WeakMap<Library, Vocabulary>();
function wordsIn(library: Library): Vocabulary {
  let words = spelled.get(library);
  if (!words) spelled.set(library, (words = vocabulary(library.rows)));
  return words;
}

function narrow(rows: readonly SearchRow[], { door, kind }: Turn): readonly SearchRow[] {
  return door === "all" ? rows : rows.filter((row) => inDoor(row, door) && (!kind || kindIn(row, door) === kind));
}

function kindsIn(rows: readonly SearchRow[], door: DoorId): Set<KindId> {
  const kinds = new Set<KindId>();
  for (const row of rows) {
    const kind = inDoor(row, door) ? kindIn(row, door) : null;
    if (kind) kinds.add(kind);
  }
  return kinds;
}

/** All a door holds, as its chips have it: its smaller pages, then each kind in its turn. Its own page is its name's to open. */
function inOrder(all: readonly SearchRow[], door: DoorId): SearchRow[] {
  const { page } = doorOf(door);
  const rows = all.filter((row) => row.href !== page && !row.within);
  const kinds = DOOR_KINDS[door] ?? [];
  const at = (row: SearchRow) => {
    if (row.id.startsWith("page-")) return -2;
    const kind = kindIn(row, door);
    return kind ? kinds.indexOf(kind) : -1;
  };
  return rows.map((row) => ({ row, at: at(row) })).sort((a, b) => a.at - b.at).map(({ row }) => row);
}

/** The turn, then the whole of its door, then everything. */
function around(turn: Turn): Turn[] {
  if (turn.door === "all") return [turn];
  return turn.kind ? [turn, { door: turn.door, kind: null }, EVERYTHING] : [turn, EVERYTHING];
}

export function answerTo(library: Library, { words, turn }: Asked, parsed: Parsed = {}): Answer {
  if (!words) {
    const here = behind(library.rows, turn.door);
    return { rows: turn.kind ? narrow(here, turn) : inOrder(here, turn.door), how: "list", from: turn, near: null, doors: new Set(DOORS.map((d) => d.id)), kinds: kindsIn(here, turn.door) };
  }
  let found = results(library.prepared, words, parsed);
  const near = found.length ? null : nearSpelling(wordsIn(library), words);
  if (near) found = results(library.prepared, near);
  const doors = new Set(DOORS.filter((d) => found.some((row) => inDoor(row, d.id))).map((d) => d.id));
  const kinds = kindsIn(found, turn.door);
  for (const from of around(turn)) {
    const rows = narrow(found, from);
    if (rows.length) return { rows, how: near ? "near" : from === turn ? "found" : "wider", from, near, doors, kinds };
  }
  return { rows: [], how: "nothing", from: turn, near: null, doors, kinds };
}
