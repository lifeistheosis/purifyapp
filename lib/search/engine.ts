// What the one search finds. Pure, and apart from the screen, so every rule
// here is tested against the real lists in
// lib/search/__tests__/engine.test.ts. What the screen makes of it for the
// place it is turned to is ./answer.ts.
//
// ONE INDEX. The app has two lists: search-corpus.json, everything in the
// library by name, and theology-search.json, the theology library with a
// line under each study. mergeIndex lays the second over the first by
// address: a study the corpus already lists gains its line and its kind in
// the theology library; one it does not (the apologetics) is added. Both
// files ship in the apps' export, so the search answers with no signal at
// all.
//
// DOORS AND KINDS (./places.ts). A door is a part of the library; a row can
// stand behind two (a heresy is in Theology and in the Councils). A kind is
// what a row is behind its door, and the same row can be a different kind
// behind different doors (St Athanasius is one of the Saints, and one of the
// Fathers in Theology).

import { findable, normalize, ranked, type Findable } from "./match";
import { DOOR_KINDS, GROUP_DOOR, doorOf, type DoorId, type KindId } from "./places";
import type { SearchItem } from "./types";
import { isLittle, pastTitle, wordsOf } from "./words";

/** The theology library's own kinds, as app/theology-search.json writes them. */
export type TheologySectionName = "Doctrine" | "Topics" | "Heresies" | "Apologetics" | "Councils" | "Fathers";

/** A row of app/theology-search.json (lib/theology/searchKinds.ts, TheologySearchItem). */
export type TheologyEntry = {
  slug: string;
  title: string;
  href: string;
  section: TheologySectionName;
  summary?: string;
};

/** A row of the one index: a corpus row, with its kind in the theology library when it has one. */
export type SearchRow = SearchItem & { section?: TheologySectionName };

const SECTION_KIND: Readonly<Record<TheologySectionName, KindId>> = {
  Doctrine: "doctrine",
  Topics: "topics",
  Heresies: "heresies",
  Apologetics: "apologetics",
  Councils: "councils",
  Fathers: "fathers",
};

/**
 * The theology library laid over the corpus, by address. A study the corpus
 * lists keeps its name there and gains its line and its kind; one it does not
 * list is added under Topics, where the corpus files the theology library.
 */
export function mergeIndex(corpus: readonly SearchItem[], theology: readonly TheologyEntry[]): SearchRow[] {
  // What a saint wrote wears his face, as a book its author's: said here, and not on each of its rows in the list.
  const faces = new Map(corpus.filter((item) => item.picture && item.id.startsWith("saint-")).map((item) => [item.href, item.picture]));
  const rows: SearchRow[] = corpus.map((item) => {
    const face = item.id.startsWith("work-") ? faces.get(item.href.slice(0, item.href.lastIndexOf("/"))) : undefined;
    return face ? { ...item, picture: face } : { ...item };
  });
  const at = new Map<string, number>();
  rows.forEach((row, i) => {
    if (!at.has(row.href)) at.set(row.href, i);
  });
  const ids = new Set(rows.map((r) => r.id));
  for (const entry of theology) {
    if (!entry || typeof entry.href !== "string" || typeof entry.title !== "string") continue;
    const i = at.get(entry.href);
    if (i !== undefined) {
      const row = rows[i];
      // The library's own name for it stays findable when it differs ("First
      // Council of Nicaea" for "The First Ecumenical Council").
      const also = normalize(entry.title) !== normalize(row.label) ? entry.title : "";
      rows[i] = {
        ...row,
        section: row.section ?? entry.section,
        line: row.line ?? entry.summary,
        keywords: [row.keywords, also].filter(Boolean).join(" ") || undefined,
      };
      continue;
    }
    let id = `${entry.section.toLowerCase()}-${entry.slug}`;
    while (ids.has(id)) id = `${id}-x`;
    ids.add(id);
    at.set(entry.href, rows.length);
    rows.push({
      id,
      label: entry.title,
      href: entry.href,
      group: "Topics",
      section: entry.section,
      ...(entry.summary ? { line: entry.summary } : {}),
    });
  }
  return rows;
}

/** The dictionary's definitions as the lines under its words, once its list is loaded. */
export function withDefinitions(rows: readonly SearchRow[], terms: readonly { id: string; definition: string }[]): SearchRow[] {
  const by = new Map(terms.map((t) => [`/dictionary#${t.id}`, t.definition]));
  return rows.map((row) => {
    const definition = by.get(row.href);
    return definition && !row.line ? { ...row, line: definition } : row;
  });
}

