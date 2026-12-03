/**
 * Before the LLC (his word, 2026-11-30: "the point here is to track what from my personal account
 * went to purify before we had the LLC setup", and "yes of course on its own"). His own Cash App
 * activity, exported as a CSV file, read in his browser on the admin's page
 * (components/admin/tabs/BeforeLlcTab.tsx) and never sent anywhere: Cash App gives no API for a
 * personal account, and this is his money, not Purify's books.
 *
 * Only what the record needs is kept: money that went out, completed, before the day Purify's own bank
 * took over. Deposits, money received and everything from that day on are dropped as the file is read.
 * Until 2026-12-03 the end was the day the LLC was formed; his statements then showed Purify's bills
 * still paid from his own card for a month after it, until the company's bank was open, and at his
 * word ("yes for all") the page keeps those too, each marked as after the LLC (`afterTheLlc`).
 *
 * Cash App's columns are found by their names, since guides disagree on the export and it may
 * change: the transaction's id, its date, its type, the amount (the net amount when there is one),
 * its status, the note and the other side's name. A file without a date and an amount is refused
 * with the columns it has, so the fix needs only the header row, never anyone's money.
 *
 * Pure, so it is tested as it is (lib/admin/__tests__/cashAppCsv.test.ts).
 */

export type Payment = {
  id: string;
  /** YYYY-MM-DD, the day as Cash App wrote it. */
  date: string;
  /** Dollars and cents, as a positive number of cents. */
  cents: number;
  to: string;
  type: string;
  note: string;
};

export type Mark = { state: "purify" | "not"; what?: string; note?: string };
export type Marks = Record<string, Mark>;

export type ReadResult = { ok: true; payments: Payment[]; read: number; kept: number } | { ok: false; error: string; columns: string[] };

/**
 * What a payment for Purify was for: the lines a CPA sorts start-up costs by. Goods bought to sell in
 * the shop stand apart (his word, 2026-12-03: Temu is "where I actually source the items"): stock is
 * counted against what it sells for, not as a bill, so the CPA must see it on its own line.
 */
export const WHAT_FOR = [
  "Hosting and services",
  "Software and tools",
  "Design and content",
  "Equipment",
  "Goods to sell (inventory)",
  "Legal and filing",
  "Marketing",
  "Other",
] as const;

/** RFC 4180 rows: quoted fields, doubled quotes, commas and line breaks inside quotes, CRLF, a BOM. */
export function csvRows(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  const s = text.replace(/^﻿/, "");
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (quoted) {
      if (c === '"') {
        if (s[i + 1] === '"') {
          field += '"';
          i++;
        } else quoted = false;
      } else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") {
      row.push(field);
      field = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && s[i + 1] === "\n") i++;
      row.push(field);
      if (row.some((f) => f.trim() !== "")) rows.push(row);
      row = [];
      field = "";
    } else field += c;
  }
  row.push(field);
  if (row.some((f) => f.trim() !== "")) rows.push(row);
  return rows;
}

const COLUMNS = {
  id: ["transaction id", "id"],
  date: ["date", "transaction date", "date (utc)"],
  type: ["transaction type", "type"],
  amount: ["net amount", "amount", "total"],
  status: ["status"],
  note: ["notes", "note", "memo"],
  to: ["name of sender/receiver", "name", "recipient", "counterparty", "merchant"],
} as const;

/** Cents from "$1,234.56", "-$7.00", "($7.00)", "-7"; null when it is not an amount. Negative is money out. */
export function centsOf(raw: string): number | null {
  const t = raw.trim();
  if (!t) return null;
  const negative = /^-|^\(.*\)$|-\s*\$|\$\s*-/.test(t);
  const digits = t.replace(/[^0-9.]/g, "");
  if (!digits || !/^\d*\.?\d*$/.test(digits)) return null;
  const cents = Math.round(Number(digits) * 100);
  return Number.isFinite(cents) ? (negative ? -cents : cents) : null;
}

