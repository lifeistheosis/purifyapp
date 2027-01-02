import { postalAddress } from "./identity";
import { esc, footLink, identity, pen, TABLE } from "./kit";
import { KIT_DARK, OWNER_DARK as D, SANS } from "./theme";

/**
 * The pieces of Ven's own emails, on the one design (his note N53, 2026-12-31: "revamped owner email designs and content
 * context"; the design, docs/plans/update-notes/system/system.md, his Yes of 2027-01-01): what the app's pages are made
 * of, drawn for a mail app. A heading and one quiet line; groups of rows, each row a name, a line under it and what it
 * comes to; the sign of the page of his panel where a thing is done; one full button. His brief (lib/admin/briefEmail.ts),
 * a goal he reached (goalHit.ts), a new message (lib/support/ticketEmails.ts) and a store that asks to open
 * (lib/shop/sellerEmails.ts) are made of these. The readers' letters stay on kit.ts.
 *
 * The measures are the app's (app/pieces.css): letters 28, 22, 17, 15 and 13, at 400 or 600; corners of 22 on a group,
 * 14 on a button, 10 on a picture; 17 at a row's sides, 13 between its parts, 52 high at the least; a hairline that
 * begins where the next row's words begin. Colors by their roles alone (lib/email/theme.ts, OWNER_DARK).
 *
 * HOW A MAIL APP DRAWS IT (caniemail.com, read 2027-01-02). No flex, grid, script or SVG: Gmail draws none of them. A
 * row that leads somewhere is one link that holds only words and pictures, so all of it answers a finger. On a computer
 * the parts stand in two stacks, by widths that are counted (`calc`) and no media query: where a mail app does not count
 * them, the second stack stands under the first, as on a phone. A picture that does not arrive leaves the words whole.
 */

// ── Words ───────────────────────────────────────────────────────────────

const FONT = `font-family:${SANS};`;
const words = (size: number, line: number, color: string, weight: 400 | 600 = 400) => `${FONT}font-size:${size}px;line-height:${line}px;font-weight:${weight};color:${color};`;
const NAME = words(17, 22, D.ink);
const UNDER = words(15, 20, D.quiet);
/** Room between two things. A box of its own, since Outlook gives a `div` no padding. */
const room = (h: number) => `<div style="height:${h}px;line-height:${h}px;font-size:0">&nbsp;</div>`;

// ── Pictures ────────────────────────────────────────────────────────────

/**
 * The signs a row can wear (public/email/row-*.png): the panel's own for each of its pages (components/admin/nav-icons.tsx),
 * and the app's for a prayer and a chapter. Made by docs/brand/kit/email/owner-art.mjs.
 */
export type Sign = "drop" | "eikon-box" | "calendar" | "orders" | "messages" | "email" | "patch-notes" | "community" | "content" | "shop" | "health" | "onboarding" | "subscriptions" | "prayer" | "saint" | "book";

export type OwnAssets = { cross: string; sign: (name: Sign | "chevron") => string };

/** Where the pictures live: the website, as every letter's do. */
export const ownAssets = (site: string): OwnAssets => ({
  cross: `${site}/email/cross.png`,
  sign: (name) => `${site}/email/row-${name}.png`,
});

const signImg = (a: OwnAssets, name: Sign | "chevron", size: number) =>
  `<img src="${esc(a.sign(name))}" width="${size}" height="${size}" alt="" style="display:inline-block;vertical-align:middle;width:${size}px;height:${size}px;border:0;outline:none">`;

// ── Rows ────────────────────────────────────────────────────────────────

const SIDE = 17;
const GAP = 13;
const SIGN = 22;
const PICTURE = 44;
const CHEVRON = 16;

/** A row: its markup, where its words begin (the hairline over it begins there), and about how tall it is. */
export type Row = { html: string; start: number; tall: number };

/** A long line keeps its last word, where that is short, beside the word before: it never stands alone on a line of its own. */
const said = (text: string) => esc(text.length > 24 ? text.replace(/ (\S{1,9})$/, "\u00a0$1") : text);

/** About how many lines a text takes in a phone's column, to weigh two stacks against each other. */
const lines = (text: string | undefined, size: number, width: number) => (text ? Math.ceil((text.length * size * 0.5) / width) : 0);