/** Whether a row stands behind a door. */
export function inDoor(row: SearchRow, door: DoorId): boolean {
  switch (door) {
    case "all":
      return true;
    case "bible":
      return row.group === "Bible";
    case "saints":
      // The Saints page's own search found the saints and what they wrote.
      return row.group === "Saints" || row.id.startsWith("work-");
    case "prayers":
      return row.group === "Prayers";
    case "reading":
      return row.group === "Reading";
    case "theology":
      // The theology library's own list, and what the corpus files with it
      // (the dictionary, the Fathers on everyday struggles).
      return row.section !== undefined || row.group === "Topics";
    case "councils":
      return row.group === "Councils & Heresies";
    case "history":
      return row.group === "History";
    case "shop":
      return row.href === "/shop" || row.href.startsWith("/shop/");
  }
}

const PREFIX_KIND: readonly [string, KindId][] = [
  ["saint-", "saints"],
  ["work-", "writings"],
  ["rule-", "rules"],
  ["akathist-", "akathists"],
  ["chant-", "chants"],
  ["lesson-", "lessons"],
  ["plan-", "plans"],
  ["walkthrough-", "walkthroughs"],
  ["council-", "councils"],
  ["heresy-", "heresies"],
  ["dictionary-", "dictionary"],
];

/** What a row is behind a door, or null where the door has no kinds or the row is none of them. */
export function kindIn(row: SearchRow, door: DoorId): KindId | null {
  const kinds = DOOR_KINDS[door];
  if (!kinds) return null;
  let kind: KindId | null = null;
  if (door === "theology" && row.section) kind = SECTION_KIND[row.section];
  else kind = PREFIX_KIND.find(([prefix]) => row.id.startsWith(prefix))?.[1] ?? null;
  return kind && kinds.includes(kind) ? kind : null;
}

/** The rows behind a door, narrowed to one of its kinds when one is chosen. */
export function behind(rows: readonly SearchRow[], door: DoorId, kind: KindId | null = null): SearchRow[] {
  return rows.filter((r) => inDoor(r, door) && (!kind || kindIn(r, door) === kind));
}

/** A row ready to be searched (./match.ts, findable). */
export type Prepared = Findable & { row: SearchRow };

export function prepare(rows: readonly SearchRow[]): Prepared[] {
  return rows.map((row) => ({ row, ...findable(row) }));
}

/** Every row the words find, best first, then by name (./match.ts, ranked), with no limit: each door is asked of them all. */
export function rank(prepared: readonly Prepared[], query: string): SearchRow[] {
  return ranked(prepared, query);
}

/**
 * The results: rows worked out from the words themselves first (a typed Bible
 * reference), then rows only the Bible's own parser names (a book by its
 * abbreviation, "mt", which no name in the list begins with), then the
 * index's own, each address once.
 */
export function results(
  prepared: readonly Prepared[],
  query: string,
  extra: { lead?: readonly SearchRow[]; boost?: readonly string[] } = {},
): SearchRow[] {
  const ranked = rank(prepared, query);
  if (!query.trim()) return ranked;
  const seen = new Set<string>();
  const out: SearchRow[] = [];
  const take = (row: SearchRow | undefined) => {
    if (!row || seen.has(row.href)) return;
    seen.add(row.href);
    out.push(row);
  };
  for (const row of extra.lead ?? []) take(row);
  if (extra.boost?.length) {
    const found = new Set(ranked.map((r) => r.id));
    const byId = new Map(prepared.map((p) => [p.row.id, p.row]));
    for (const id of extra.boost) if (!found.has(id)) take(byId.get(id));
  }
  for (const row of ranked) take(row);
  return out;
}

const PREFIX_PICTURE: readonly [string, string][] = [
  ["chant-", "/art/window/chants.v1.webp"],
  ["walkthrough-", "/art/window/walkthroughs.v1.webp"],
];

/**
 * The picture a row wears: its own (a saint's icon, a page's drawing), or a
 * window of the drawing its part wears, so that an answer shows at a glance
 * where it comes from. None for the app's own screens (Settings).
 */
export function pictureOf(row: SearchRow): string | null {
  if (row.picture) return row.picture;
  if (inDoor(row, "shop")) return doorOf("shop").picture ?? null;
  const made = PREFIX_PICTURE.find(([prefix]) => row.id.startsWith(prefix));
  if (made) return made[1];
  const door = row.section ? "theology" : GROUP_DOOR[row.group];
  return door ? (doorOf(door).picture ?? null) : null;
}

