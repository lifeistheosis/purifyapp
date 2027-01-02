// How the one search decides what a query finds. Pure, and apart from the
// palette (components/search/CommandPalette.tsx) so the rule can be tested
// against the real corpus: "does 'dark mode' find the setting" is a question
// about this file and ./buildCorpus.ts, not about a dialog.

import type { SearchItem } from "./types";
import { everyWord, isLittle, namesTogether, nameTyped, ownPlain, pastHonours, pastLittle, pastTitle, plain, plainWords, standsIn } from "./words";

/** Lower case, accents folded: "Chrysóstomos" and "chrysostomos" are one query. */
export function normalize(s: string): string {
  return s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
}

/** A row ready to be searched: its name and everything findable in it, folded once, and as words. */
export type Findable = {
  name: string;
  hay: string;
  /** Both again as words alone (./words.ts, plain). */
  plainName: string;
  plainHay: string;
  nameWords: string[];
  hayWords: string[];
  /** For a saint of the library, his own name past the honours before it; else null. */
  own: string | null;
  /** What a reader may begin with to name it, as words alone: see callsOf. */
  calls: readonly string[];
  /** One of the app's own pages: the first letters of its name are enough to ask for it. */
  page: boolean;
};

/** The number before a book's name, as each language writes it: "1 Peter", "1-е Петра", "1. Petrus", "Α΄ Πέτρου". */
const NUMBERED = /^\s*(?:\d\S*|\p{L}[\u0384\u0374\u02b9'\u2019])\s+/u;
const ARTICLE = /^\s*(?:the|an?)\s+/i;

/**
 * The beginnings a row answers to as its own name: the name past what stands
 * before it (a saint's honours, a book's number, "The"), and its other names,
 * whole and past the same. So "mary" is the Virgin Mary as it is Mary of
 * Egypt, "gospel" is the four Gospels, and "fast" is the Fast before it is
 * "Fasting on Today".
 */
function callsOf(item: SearchItem): string[] {
  const bare = item.id.startsWith("saint-") ? ownPlain : (name: string) => plain(name.replace(item.id.startsWith("book-") ? NUMBERED : ARTICLE, ""));
  return [bare(item.label), ...(item.names ?? []).flatMap((n) => [plain(n), bare(n)])];
}

/** Everything on a row that can be found: its name, its line, its other names and the words kept with it. */
export function wordsOn(item: SearchItem): string {
  // The line under a theology study or a dictionary word is searched after
  // the name, as the theology library's own search always searched it.
  return `${item.label} ${item.sublabel ?? ""} ${item.keywords ?? ""} ${(item.names ?? []).join(", ")} ${item.line ?? ""}`;
}

// A row is made ready once, however often its list is searched.
const READY = new WeakMap<SearchItem, Findable>();

export function findable(item: SearchItem): Findable {
  const made = READY.get(item);
  if (made) return made;
  const all = wordsOn(item);
  const hayWords = plainWords(all);
  // "Lord's" is read as two words, and a reader who types "lords prayer" means one: it is kept both ways.
  if (/\p{L}['\u2019\u02bc]\p{L}/u.test(all)) hayWords.push(...plainWords(all.replace(/['\u2019\u02bc]/g, "")));
  const ready: Findable = {
    name: normalize(item.label),
    hay: normalize(all),
    plainName: plain(item.label),
    plainHay: hayWords.join(" "),
    nameWords: plainWords(item.label),
    hayWords,
    own: item.id.startsWith("saint-") ? ownPlain(item.label) : null,
    calls: callsOf(item),
    page: item.id.startsWith("page-"),
  };
  READY.set(item, ready);
  return ready;
}

/** Scripts written with no space between words: there any letter may begin one. */
const UNSPACED = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}]/u;

/** From this many letters on, a word that stands in the middle of another is a part of it ("gebet" in "Abendgebete"). */
const A_PART = 5;
/** From this many a word typed whole comes before the longer ones it begins ("christ" before "Christopher"). */
const A_WORD = 4;
/** And from this many the beginning of a page's name is the page ("pray" is Prayers before it is "Learn to pray"). */
const A_PAGE = 3;