/** A row that leads somewhere: its sign, its name, a quiet line, a chevron. The whole row is the link. */
export function door(a: OwnAssets, r: { sign?: Sign; name: string; line?: string; href: string }): Row {
  const lead = r.sign ? signImg(a, r.sign, SIGN) : "";
  const taken = (r.sign ? SIGN : 0) + CHEVRON;
  const start = r.sign ? SIDE + SIGN + GAP : SIDE;
  // 84 in a hundred stands in where widths are not counted: on the narrowest phone the three still share one line.
  const middle =
    `<span style="display:inline-block;vertical-align:middle;box-sizing:border-box;width:84%;width:calc(100% - ${taken}px);padding:0 ${GAP}px 0 ${r.sign ? GAP : 0}px;${NAME}">${said(r.name)}` +
    (r.line ? `<!--[if mso]><br><![endif]--><span style="display:block;padding:1px 0 0;${UNDER}">${said(r.line)}</span>` : "") +
    `</span>`;
  const html = `<a href="${esc(r.href)}" style="display:block;padding:${r.line ? 11 : 15}px ${SIDE}px;text-decoration:none;font-size:0;line-height:0;color:${D.ink}">${lead}${middle}${signImg(a, "chevron", CHEVRON)}</a>`;
  const width = 324 - taken - GAP * 2;
  return { html, start, tall: Math.max(52, 22 + lines(r.name, 17, width) * 22 + lines(r.line, 15, width) * 20) };
}

export type Lead = { sign: Sign } | { picture: string } | null;

/**
 * A row that says what something comes to: a name, a quiet line, the value at its end. `big` is a figure he looks for,
 * `ink` an amount among others; the rest are quiet, in the smaller letters a quiet line has, so that a long name beside
 * one still fits the narrowest phone. A saint's picture shows its upper part, where the face is, and is
 * never pressed out of its shape; a sign stands in the middle of a box as large, so the names of a list keep one edge.
 */
export function fact(a: OwnAssets, r: { lead?: Lead; name: string; line?: string; value: string; big?: boolean; ink?: boolean }): Row {
  const lead = r.lead
    ? "picture" in r.lead
      ? `<div style="width:${PICTURE}px;height:${PICTURE}px;overflow:hidden;border-radius:10px;font-size:0;line-height:0"><img src="${esc(r.lead.picture)}" width="${PICTURE}" alt="" style="display:block;width:${PICTURE}px;height:auto;border:0;outline:none"></div>`
      : `<div style="width:${PICTURE}px;height:${PICTURE}px;line-height:${PICTURE}px;text-align:center;font-size:0">${signImg(a, r.lead.sign, 24)}</div>`
    : "";
  const up = r.lead ? (r.line ? 11 : 10) : r.line ? 11 : r.big ? 13 : 15;
  const value = r.big ? words(22, 26, D.ink, 600) : r.ink ? words(17, 22, D.ink) : words(15, 22, D.quiet);
  const width = 324 - (lead ? PICTURE + GAP : 0) - GAP - r.value.length * (r.big ? 12 : 8);
  const rows = lines(r.name, 17, width) + lines(r.line, 15, width);
  // Beside more than three lines the value stands with the first of them.
  const stand = rows > 3 ? "top" : "middle";
  const html =
    `<table ${TABLE} width="100%"><tr>` +
    (lead ? `<td width="${PICTURE}" valign="middle" style="width:${PICTURE}px;padding:10px 0 10px ${SIDE}px;font-size:0;line-height:0">${lead}</td>` : "") +
    `<td width="100%" valign="middle" style="padding:${up}px 0 ${up}px ${lead ? GAP : SIDE}px;${NAME}">${said(r.name)}${r.line ? `<div style="padding:1px 0 0;${UNDER}">${said(r.line)}</div>` : ""}</td>` +
    `<td align="right" valign="${stand}" style="padding:${up}px ${SIDE}px ${up}px ${GAP}px;white-space:nowrap;text-align:right;${value}">${esc(r.value)}</td>` +
    `</tr></table>`;
  return { html, start: lead ? SIDE + PICTURE + GAP : SIDE, tall: Math.max(lead ? 64 : 52, 22 + lines(r.name, 17, width) * 22 + lines(r.line, 15, width) * 20) };
}