/**
 * A line cut where the typed words are in it, to set them in the ink: case
 * and accents aside, so "nicaea" lights "Nicaea" and "chrysostomos" lights
 * "Chrysóstomos". Every place they are found; the pieces join back into the
 * line unchanged.
 */
export function hitParts(text: string, query: string): { text: string; hit: boolean }[] {
  const q = normalize(query.trim());
  if (!q || !text) return [{ text, hit: false }];
  // Fold the name a character at a time, remembering where each folded
  // letter came from, so a match in the folded name maps back to the name.
  let folded = "";
  const from: number[] = [];
  for (let i = 0; i < text.length; ) {
    const cp = text.codePointAt(i) ?? 0;
    const ch = String.fromCodePoint(cp);
    const f = normalize(ch);
    for (let k = 0; k < f.length; k++) from.push(i);
    folded += f;
    i += ch.length;
  }
  const spans: { at: number; length: number }[] = [];
  const light = (w: string, wordsOnly: boolean) => {
    for (let at = folded.indexOf(w); at >= 0; at = folded.indexOf(w, at + w.length)) {
      if (!wordsOnly || at === 0 || !/[\p{L}\p{N}]/u.test(folded[at - 1])) spans.push({ at, length: w.length });
    }
  };
  light(q, false);
  // Found by its words and not by its letters ("saint nicholas" in "St. Nicholas"): each word is lit where it begins one,
  // and of a question ("what is confession") only the words that name something.
  if (!spans.length) {
    const typed = pastTitle(wordsOf(query));
    const named = typed.filter((w) => !isLittle(w));
    for (const w of named.length ? named : typed) light(w, true);
  }
  spans.sort((a, b) => a.at - b.at);
  const parts: { text: string; hit: boolean }[] = [];
  let cursor = 0;
  for (const { at, length } of spans) {
    const start = Math.max(cursor, from[at]);
    const lastFolded = at + length - 1;
    const lastStart = from[lastFolded];
    const lastCp = text.codePointAt(lastStart) ?? 0;
    const end = lastStart + String.fromCodePoint(lastCp).length;
    if (start > cursor) parts.push({ text: text.slice(cursor, start), hit: false });
    if (end > start) parts.push({ text: text.slice(start, end), hit: true });
    cursor = Math.max(cursor, end);
  }
  if (cursor < text.length) parts.push({ text: text.slice(cursor), hit: false });
  return parts.length ? parts : [{ text, hit: false }];
}

/* ── A near spelling ───────────────────────────────────────────────────────── */

/** Each word the rows are named and described in, folded, with the form shown and how often it occurs. */
export type Vocabulary = Map<string, { word: string; n: number }>;