/** Whether `text` goes on past `line` with the end of a word: nothing, a space, or the s of more than one. */
function wholeTo(text: string, line: string): boolean {
  return /^s?(?:$|[^\p{L}\p{N}])/u.test(text.slice(line.length));
}

/**
 * The rows a query finds, best first; among equals, the one a reader most
 * likely means (./standing.ts), then by name.
 *
 * By its letters: what is called by the words typed (its name, or its name
 * past "The", past a book's number, past a saint's honours, or one of his
 * other names); then a name that holds them as whole words; then what begins
 * with them as letters, its name first and then a word of it (in any script);
 * then a word of anything else on the row. Then by its words, for what the
 * letters missed: "st nicholas" and "saint nicholas" for "St. Nicholas".
 * Letters inside a word come last, and short ones only when nothing else
 * answers: until January 2027 "lent" gave Valentinianism second.
 *
 * A title typed before a name asks for a saint by that name, and says
 * nothing of how the library writes him: "St. Peter" is the "Holy Apostle
 * Peter" as much as "St. Peter Chrysologus". So a saint is measured by his
 * own name, the honours before it passed over.
 *
 * When nothing answers, the rows that hold every word typed, in any order. And
 * saints asked for together who have each a page of their own are each found:
 * "Sts. Peter and Paul". And then the honour before a name is passed over:
 * "Father Seraphim of Sarov", "Holy Nicholas". And last the little words of a
 * question: "how do I delete my account" is "delete account".
 */
export function ranked<T extends SearchItem>(prepared: readonly (Findable & { row: T })[], query: string): T[] {
  const q = normalize(query.trim());
  if (!q) return [];
  const letters = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const unspaced = UNSPACED.test(q);
  const wordStart = new RegExp(unspaced ? letters : `(?:^|[^\\p{L}\\p{N}])${letters}`, "u");
  const wholeWord = new RegExp(`(?:^|[^\\p{L}\\p{N}])${letters}s?(?:$|[^\\p{L}\\p{N}])`, "u");
  const line = plain(query);
  const name = nameTyped(query);
  const titled = name !== query.trim();
  const asked = plainWords(name);
  const askedLine = asked.join(" ");
  const score = (p: Findable): number => {
    if (titled && p.own !== null) {
      if (p.calls.some((c) => c.startsWith(askedLine))) return 0;
      if (standsIn(askedLine, p.plainName)) return 1;
      if (everyWord(asked, p.nameWords)) return 2;
      if (standsIn(askedLine, p.plainHay)) return 3;
      return everyWord(asked, p.hayWords) ? 6 : -1;
    }
    const begins = p.name.startsWith(q);
    const called = line ? p.calls.filter((c) => c.startsWith(line)) : [];
    if ((begins && wholeTo(p.name, q)) || called.some((c) => wholeTo(c, line))) return 0;
    if (p.page && q.length >= A_PAGE && (begins || (line && p.calls[0].startsWith(line)))) return 0;
    if (q.length >= A_WORD && wholeWord.test(p.name)) return 1;
    if (begins || called.length) return 2;
    if (wordStart.test(p.name)) return 3;
    if (wordStart.test(p.hay)) return 4;
    if (line && p.plainName.startsWith(line)) return 5;
    if (standsIn(line, p.plainName)) return 6;
    if (standsIn(line, p.plainHay)) return 7;
    return q.length >= A_PART && p.name.includes(q) ? 8 : -1;
  };
  let scored = prepared.map((p) => ({ row: p.row, s: score(p) })).filter((x) => x.s >= 0);
  if (!scored.length) scored = prepared.filter((p) => p.hay.includes(q)).map((p) => ({ row: p.row, s: p.name.includes(q) ? 8 : 9 }));
  const typed = pastTitle(plainWords(query));
  // The words of a Bible reference ("matthew 5") are not looked for one by one: the reference has its own row.
  if (!scored.length && typed.length > 1 && !typed.some((w) => /^\p{N}/u.test(w))) {
    scored = prepared
      .filter((p) => everyWord(typed, p.hayWords))
      .map((p) => {
        // The more of them its name holds, or one of its other names, the sooner it comes; and of two that hold as
        // many, the one whose name is said more wholly: "pray saints" is "On praying to the saints", not "The Prayer of St. Ephrem".
        const held = typed.filter((w) => everyWord([w], p.nameWords) || p.calls.some((c) => standsIn(w, c))).length / typed.length;
        const name = p.nameWords.filter((w) => !isLittle(w));
        return { row: p.row, s: 7 - held - name.filter((n) => typed.some((w) => n.startsWith(w))).length / (name.length || 1) / 10 };
      });
  }
  const names = namesTogether(name);
  if (names.length && !prepared.some((p) => p.own !== null && everyWord(asked, p.nameWords))) {
    const found = new Set(scored.map((x) => x.row));
    const each = prepared.filter((p) => p.own !== null && !found.has(p.row) && names.some((n) => ` ${p.own} `.startsWith(` ${n} `)));
    scored.push(...each.map((p) => ({ row: p.row, s: titled ? 3 : 8 })));
  }
  if (!scored.length) {
    const bare = pastHonours(query);
    if (bare) {
      // For a name alone: "elder fire" is not St. Florian, whose line says he guards from fire.
      const called = (row: T) => everyWord(plainWords(bare), plainWords(`${row.label} ${row.keywords ?? ""} ${(row.names ?? []).join(" ")}`));
      const honoured = ranked(prepared, `St. ${bare}`).filter((row) => findable(row).own === null || called(row));
      if (honoured.length) return honoured;
    }
    const rest = pastLittle(query);
    return rest ? ranked(prepared, rest) : [];
  }
  scored.sort((a, b) => a.s - b.s || (b.row.standing ?? 0) - (a.row.standing ?? 0) || a.row.label.localeCompare(b.row.label));
  return scored.map((x) => x.row);
}

