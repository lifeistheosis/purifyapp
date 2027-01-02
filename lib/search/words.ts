// The words a reader types, set against the words that stand written.
//
// Every search here looked for the typed line as it stands, letter for letter.
// The library writes "St. Nicholas the Wonderworker", so "st nicholas", typed
// without the point, was found nowhere, and "saint nicholas" nowhere either.
// On 2026-12-24 a reader wrote to ask for a saint the library already had:
// every one of its 352 saints was out of reach typed either way
// (docs/plans/his-notes.md, 29).
//
// So a typed line is also read as words: its points and commas let go, "saint"
// and "st" one word, and the title passed over where a saint is looked for.
// What the letters alone find still comes first, in the order it always had
// (./match.ts).

/** The titles a reader puts before a saint's name, as words. "Ss." is how many parishes write Saints. */
const SAINT = new Set(["st", "sts", "ss", "saint", "saints"]);

/** The one way every title is read. It keeps its point, so "saint" never finds "start". */
const TITLE = "st.";

/** A line as its words: lower case, accents off, no points or commas. */
export function wordsOf(s: string): string[] {
  return s
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
}

/** The same words, one title for all: "Saint Nicholas," and "St Nicholas" are both "st.", "nicholas". */
export function plainWords(s: string): string[] {
  return wordsOf(s).map((w) => (SAINT.has(w) ? TITLE : w));
}

/** A line as words alone: "st. nicholas". */
export function plain(s: string): string {
  return plainWords(s).join(" ");
}

/** The words without a saint's title: "St. James" is james. A title typed alone stays, being all there is. */
export function pastTitle(words: readonly string[]): string[] {
  const rest = words.filter((w) => w !== TITLE && !SAINT.has(w));
  return rest.length ? rest : [...words];
}

/** The words of honour the library writes before a saint's own name (lib/profile/patrons.ts, ownName, letters by them too). */
const HONOURS = new Set(
  "the most holy ever virgin st. apostle apostles and evangelist prophet prophetess forerunner baptist archangel blessed righteous venerable great martyr hieromartyr".split(" "),
);

/** A saint's own name, the honours before it passed over: "Holy Apostle James, Brother of the Lord" is "james brother of the lord". */
export function ownPlain(name: string): string {
  const words = plainWords(name);
  let i = 0;
  while (i < words.length - 1 && HONOURS.has(words[i])) i += 1;
  return words.slice(i).join(" ");
}

/** What was typed without the title before it: "St. Mary of Egypt" is "Mary of Egypt". The title alone stays. */
export function nameTyped(typed: string): string {
  const line = typed.trim();
  return line.replace(/^(?:(?:sts?|ss|saints?)(?:\.\s*|\s+))+/i, "") || line;
}

/** The honours a reader may put before a name, wider than those the library writes. */
const ASKED_WITH = new Set([
  ...HONOURS,
  ..."martyrs greatmartyr protomartyr newmartyr new elder father fr abba abbot abbess mother monk deacon priest bishop archbishop hierarch metropolitan patriarch pope king queen prince princess emperor empress tsar".split(" "),
]);

/**
 * What was typed without the honours before the name: "Father Seraphim of
 * Sarov" and "Holy Seraphim of Sarov" are both "seraphim of sarov". Null when
 * none was typed. For when nothing answers the line with them.
 */
export function pastHonours(typed: string): string | null {
  const words = plainWords(nameTyped(typed));
  let i = 0;
  while (i < words.length - 1 && ASKED_WITH.has(words[i])) i += 1;
  return i ? words.slice(i).join(" ") : null;
}

/** The names of saints asked for together: "Peter and Paul", "Basil, Gregory & John". One name alone is none. */
export function namesTogether(name: string): string[] {
  const names = name
    .split(/\s+and\s+|[,&]/i)
    .map((n) => plain(nameTyped(n)))
    .filter(Boolean);
  return names.length > 1 ? names : [];
}

/** Whether every word typed begins a word of the text, whatever their order: "james brother lord". */
export function everyWord(typed: readonly string[], text: readonly string[]): boolean {
  return typed.length > 0 && typed.every((w) => text.some((t) => t.startsWith(w)));
}

/** Whether a line stands in a text, both as plain() writes them, from the start of a word. */
export function standsIn(line: string, text: string): boolean {
  return line.length > 0 && ` ${text}`.includes(` ${line}`);
}
