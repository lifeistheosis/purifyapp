import type { Interlinear, PackedInterlinear, PackedWord } from "./interlinearPack";
import { packWord, unpackInterlinear, unpackWord } from "./interlinearPack";
import type { Token } from "./load";

/**
 * The Greek beside a chapter, as the apps carry it (2.1.1, the app's weight).
 *
 * interlinearPack.ts wrote each word as an array of its own, and wrote again two things the app has: the English words,
 * which are the verse's own on the page beside them, and the Greek words, which are the line's own above them. Here a
 * verse's numbers stand in one line of text and its parses in another, the English gives its numbers alone, and the
 * Greek says only which words the line does not give: 9.1 MB packed became 6.
 *
 * Nothing is taken on trust. A verse is written short only when it was put together again, here, as the build wrote it,
 * and came out the same; any other keeps the array it had. The website's files are as they were: a page open across a
 * deploy reads those.
 */

/** A verse's Greek in columns: how its words are had (see `wordsOf`), their numbers, their parses. */
export type GreekColumns = { w: 0 | 1 | 2 | string | [0 | 1 | 2, Record<number, string>]; s: string; p?: string };

/** The file: as interlinearPack.ts writes it, or a verse of it short. An English verse given as text is its numbers alone. */
export type InterlinearColumns = Omit<PackedInterlinear, "tokens" | "english"> & {
  tokens: Record<number, PackedWord[] | GreekColumns>;
  english: Record<number, PackedWord[] | string>;
};

/** A grave in the line stands for the acute its word has alone. Both are one sign in the text's Greek (U+1F00 to U+1FFF), the acute a fixed step after the grave. */
const acute = (word: string) =>
  word.replace(/[\u1f00-\u1ffc]/g, (sign) => {
    const at = sign.charCodeAt(0);
    if (at >= 0x1f70 && at <= 0x1f7c && at % 2 === 0) return String.fromCharCode(at + 1);
    if (at === 0x1fd2 || at === 0x1fe2) return String.fromCharCode(at + 1);
    if (at === 0x1fb2 || at === 0x1fc2 || at === 0x1ff2) return String.fromCharCode(at + 2);
    return (at < 0x1f70 || (at >= 0x1f80 && at < 0x1fb0)) && (at % 8 === 2 || at % 8 === 3) ? String.fromCharCode(at + 2) : sign;
  });

/**
 * The words a line of Greek gives: the Septuagint's (0), its comma, stop and question mark words of their own and the
 * raised point left on its word; the New Testament's (1), with no points; and those with each grave an acute (2).
 */