/** A thing with more than a line to say, and something to press under its words: an email that goes out today. */
export function notice(a: OwnAssets, r: { sign: Sign; name: string; lines: readonly string[]; quote?: string | null; action?: { text: string; href: string } | null }): Row {
  const quote = r.quote ? `<div style="height:${GAP}px;line-height:${GAP}px;font-size:0">&nbsp;</div><table ${TABLE} width="100%" bgcolor="${D.fill}" style="border-collapse:separate;border-radius:14px;background-color:${D.fill}"><tr><td style="padding:13px ${SIDE}px;${words(15, 22, D.ink)}">${esc(r.quote)}</td></tr></table>` : "";
  const html =
    `<table ${TABLE} width="100%"><tr>` +
    `<td width="${SIGN}" valign="top" style="width:${SIGN}px;padding:13px 0 0 ${SIDE}px;font-size:0;line-height:0">${signImg(a, r.sign, SIGN)}</td>` +
    `<td width="100%" valign="top" style="padding:13px ${SIDE}px ${r.action || r.quote ? SIDE : 13}px ${GAP}px;${NAME}">${said(r.name)}` +
    r.lines.map((l, i) => `<div style="padding:${i === 0 ? 1 : 3}px 0 0;${UNDER}">${said(l)}</div>`).join("") +
    quote +
    (r.action ? `<div style="padding:${GAP}px 0 0">${quietButton(r.action)}</div>` : "") +
    `</td></tr></table>`;
  const width = 324 - SIGN - GAP;
  const under = r.lines.reduce((t, l) => t + lines(l, 15, width) * 20, 0);
  return { html, start: SIDE + SIGN + GAP, tall: 48 + under + (r.quote ? 39 + lines(r.quote, 15, width - 34) * 22 : 0) + (r.action ? 57 : 0) };
}

// ── Money and a week's days ─────────────────────────────────────────────

export type Money = {
  /** What came in, and what it did beside the days before. Null where the letter has said it already: the weekly brief, whose first groups hold it. */
  total: { amount: string; line?: string } | null;
  parts: readonly { slot: "shop" | "plus" | "box" | "ink"; name: string; amount: string; cents: number }[];
  /** What was given back, and what was kept after it. */
  back: string | null;
  kept: { amount: string; line: string };
};

/**
 * Money in by where it came from: what it came to, one bar in the money chart's own colors, and every part of it in
 * words beside its color; then what was given back, in red, and what was kept.
 */
export function moneyRow(a: OwnAssets, m: Money): Row {
  const shown = m.parts.filter((x) => x.cents > 0);
  const all = shown.reduce((s, x) => s + x.cents, 0);
  const why = (slot: string) => (slot === "plus" || slot === "box" ? ` data-mock-allow="palette" data-mock-why="the money chart's own color for ${slot === "plus" ? "Purify Plus" : "the EIKON Box"}, one on both of the panel's themes (app/admin/admin-theme.css)"` : "");
  const fill = (slot: Money["parts"][number]["slot"]) => (slot === "ink" ? D.ink : KIT_DARK[slot]);
  const piece = (x: (typeof shown)[number], i: number) => {
    const w = Math.round((x.cents / all) * 1000) / 10;
    const ends = shown.length === 1 ? "5px" : i === 0 ? "5px 0 0 5px" : i === shown.length - 1 ? "0 5px 5px 0" : "0";
    return `<td width="${w}%" height="10" bgcolor="${fill(x.slot)}"${why(x.slot)} style="width:${w}%;height:10px;font-size:0;line-height:0;border-radius:${ends};background-color:${fill(x.slot)}">&nbsp;</td>`;
  };
  const split = `<td width="2" style="width:2px;min-width:2px;font-size:0;line-height:0">&nbsp;</td>`;
  const bar = all
    ? `<table ${TABLE} width="100%" role="img" aria-label="Money in by source: ${esc(m.parts.map((x) => `${x.name} ${x.amount}`).join(", "))}" style="border-collapse:separate"><tr>${shown.map(piece).join(split)}</tr></table>${room(9)}`
    : "";
  const line = (chip: string, name: string, amount: string, color: string) =>
    `<tr><td width="10" valign="middle" style="width:10px;min-width:10px">${chip}</td>` +
    `<td width="100%" valign="middle" style="padding:6px 0 6px ${GAP}px;${NAME}">${esc(name)}</td>` +
    `<td align="right" valign="middle" style="padding:6px 0 6px ${GAP}px;white-space:nowrap;text-align:right;${words(17, 22, color)}">${esc(amount)}</td></tr>`;
  const chip = (color: string, note: string) =>
    `<table ${TABLE} width="10" style="border-collapse:separate;width:10px"><tr><td width="10" height="10" bgcolor="${color}"${note} style="width:10px;min-width:10px;height:10px;font-size:0;line-height:0;border-radius:3px;background-color:${color}">&nbsp;</td></tr></table>`;
  const head = m.total
    ? `<div style="${words(28, 34, D.ink, 600)}letter-spacing:-0.012em">${esc(m.total.amount)}</div>${m.total.line ? `<div style="${UNDER}">${esc(m.total.line)}</div>` : ""}${room(GAP)}`
    : "";
  const key =
    m.parts.map((x) => line(chip(fill(x.slot), why(x.slot)), x.name, x.amount, D.ink)).join("") + (m.back ? line(chip(D.red, ""), "Given back", m.back, D.red) : "");
  const html =
    `<table ${TABLE} width="100%"><tr><td style="padding:${SIDE}px ${SIDE}px 10px;${FONT}">${head}${bar}<table ${TABLE} width="100%">${key}</table></td></tr></table>` +
    hairline(SIDE) +
    fact(a, { name: "Kept", line: m.kept.line, value: m.kept.amount, ink: true }).html;
  return { html, start: SIDE, tall: (head ? 47 : 0) + (m.total?.line ? 20 : 0) + 46 + (m.parts.length + (m.back ? 1 : 0)) * 34 + 64 };
}