/** YYYY-MM-DD from "2025-03-14 18:22:10 EDT", "2025-03-14T18:22:10Z", "03/14/2025" or "Mar 14, 2025"; null if none. */
export function dayOfDate(raw: string): string | null {
  const t = raw.trim();
  const iso = /^(\d{4})-(\d{2})-(\d{2})/.exec(t);
  if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}`;
  const us = /^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(t);
  if (us) return `${us[3]}-${us[1].padStart(2, "0")}-${us[2].padStart(2, "0")}`;
  const ms = Date.parse(t.replace(/\s+[A-Z]{2,4}$/, ""));
  if (Number.isNaN(ms)) return null;
  const d = new Date(ms);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

const FAILED = /fail|cancel|declin|revers|refund|pending|waiting/i;

/**
 * The money that went out, completed, from a Cash App CSV file: before `until` (YYYY-MM-DD, the day
 * Purify's own bank took over), or all of it while that day is not set ("").
 */
export function readCashApp(text: string, until: string): ReadResult {
  const rows = csvRows(text);
  if (!rows.length) return { ok: false, error: "The file is empty.", columns: [] };
  const head = rows[0].map((h) => h.trim().toLowerCase());
  const col = (names: readonly string[]) => {
    for (const n of names) {
      const i = head.indexOf(n);
      if (i >= 0) return i;
    }
    return -1;
  };
  const at = Object.fromEntries(Object.entries(COLUMNS).map(([k, names]) => [k, col(names)])) as Record<keyof typeof COLUMNS, number>;
  if (at.date < 0 || at.amount < 0) {
    return { ok: false, error: "This file has no date or no amount column, so it is not one this page can read.", columns: rows[0].map((h) => h.trim()) };
  }
  const payments: Payment[] = [];
  for (const r of rows.slice(1)) {
    const get = (i: number) => (i >= 0 ? (r[i] ?? "").trim() : "");
    const date = dayOfDate(get(at.date));
    const cents = centsOf(get(at.amount));
    if (!date || cents === null || cents >= 0) continue;
    if (until && date >= until) continue;
    if (FAILED.test(get(at.status))) continue;
    const to = get(at.to);
    const id = get(at.id) || `${date}|${cents}|${to}|${get(at.note)}`;
    payments.push({ id, date, cents: -cents, to, type: get(at.type), note: get(at.note) });
  }
  return { ok: true, payments, read: rows.length - 1, kept: payments.length };
}

/** A second file joins the first: one row per payment, newest first. */
export function mergePayments(a: readonly Payment[], b: readonly Payment[]): Payment[] {
  const byId = new Map<string, Payment>();
  for (const p of [...a, ...b]) byId.set(p.id, p);
  return [...byId.values()].sort((x, y) => (x.date === y.date ? y.cents - x.cents : x.date < y.date ? 1 : -1));
}

/** Every payment to the same name gets the same mark (his "mark all from this payee"). */
export function markAllTo(payments: readonly Payment[], marks: Marks, to: string, mark: Mark): Marks {
  const next = { ...marks };
  for (const p of payments) if (p.to === to) next[p.id] = { ...next[p.id], ...mark };
  return next;
}

/**
 * Paid after the LLC was formed, from his own money all the same. The day it was formed counts with
 * before: the filing fee that formed it is paid that day.
 */
export const afterTheLlc = (date: string, formedOn: string): boolean => Boolean(formedOn) && date > formedOn;

export function totals(
  payments: readonly Payment[],
  marks: Marks,
  formedOn = "",
): { purifyCents: number; purify: number; open: number; beforeCents: number; afterCents: number } {
  let purifyCents = 0;
  let purify = 0;
  let open = 0;
  let afterCents = 0;
  for (const p of payments) {
    const m = marks[p.id];
    if (m?.state === "purify") {
      purifyCents += p.cents;
      purify += 1;
      if (afterTheLlc(p.date, formedOn)) afterCents += p.cents;
    } else if (!m) open += 1;
  }
  return { purifyCents, purify, open, beforeCents: purifyCents - afterCents, afterCents };
}

const cell = (v: string) => (/[",\n\r]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
export const dollars = (cents: number) => `$${(cents / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

/**
 * The list for his CPA: every payment marked for Purify, oldest first, each saying whether it came
 * before the LLC or after it (paid from his own money all the same), and the total; with a total for
 * each part when there is an after.
 */
export function cpaCsv(payments: readonly Payment[], marks: Marks, formedOn = ""): string {
  const mine = payments.filter((p) => marks[p.id]?.state === "purify").sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  const when = (p: Payment) => (afterTheLlc(p.date, formedOn) ? "After the LLC, paid personally" : "Before the LLC");
  const lines = [["Date", "Paid to", "Amount (USD)", "What for", "When", "Note", "Cash App note", "Cash App type", "Cash App transaction ID"].join(",")];
  for (const p of mine) {
    const m = marks[p.id];
    lines.push([p.date, p.to, (p.cents / 100).toFixed(2), m?.what ?? "", when(p), m?.note ?? "", p.note, p.type, p.id].map((v) => cell(String(v))).join(","));
  }
  const total = (label: string, list: readonly Payment[]) =>
    [label, "", (list.reduce((n, p) => n + p.cents, 0) / 100).toFixed(2), "", "", "", "", "", ""].map((v) => cell(v)).join(",");
  const after = mine.filter((p) => afterTheLlc(p.date, formedOn));
  if (after.length) {
    lines.push(total("Total before the LLC", mine.filter((p) => !afterTheLlc(p.date, formedOn))));
    lines.push(total("Total after the LLC, paid personally", after));
  }
  lines.push(total("Total", mine));
  return `${lines.join("\r\n")}\r\n`;
}