/** The rows a query finds in a list not yet made ready for it, no more than the limit. */
export function matches(items: readonly SearchItem[], query: string, limit = 40): SearchItem[] {
  return ranked(items.map((row) => ({ row, ...findable(row) })), query).slice(0, Math.max(0, limit));
}

/** The catalog's line for a key, or null when it has none (it answers a miss with the key). */
function line(t: (key: string) => string, key: string | undefined): string | null {
  if (!key) return null;
  const said = t(key);
  return said && said !== key ? said : null;
}

/** A counted line ("21 chapters"), or null when the catalog cannot say it. */
function counted(
  tn: ((keyBase: string, count: number) => string) | undefined,
  keyBase: string | undefined,
  count: number,
): string | null {
  if (!tn || !keyBase) return null;
  const said = tn(keyBase, count);
  // A miss comes back as the key, or with its {count} never filled in.
  return said && !said.startsWith(keyBase) && !said.includes("{") ? said : null;
}

/**
 * The list in the reader's own language, wherever the catalog has the words.
 *
 * The list is one file, written in English, for every language. But many of
 * its rows are named by a catalog key that all 21 languages carry: the 78
 * books, the settings, the passages known by name, the reading plans, some
 * screens. Those are shown as the reader's catalog says them, so a Greek
 * reader sees and can type "Ψαλμοί" and "Ρυθμίσεις". The English name stays
 * findable, since plenty of readers know a book by it. Rows with no key
 * (saints, the Fathers' works, prayers) stay as they are: that text is not
 * translated anywhere in the app yet.
 *
 * For an English reader this returns the rows untouched.
 */
export function inReadersLanguage(
  items: readonly SearchItem[],
  t: (key: string) => string,
  tn?: (keyBase: string, count: number) => string,
): SearchItem[] {
  return items.map((item) => {
    const label = line(t, item.labelKey);
    const sublabel =
      item.sublabelCount === undefined ? line(t, item.sublabelKey) : counted(tn, item.sublabelKey, item.sublabelCount);
    const newLabel = label !== null && label !== item.label;
    const newSublabel = sublabel !== null && sublabel !== item.sublabel;
    if (!newLabel && !newSublabel) return item;
    return {
      ...item,
      label: newLabel ? label : item.label,
      sublabel: newSublabel ? sublabel : item.sublabel,
      keywords: newLabel ? `${item.keywords ?? ""} ${item.label}`.trim() : item.keywords,
    };
  });
}