/** Seven days as seven columns, each with its own number over it; the best day is the page's ink, the rest quiet. */
export function daysRow(ch: { title: string; days: readonly string[]; values: readonly number[]; say?: (v: number) => string }): Row {
  const say = ch.say ?? ((v: number) => v.toLocaleString("en-US"));
  const TALL = 64;
  const top = Math.max(1, ...ch.values);
  const best = ch.values.indexOf(Math.max(...ch.values));
  const on = (i: number) => ch.values[i] > 0 && i === best;
  const col = (v: number, i: number) => {
    const h = Math.max(2, Math.round((v / top) * TALL));
    const color = on(i) ? D.ink : D.quiet;
    return (
      `<td width="11%" align="center" valign="bottom" style="width:11%;text-align:center">` +
      `<div style="padding:0 0 5px;white-space:nowrap;${words(13, 16, color, on(i) ? 600 : 400)}">${esc(say(v))}</div>` +
      `<table ${TABLE} width="100%" style="border-collapse:separate"><tr><td height="${h}" bgcolor="${color}" style="height:${h}px;font-size:0;line-height:0;border-radius:4px 4px 0 0;background-color:${color}">&nbsp;</td></tr></table></td>`
    );
  };
  const between = `<td width="3.8%" style="width:3.8%;font-size:0;line-height:0">&nbsp;</td>`;
  const day = (d: string, i: number) => `<td width="11%" align="center" style="width:11%;padding:6px 0 0;text-align:center;${words(13, 16, on(i) ? D.ink : D.quiet, on(i) ? 600 : 400)}">${esc(d)}</td>`;
  const html =
    `<table ${TABLE} width="100%"><tr><td style="padding:13px ${SIDE}px 15px;${NAME}">${esc(ch.title)}${room(13)}` +
    `<table ${TABLE} width="100%" role="img" aria-label="${esc(`${ch.title}: ${ch.values.map((v, i) => `${ch.days[i]} ${say(v)}`).join(", ")}`)}">` +
    `<tr>${ch.values.map(col).join(between)}</tr><tr>${ch.days.map(day).join(between)}</tr></table></td></tr></table>`;
  return { html, start: SIDE, tall: 170 };
}

// ── Groups, parts and the two stacks ────────────────────────────────────

/** The line between two rows. */
const hairline = (start: number) => `<div style="height:1px;line-height:1px;font-size:0;margin:0 0 0 ${start}px;background-color:${D.line}">&nbsp;</div>`;

/** Rows together on one card. */
export function group(rows: readonly Row[]): { html: string; tall: number } {
  const html =
    `<table ${TABLE} width="100%" bgcolor="${D.card}" style="border-collapse:separate;border-radius:22px;background-color:${D.card}"><tr><td style="${FONT}">` +
    rows.map((r, i) => (i ? hairline(r.start) : "") + r.html).join("\n") +
    `</td></tr></table>`;
  return { html, tall: rows.reduce((t, r) => t + r.tall, 0) };
}

/** Words on a card: what a reader wrote, a seller's note. A line he left empty stays empty. */
export function wordsCard(text: string): { html: string; tall: number } {
  const html = `<table ${TABLE} width="100%" bgcolor="${D.card}" style="border-collapse:separate;border-radius:22px;background-color:${D.card}"><tr><td style="padding:${SIDE}px 21px;${words(17, 25, D.ink)}">${esc(text.trim()).replace(/\r?\n/g, "<br>")}</td></tr></table>`;
  return { html, tall: 34 + lines(text, 17, 316) * 25 };
}

