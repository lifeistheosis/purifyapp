/**
 * The Herald's rules: what an update tells, and where (docs/HERALD.md; his word, 2026-12-25: "ensure the harold system
 * is objective and systemized so it's not just random try and figure it out process").
 *
 * What is new is found, not remembered (scripts/lib/herald-found.mjs). Each thing found is then told by a line of the
 * version's note, or left out for one of five reasons, in data/changelog/checklists/<version>.json under "found".
 * These rules hold the two together, and hold the note to its form and its order. Each is a yes or a no, so two people
 * writing the same update come to the same note. Pure: scripts/herald.mjs asks, and so does the unit test.
 */

import { NOTE_FORM, boardOf, itemText, type NoteItem } from "./updateHierarchy";

/** The only reasons for a new thing not to be told. */
export const NOT_TOLD = {
  few: "only a few readers have it (a priest, a moderator)",
  days: "it stands for some days alone (a season, an offer)",
  off: "it is switched off in this version",
  part: "it is part of how an update is told",
  site: "only the website has it, and the note is the app's",
} as const;

export type NotTold = { not: keyof typeof NOT_TOLD; why: string };
/** Where one found thing is told: a row's name, a plain line word for word, or the reason it is not. */
export type Account = string | NotTold;
export type Accounts = Record<string, Account | Account[]>;

const accountsOf = (a: Account | Account[] | undefined): Account[] => (a === undefined ? [] : Array.isArray(a) ? a : [a]);
/** What a line is known by: a row by its name, a plain line by its words. */
const nameOf = (it: NoteItem): string => (typeof it !== "string" && it.title ? it.title : itemText(it));

/** The tabs as the app stands them: Today, Bible, Discover, Prayers, You. What is under no other tab is Discover's. */
function tabOf(href: string | undefined): number {
  const first = (href ?? "").split("/")[1] ?? "";
  return first === "" ? 0 : first === "bible" ? 1 : first === "prayers" ? 3 : first === "settings" || first === "account" ? 4 : 2;
}

/** Everything found is told, or has its reason; and what stands under New was found new. */
export function accountProblems(ids: readonly string[], accounts: Accounts | undefined, items: readonly NoteItem[]): string[] {
  const problems: string[] = [];
  const lines = new Set(items.map(nameOf));
  const told = new Set<string>();
  for (const id of ids) {
    const own = accountsOf(accounts?.[id]);
    if (!own.length || own.some((a) => a === "")) problems.push(`${id} is new, and nothing says where it is told.`);
    for (const a of own) {
      if (typeof a !== "string") {
        if (!(a.not in NOT_TOLD)) problems.push(`${id}: "${String(a.not)}" is not one of the reasons (${Object.keys(NOT_TOLD).join(", ")}).`);
        else if (!a.why?.trim()) problems.push(`${id} is not told (${a.not}), and does not say why.`);
      } else if (a && !lines.has(a)) problems.push(`${id} is told by "${a}", and the note has no such line.`);
      else told.add(a);
    }
  }
  for (const id of Object.keys(accounts ?? {})) if (!ids.includes(id)) problems.push(`${id} was not found new: take it out.`);
  for (const row of boardOf(items)?.fresh ?? []) {
    if (!told.has(row.title ?? "")) problems.push(`"${row.title}" stands under New, and nothing new was found behind it: it is Better, or Fixed.`);
  }
  return problems;
}

/** More new things than this in one section of the library are told by their number. */
const FEW = 3;

/**
 * What joined the library is told, all of it: up to three of a section by name, each on a row that opens it, and more by
 * their number, on a row that opens the section. 2.1's two prayers came in after its note was written, and nothing
 * noticed (found by Posts, 2026-12-25).
 */
export function libraryProblems(items: readonly NoteItem[], sections: Readonly<Record<string, readonly string[]>>): string[] {
  const board = boardOf(items);
  if (!board) return [];
  const problems: string[] = [];
  const own = new Set(board.fresh.map((r) => r.href));
  const rows = new Map(board.library.map((r) => [r.href, r]));
  for (const [section, all] of Object.entries(sections)) {
    const things = all.filter((href) => !own.has(href));
    if (things.length > FEW) {
      const row = rows.get(`/${section}`);
      if (row?.text !== `${things.length} new`) problems.push(`${things.length} are new in ${section}, and the note ${row ? `says "${row.text}"` : "does not say so"}.`);
      rows.delete(`/${section}`);
    } else for (const href of things) if (!rows.delete(href)) problems.push(`${href} is new, and the note does not name it.`);
  }
  for (const row of rows.values()) problems.push(`"${row.title}" stands in the library, and nothing new was found behind it.`);
  return problems;
}

/** The note's four parts, their most and their lengths, and their order. */
export function noteProblems(items: readonly NoteItem[], sections: Readonly<Record<string, readonly string[]>>): string[] {
  const board = boardOf(items);
  if (!board) return ["The note names nothing new (docs/UPDATE-HIERARCHY.md, \"The form of a note\")."];
  const problems: string[] = [];
  for (const [part, name] of [["fresh", "New"], ["library", "In the library"], ["better", "Better"], ["fixed", "Fixed"]] as const) {
    if (board[part].length > NOTE_FORM[part]) problems.push(`${name} has ${board[part].length} lines: ${NOTE_FORM[part]} at most.`);
  }
  for (const row of [...board.fresh, ...board.library]) {
    if ((row.title?.length ?? 0) > NOTE_FORM.title) problems.push(`"${row.title}" is over ${NOTE_FORM.title} letters.`);
    if (row.text.length > NOTE_FORM.line) problems.push(`"${row.text}" is over ${NOTE_FORM.line} letters.`);
  }
  for (const { text } of [...board.better, ...board.fixed]) if (text.length > NOTE_FORM.plain) problems.push(`"${text}" is over ${NOTE_FORM.plain} letters.`);
  // New: what the update is named for, then as the app's own tabs stand. The library: as Discover's sections stand.
  const inOrder = (places: number[]) => places.every((p, i) => i === 0 || p >= places[i - 1]);
  if (!inOrder(board.fresh.slice(1).map((r) => tabOf(r.href)))) problems.push("New is out of order: after the first, as the tabs stand (Bible, Discover, Prayers, You).");
  const names = Object.keys(sections);
  const sectionOf = (href = "") => names.findIndex((n) => href === `/${n}` || sections[n].includes(href));
  if (!inOrder(board.library.map((r) => sectionOf(r.href)))) problems.push(`The library is out of order: ${names.filter((n) => sections[n].length).join(", ")}.`);
  return problems;
}