const WORD = /[\p{L}\p{N}]+(?:['’][\p{L}]+)?/gu;

export function vocabulary(rows: readonly SearchRow[]): Vocabulary {
  const vocab: Vocabulary = new Map();
  for (const row of rows) {
    const text = `${row.label} ${row.line ?? ""} ${(row.names ?? []).join(" ")} ${row.keywords ?? ""}`;
    for (const match of text.matchAll(WORD)) {
      const shown = match[0].toLocaleLowerCase();
      if (shown.length < 3 || /^\d+$/.test(shown)) continue;
      const key = normalize(shown);
      const had = vocab.get(key);
      if (had) had.n += 1;
      else vocab.set(key, { word: shown, n: 1 });
    }
  }
  return vocab;
}

/** Letters taken for one another by their sound. */
const ALIKE: readonly string[] = ["aeiouy", "ckqx", "csz", "bv", "fvp", "dt", "gj", "mn"];
/** And those a name may begin with either of: Catherine and Katherine, Zion and Sion. */
const BEGINS: readonly string[] = ["ck", "sz", "fp", "gj", "bv", "iy"];
/** And by the thumb, which lands beside the letter it meant. */
const KEYS: readonly string[] = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];

const isLatin = (c: string) => c >= "a" && c <= "z";
const among = (sets: readonly string[], a: string, b: string) => sets.some((set) => set.includes(a) && set.includes(b));
const keyOf = (c: string) => KEYS.flatMap((row, y) => (row.includes(c) ? [[row.indexOf(c) + y / 2, y]] : []))[0];

function besideOnKeys(a: string, b: string): boolean {
  const [[ax, ay], [bx, by]] = [keyOf(a), keyOf(b)];
  return Math.abs(ax - bx) <= 1 && Math.abs(ay - by) <= 1;
}

/**
 * How great a slip turns the library's word into the one typed, or Infinity
 * where it is another word and no slip: a letter swapped with its neighbour,
 * doubled, dropped or added, or taken for one that sounds like it or lies
 * beside it. One such slip for a word of five letters or fewer, two for a
 * long one. In a short word almost any change makes another true word, so
 * there a vowel, an h or the s of more than one may come or go, and no other
 * letter; and of four letters none is changed for another.
 *
 * Until January 2027 any two changes would do, and a true word the library
 * does not hold was mended into another: "hell" into "held", "wedding" into
 * "reading", "refund" into "refused", "gold" into "God". A reader told that
 * nothing was found knows more than one who is answered about something else.
 * Outside the Latin letters nothing is known of which are alike, and any may be.
 */
export function slip(typedWord: string, libraryWord: string): number {
  const length = typedWord.length;
  const max = length <= 5 ? 1 : length <= 7 ? 1.5 : 2;
  const most = Math.ceil(max);
  // The first letter is the one a hand gets right: with another it is another word.
  const swapped = typedWord[0] === libraryWord[1] && typedWord[1] === libraryWord[0];
  if (typedWord[0] !== libraryWord[0] && !swapped && !among(BEGINS, typedWord[0], libraryWord[0])) return Infinity;
  // Two ways to write one sound are no slip at all: "Serafim".
  const a = typedWord.replace(/ph/g, "f");
  const b = libraryWord.replace(/ph/g, "f");
  if (Math.abs(a.length - b.length) > most) return Infinity;
  const comesOrGoes = (s: string, i: number) => {
    if (s[i] === s[i - 1] || s[i] === s[i + 1] || (s[i] === "s" && i === s.length - 1)) return 0.5;
    return length > 5 || !isLatin(s[i]) || s[i] === "h" || (length > 4 && "aeiouy".includes(s[i])) ? 1 : 2;
  };
  const isTakenFor = (x: string, y: string) => {
    if (x === y) return 0;
    if (!isLatin(x) || !isLatin(y)) return 1;
    if (among(ALIKE, x, y)) return length > 4 ? 1 : 2;
    return length > 5 && besideOnKeys(x, y) ? 1.2 : 2;
  };
  const inA = Array.from(a, (_, i) => comesOrGoes(a, i));
  const inB = Array.from(b, (_, j) => comesOrGoes(b, j));
  let before: number[] = [];
  let above = [0];
  for (const cost of inB) above.push(above[above.length - 1] + cost);
  for (let i = 1; i <= a.length; i++) {
    const row = [above[0] + inA[i - 1]];
    let least = row[0];
    for (let j = 1; j <= b.length; j++) {
      // No path that far off the straight one is cheap enough to matter.
      let d = Infinity;
      if (Math.abs(i - j) <= most * 2) {
        d = Math.min(above[j] + inA[i - 1], row[j - 1] + inB[j - 1], above[j - 1] + isTakenFor(a[i - 1], b[j - 1]));
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d = Math.min(d, before[j - 2] + 1);
      }
      row.push(d);
      if (d < least) least = d;
    }
    // A swap reaches back a row, and may yet take one from it.
    if (least > max + 1) return Infinity;
    before = above;
    above = row;
  }
  return above[b.length] <= max ? above[b.length] : Infinity;
}

/**
 * The words as the library spells them, when one is a letter or two off
 * ("chrystostom" gives "chrysostom"), or null when every word is the
 * library's own or none is near. The least slip wins, then the most used.
 */
export function nearSpelling(vocab: Vocabulary, query: string): string | null {
  let changed = false;
  const words = query.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return null;
  const fixed = words.map((word) => {
    const key = normalize(word);
    if (key.length < 4 || vocab.has(key) || isLittle(key) || /\d/.test(key)) return word;
    let best: { word: string; d: number; n: number } | null = null;
    // The letters it may begin with, asked first: they let nine words in ten go at once.
    const begins = key[0] + key[1] + BEGINS.filter((set) => set.includes(key[0])).join("");
    for (const [candidate, v] of vocab) {
      if (!begins.includes(candidate[0])) continue;
      const d = slip(key, candidate);
      if (d !== Infinity && (!best || d < best.d || (d === best.d && v.n > best.n))) best = { word: v.word, d, n: v.n };
    }
    if (!best) return word;
    changed = true;
    return best.word;
  });
  return changed ? fixed.join(" ") : null;
}