/** One part of a letter: a heading, at most one quiet line, and its cards. */
export type Part = { html: string; tall: number };
export function part(o: { heading?: string; line?: string; cards: readonly { html: string; tall: number }[]; after?: string }): Part {
  const html =
    room(34) +
    (o.heading ? `<h2 style="margin:0;letter-spacing:-0.012em;${words(22, 27, D.ink, 600)}">${esc(o.heading)}</h2>` : "") +
    (o.line ? `<p style="margin:4px 0 0;${words(15, 21, D.quiet)}">${esc(o.line)}</p>` : "") +
    o.cards.map((c, i) => ((i || o.heading || o.line) ? room(13) : "") + c.html).join("\n") +
    (o.after ? `${room(13)}<p style="margin:0;${words(15, 21, D.quiet)}">${esc(o.after)}</p>` : "");
  const tall = 34 + (o.heading ? 27 : 0) + (o.line ? 4 + lines(o.line, 15, 358) * 21 : 0) + o.cards.reduce((t, c) => t + 13 + c.tall, 0) + (o.after ? 13 + lines(o.after, 15, 358) * 21 : 0);
  return { html, tall };
}

/** Where to part a list in two so that the stacks stand nearest to one height. The order stays: a phone reads it down. */
export function halves(list: readonly Part[]): [Part[], Part[]] {
  const sum = (l: readonly Part[]) => l.reduce((t, x) => t + x.tall, 0);
  let cut = 1;
  for (let i = 1; i < list.length; i++) if (Math.abs(sum(list.slice(0, i)) - sum(list.slice(i))) < Math.abs(sum(list.slice(0, cut)) - sum(list.slice(cut)))) cut = i;
  return [list.slice(0, cut), list.slice(cut)];
}

/** From this width on, two stacks. */
const WIDE = 720;
const BETWEEN = 24;

/**
 * The parts, one under the other on a phone and in two stacks side by side on a computer. Each band is parted by itself,
 * so what belongs together stands on one height: today beside yesterday.
 *
 * `calc(720000px - 100000%)` is (720px - 100%) a thousand times: far below nothing in a wide column, where the least
 * width then holds (half of it), and far above it in a narrow one, where the most width does (all of it).
 */
export function stacks(bands: readonly (readonly Part[])[]): string {
  const stack = (list: readonly Part[]) =>
    `<div style="display:inline-block;vertical-align:top;width:100%;width:calc(${WIDE}000px - 100000%);min-width:calc(50% - ${BETWEEN / 2}px);max-width:100%">${list.map((x) => x.html).join("\n")}</div>`;
  const between = `<div style="display:inline-block;width:0;width:calc(100000% - ${WIDE}000px);max-width:${BETWEEN - 1}px;height:1px;overflow:hidden;font-size:0;line-height:0">&nbsp;</div>`;
  return bands
    .filter((b) => b.length > 0)
    .map((b) => {
      const [left, right] = halves(b);
      return right.length ? `<div style="font-size:0;line-height:0">${stack(left)}${between}${stack(right)}</div>` : left.map((x) => x.html).join("\n");
    })
    .join("\n");
}

// ── Buttons ─────────────────────────────────────────────────────────────

/** The one full button of a letter, 52 high, and a closing line over it where the letter has one. A table, since Outlook gives a link no padding. */
export const fullButton = (b: { text: string; href: string; over?: string | null }) =>
  `${room(34)}${b.over ? `<p style="margin:0;text-align:center;${words(15, 21, D.quiet)}">${said(b.over)}</p>${room(21)}` : ""}<table ${TABLE} width="100%" align="center" style="max-width:444px;margin:0 auto;border-collapse:separate"><tr><td align="center" bgcolor="${D.accent}" style="border-radius:14px;background-color:${D.accent};text-align:center">` +
  `<a href="${esc(b.href)}" style="display:block;padding:15px 28px;border-radius:14px;text-decoration:none;${words(17, 22, D.on, 600)}">${esc(b.text)}</a></td></tr></table>`;

/** A quiet button, on a step of ground, 44 high. */
export const quietButton = (b: { text: string; href: string }) =>
  `<a href="${esc(b.href)}" style="display:inline-block;padding:11px 20px;border-radius:14px;background-color:${D.fill};text-decoration:none;${words(15, 22, D.ink, 600)}">${esc(b.text)}</a>`;

// ── The letter ──────────────────────────────────────────────────────────