function wordsOf(line: string, way: 0 | 1 | 2): string[] {
  if (way === 0) return line.match(/[^\s,.;]+|[,.;]/g) ?? [];
  const words = line.match(/[\p{L}\p{M}\p{N}'’᾽ʼ]+/gu) ?? [];
  return way === 1 ? words : words.map(acute);
}

const spread = (column: string | undefined, length: number): string[] => {
  const parts = column ? column.split(" ") : [];
  return Array.from({ length }, (_, i) => parts[i] ?? "");
};

function openGreek(c: GreekColumns, line: string): Token[] {
  let words: string[];
  if (typeof c.w === "string") words = c.w.split(" ");
  else if (Array.isArray(c.w)) {
    const other = c.w[1];
    words = wordsOf(line, c.w[0]).map((w, i) => other[i] ?? w);
  } else words = wordsOf(line, c.w);
  const s = spread(c.s, words.length);
  const p = spread(c.p, words.length);
  return words.map((w, i) => ({ w, ...(s[i] ? { s: s[i] } : {}), ...(p[i] ? { p: p[i] } : {}) }));
}

/** An English verse's words, each with its number, from the verse's own words on the page. */
export function openEnglish(numbers: string, verse: string): { w: string; s?: string }[] {
  const words = verse.trim().split(/\s+/);
  const s = spread(numbers, words.length);
  return words.map((w, i) => (s[i] ? { w, s: s[i] } : { w }));
}

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const column = (values: (string | undefined)[]) => values.map((v) => v ?? "").join(" ").trimEnd();

function greekColumns(tokens: Token[], line: string): GreekColumns | PackedWord[] {
  const p = column(tokens.map((t) => t.p));
  const rest = { s: column(tokens.map((t) => t.s)), ...(p ? { p } : {}) };
  const tries: GreekColumns[] = ([0, 1, 2] as const).flatMap((way) => {
    const words = wordsOf(line, way);
    if (words.length !== tokens.length) return [];
    const other = Object.fromEntries(tokens.flatMap((t, i) => (t.w === words[i] ? [] : [[i, t.w]])));
    return [{ w: Object.keys(other).length ? ([way, other] as [0 | 1 | 2, Record<number, string>]) : way, ...rest }];
  });
  tries.push({ w: tokens.map((t) => t.w).join(" "), ...rest });
  const plain = tokens.map(packWord);
  const good = tries.filter((c) => same(openGreek(c, line), tokens.map((t) => unpackWord(packWord(t)))));
  return good.sort((a, b) => JSON.stringify(a).length - JSON.stringify(b).length)[0] ?? plain;
}

/** The chapter's Greek for an app's own files. `verse` gives a verse's words as the page draws them. */
export function packColumns(c: Interlinear, verse: (n: number) => string | undefined): InterlinearColumns {
  const out: InterlinearColumns = { text: c.text, tokens: {}, english: {} };
  for (const [n, tokens] of Object.entries(c.tokens)) out.tokens[Number(n)] = greekColumns(tokens, c.text[Number(n)] ?? "");
  for (const [n, tokens] of Object.entries(c.english)) {
    const words = verse(Number(n));
    const numbers = column(tokens.map((t) => t.s));
    out.english[Number(n)] = words !== undefined && same(openEnglish(numbers, words), tokens.map((t) => (t.s ? { w: t.w, s: t.s } : { w: t.w }))) ? numbers : tokens.map(packWord);
  }
  if (c.hebrew && Object.keys(c.hebrew).length) out.hebrew = c.hebrew;
  if (c.hebrewApart?.length) out.hebrewApart = c.hebrewApart;
  return out;
}

/** What a chapter's file holds, for the reader: an English verse still waiting for its words is its numbers, as text. */
export type OpenedInterlinear = Omit<Interlinear, "english"> & { english: Record<number, { w: string; s?: string }[] | string> };

/** Opens either file. Never throws on one short of a part, as unpackInterlinear does not. */
export function unpackColumns(file: Partial<InterlinearColumns | PackedInterlinear>): OpenedInterlinear {
  const tokens: Record<number, PackedWord[]> = {};
  const greek: Record<number, Token[]> = {};
  for (const [n, t] of Object.entries(file.tokens ?? {})) {
    if (Array.isArray(t)) tokens[Number(n)] = t;
    else greek[Number(n)] = openGreek(t, file.text?.[Number(n)] ?? "");
  }
  const english: Record<number, PackedWord[]> = {};
  const numbers: Record<number, string> = {};
  for (const [n, e] of Object.entries(file.english ?? {})) {
    if (typeof e === "string") numbers[Number(n)] = e;
    else english[Number(n)] = e;
  }
  const opened = unpackInterlinear({ ...file, tokens, english } as Partial<PackedInterlinear>);
  return { ...opened, tokens: { ...opened.tokens, ...greek }, english: { ...opened.english, ...numbers } };
}

/** A verse's English words with their numbers. The verse's own words are put to them once, and the same list is given from then on. */
export function englishOf(lines: Pick<OpenedInterlinear, "english"> | null | undefined, n: number, verse: string): { w: string; s?: string }[] | undefined {
  const had = lines?.english[n];
  if (!lines || typeof had !== "string") return had as { w: string; s?: string }[] | undefined;
  return (lines.english[n] = openEnglish(had, verse));
}
