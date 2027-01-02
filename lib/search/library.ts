// What the one search looks through: read once, made ready in the reader's
// language, and kept for as long as the app is open.
//
// It was made ready in one piece as the screen opened: every row said in the
// reader's language, laid with the theology library and folded for the
// search, 205ms on a phone six times slower than a desk, in the middle of the
// screen's own opening (N18). So it is made a few milliseconds at a time,
// between frames, and the screen moves as if nothing were being done; in the
// apps before it is asked for, in the app's idle moments.
//
// The two lists are files of the apps' export (app/search-corpus.json,
// app/theology-search.json), read by relative addresses and never apiFetch:
// the apps serve the export from https://localhost, where both are bundled,
// so the search answers on a plane as anywhere. On the website they are read
// when a reader reaches for the search, never before.

import { withDefinitions, mergeIndex, prepare, type Prepared, type SearchRow, type TheologyEntry } from "./engine";
import { inReadersLanguage } from "./match";
import type { SearchItem } from "./types";

export type Library = { rows: readonly SearchRow[]; prepared: readonly Prepared[]; /** The dictionary's words have their meanings under them. */ meanings?: boolean };

/** What the screen is told: the library once it is ready, and whether its lists could not be read (the website, with no signal). */
export type LibraryNow = { library: Library | null; away: boolean };

/** The reader's catalog. */
export type Say = { t: (key: string) => string; tn: (keyBase: string, count: number) => string };

export type Definition = { id: string; definition: string };

type Lists = { corpus: SearchItem[]; theology: TheologyEntry[] };

/** How long the making works before it lets the screen draw, and how many rows it takes between looks at the clock. */
const WORKS_MS = 5;
const AT_A_TIME = 8;

/** The search is up, or a finger is on a way into it. Until then the apps make the lists only while nothing else is going on. */
let hurried = false;
export function hurryLibrary(): void {
  hurried = true;
}

/** Lets everything that waits go first. */
function pause(): Promise<void> {
  return new Promise((resolve) => {
    if (!hurried && typeof window !== "undefined" && typeof window.requestIdleCallback === "function") window.requestIdleCallback(() => resolve(), { timeout: 250 });
    else setTimeout(resolve, 0);
  });
}

/** The lists as the reader's language says them, ready to be searched; null when `stop` says it is no longer wanted. */
export async function makeReady({ corpus, theology }: Lists, say: Say, definitions: readonly Definition[] | null, stop: () => boolean = () => false): Promise<Library | null> {
  let since = performance.now();
  const breathe = async () => {
    if (performance.now() - since < WORKS_MS) return;
    await pause();
    since = performance.now();
  };
  const shown: SearchItem[] = [];
  for (let i = 0; i < corpus.length; i += AT_A_TIME) {
    shown.push(...inReadersLanguage(corpus.slice(i, i + AT_A_TIME), say.t, say.tn));
    await breathe();
    if (stop()) return null;
  }
  const merged = mergeIndex(shown, theology);
  const rows = definitions ? withDefinitions(merged, definitions) : merged;
  const prepared: Prepared[] = [];
  for (let i = 0; i < rows.length; i += AT_A_TIME) {
    prepared.push(...prepare(rows.slice(i, i + AT_A_TIME)));
    await breathe();
    if (stop()) return null;
  }
  return { rows, prepared, meanings: definitions !== null };
}

async function list<T>(url: string): Promise<T[]> {
  const answer = await fetch(url);
  const rows: unknown = answer.ok ? await answer.json() : null;
  if (!Array.isArray(rows)) throw new Error(`${url}: ${answer.status}`);
  return rows as T[];
}

let lists: Promise<Lists> | null = null;

/** Read the two lists, once. Called as a finger comes down on the magnifier, so they are on their way before the screen is. */
export function warmLibrary(): Promise<Lists> {
  lists ??= Promise.all([list<SearchItem>("/search-corpus.json"), list<TheologyEntry>("/theology-search.json")])
    .then(([corpus, theology]) => ({ corpus, theology }))
    .catch((error: unknown) => {
      // Not kept: the next opening, or the signal's return, reads them again.
      lists = null;
      throw error;
    });
  return lists;
}

/** The dictionary's definitions, read only where its words are looked through: a word is found there by its meaning too. */
let definitions: Promise<Definition[]> | null = null;
function readDefinitions(): Promise<Definition[]> {
  definitions ??= import("@/lib/dictionary/terms")
    .then((m) => m.DICTIONARY.map((d) => ({ id: d.id, definition: d.definition })))
    // None, if they could not be read: the words are listed without them.
    .catch(() => []);
  return definitions;
}

let meanings: ReadonlyMap<string, string> | null = null;
/** Read what the dictionary's words mean, for the first answer to say; whoever reads the library is told. */
export function warmMeanings(): void {
  if (meanings) return;
  void readDefinitions().then((all) => {
    meanings ??= new Map(all.map((d) => [`/dictionary#${d.id}`, d.definition]));
    for (const read of readers) read();
  });
}
/** What a word of the dictionary means, by its address, once it is read. */
export const meaningOf = (href: string): string | null => meanings?.get(href) ?? null;

const NOTHING: LibraryNow = { library: null, away: false };
let now: LibraryNow = NOTHING;
/** For which catalog the library is made or being made, and whether with the definitions. */
let asked: { t: Say["t"]; meanings: boolean } | null = null;
const readers = new Set<() => void>();

function say(next: LibraryNow): void {
  now = next;
  for (const read of readers) read();
}

/** Make the library ready in this language, unless it is or is being. */
export async function readyLibrary(words: Say, meanings = false): Promise<void> {
  if (asked && asked.t === words.t && (asked.meanings || !meanings)) return;
  const mine = (asked = { t: words.t, meanings });
  const overtaken = () => asked !== mine;
  try {
    const [files, known] = await Promise.all([warmLibrary(), meanings ? readDefinitions() : null]);
    const library = overtaken() ? null : await makeReady(files, words, known, overtaken);
    if (library) say({ library, away: false });
  } catch {
    if (overtaken()) return;
    asked = null;
    say({ library: now.library, away: true });
  }
}

export function subscribeLibrary(onChange: () => void): () => void {
  readers.add(onChange);
  return () => readers.delete(onChange);
}
export const readLibrary = (): LibraryNow => now;
export const noLibrary = (): LibraryNow => NOTHING;

/** Test seam. */
export function resetLibraryForTests(): void {
  lists = definitions = meanings = null;
  asked = null;
  hurried = false;
  now = NOTHING;
  readers.clear();
}