/** His pen for the foot's own pieces, which every letter of Purify's shares (kit.ts, identity). */
const FOOT = pen({ ...KIT_DARK, ground: D.page, raised: D.card, ink: D.ink, body: D.ink, quiet: D.quiet, line: D.line, rule: D.line, button: D.accent, onButton: D.on, back: D.red });

/**
 * A letter to him: the cross and the name, one heading, one quiet line, what it holds, and the foot every email of
 * Purify's ends on (who sent it, the company's address, the site), with the way to turn it off or change it. A word as
 * long as a link breaks where its line ends: what a reader searched for or wrote never makes the letter wider than the
 * phone.
 */
export function ownLetter(o: {
  title: string;
  preheader: string;
  /** What kind of letter it is, at the masthead's end: "Morning brief". */
  kind: string;
  /** A picture over the heading, centered with it: a goal's mark. */
  mark?: { src: string; over: string };
  heading: string;
  line?: string;
  /** Who wrote it, at the line's end: a link of our own, or a mail app makes one in its own blue. */
  address?: string;
  body: string;
  /** Two stacks on a computer; otherwise one column, as where a mail app counts no widths. */
  wide?: boolean;
  foot: { line?: string; change: { text: string; href: string } | null };
  site: string;
  assets: OwnAssets;
}): string {
  const center = o.mark ? "text-align:center;" : "";
  const line = [o.line ? said(o.line) : "", o.address ? `<a href="mailto:${esc(o.address)}" style="color:${D.quiet};text-decoration:none">${esc(o.address)}</a>` : ""].filter(Boolean).join(" · ");
  const mark = o.mark
    ? `${room(28)}<img src="${esc(o.mark.src)}" width="96" height="96" alt="" style="display:block;margin:0 auto;border:0;outline:none">${room(21)}<p style="margin:0;text-align:center;${words(15, 21, D.quiet, 600)}">${esc(o.mark.over)}</p>${room(4)}`
    : room(28);
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="x-apple-disable-message-reformatting">
<meta name="format-detection" content="telephone=no,date=no,address=no,email=no">
<meta name="color-scheme" content="dark">
<meta name="supported-color-schemes" content="dark">
<title>${esc(o.title)}</title>
<style>
@media (min-width:752px){.o-head{font-size:34px !important;line-height:41px !important}}
</style>
<!--[if mso]><style>td,p,a,span,div,h1,h2{font-family:'Segoe UI',sans-serif !important}</style><![endif]-->
</head>
<body style="margin:0;padding:0;background-color:${D.page}">
<div style="display:none;max-height:0;overflow:hidden;mso-hide:all">${esc(o.preheader)}</div>
<table ${TABLE} width="100%" bgcolor="${D.page}" style="background-color:${D.page}"><tr><td style="padding:22px 16px 44px;word-break:break-word">
<!--[if mso]><table ${TABLE} width="600" align="center"><tr><td><![endif]-->
<div style="max-width:560px;${o.wide ? "max-width:calc(912px + 0px);" : ""}margin:0 auto">
<table ${TABLE} width="100%"><tr>
<td width="15" valign="middle" style="width:15px;font-size:0;line-height:0"><img src="${esc(o.assets.cross)}" width="15" height="26" alt="" style="display:block;border:0;outline:none"></td>
<td width="100%" valign="middle" style="padding:0 0 0 10px;${words(17, 26, D.ink, 600)}">Purify</td>
<td align="right" valign="middle" style="white-space:nowrap;text-align:right;${words(15, 26, D.quiet)}">${esc(o.kind)}</td>
</tr></table>
${mark}<h1 class="o-head" style="margin:0;${center}letter-spacing:-0.012em;${words(28, 34, D.ink, 600)}">${esc(o.heading)}</h1>
${line ? `<p style="margin:4px 0 0;${center}${words(17, 24, D.quiet)}">${line}</p>` : ""}
${o.body}
${room(44)}<div style="height:1px;line-height:1px;font-size:0;background-color:${D.line}">&nbsp;</div>
<div style="padding:${o.foot.line || o.foot.change ? 21 : 0}px 0 0;text-align:center;${words(13, 20, D.quiet)}">
${o.foot.line ? `<p style="margin:0">${esc(o.foot.line)}</p>` : ""}
${o.foot.change ? `<p style="margin:0">${footLink(FOOT, o.foot.change.href, o.foot.change.text)}</p>` : ""}
${identity(FOOT, { kind: "internal", address: postalAddress(), site: o.site })}
</div>
</div>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr></table>
</body>
</html>
`;
}
