import { SITE_URL } from "@/lib/site";

import { button, esc, footEnd, gap, hero, identity, opening, para, pen, shell as kitShell, signOff, TABLE, type Pen } from "../kit";
import type { EmailContent } from "../templates/build";
import { SIGN_OFF } from "../templates/build";
import { KIT_DARK, SANS, type KitSlot } from "../theme";

import { firstWeekLetter, type LetterDay, type RetentionLetter } from "./letters";
import { FIRST_WEEK, type FirstWeekStep } from "./plan";
import type { Frame } from "./render";

/**
 * The look of the three retention emails, his yes (2026-11-13 about 20:47
 * UTC, "yes to all": the emails' round 3 as drawn, every email Dark). Ported
 * from the kit's own builder (docs/brand/kit/email/build.mjs `retentionLook`,
 * the Fable designer's), piece for piece and mark for mark, as lib/email/kit.ts
 * ported the reader email: lib/email/retention/__tests__/look.test.ts draws
 * the kit's six sample letters with this file and holds each, byte for byte,
 * to what the builder draws, the only difference allowed being where the
 * pictures live (the main web's /email/, here; `img/` beside the kit's files).
 *
 * It draws a letter and its frame exactly as lib/email/retention/ makes them
 * and adds no sentence of its own (the arbiter's word, 2026-11-13). Which
 * picture a letter opens on is chosen here, by `letter.about`, and four calls
 * of the arbiter's brief of 2026-11-13 hold it to what the main web can carry:
 *
 *   - A Bible place or a work shows its heading and its deck only: no picture
 *     (the kit's cover is Romans' alone, and a cover drawn for each book and
 *     work is not made) and no sentence (the kit draws one only for a patron).
 *     A patron saint shows its sentence too, and no picture either.
 *   - Day 7, the verse, sets no verse: no letter quotes Scripture today.
 *   - The fast's one button is the letter's own action, its reading plan.
 *   - A plain fast day and a fast-free day have no mark picture yet: their
 *     name and rule are said in words, as a day with no fast has no mark.
 *
 * THE CLEAN LETTER (look 4; his word, 2026-12-08: "we will be revamping
 * every email design to make it minimal and clean and optimized also not just
 * the 2.0 drop email"). The three emails are drawn as every letter is (lib/
 * email/kit.ts): the page is the letter, one heading and at most one quiet
 * line under it, the step's picture under the heading, the one button after
 * the words, every word in the app's sans. Until look 4 each opened on a night
 * card that held the picture, the title in Georgia, an italic line and the
 * button (round 2), a dark box holding several things (his word, 2026-11-22:
 * "I don't like the black box square design"); the fast's letter opened on
 * the night sky (his word, 2026-11-30: "I don't like the galaxy thing").
 */

/** Where the pictures live: the main web's public/email/, which the merge serves. The test passes the kit's own `img/`. */
export type LookPictures = { base: string; site: string };
const ON_THE_WEB: LookPictures = { base: `${SITE_URL.replace(/\/$/, "")}/email/`, site: SITE_URL.replace(/\/$/, "") };

// ── The pieces ──────────────────────────────────────────────────────────

/** A quiet closing line: the calendar's own word on its fasting rules. */
const quietPara = (p: Pen, text: string, top = 14) =>
  `<tr><td${p.c({ fg: "quiet" }, `padding:${top}px 0 0;font-family:${SANS};font-size:14px;line-height:21px;`)}>${esc(text)}</td></tr>`;

/** The one button, across the column, after the words it leads on from. */
const buttonRow = (p: Pen, b: { href: string; text: string }, top = 28) => `<tr><td style="padding:${top}px 0 0">${button(p, b)}</td></tr>`;

/** The letter's picture: a first-week step's own, the column's width, in a fine edge. */
export type LookPicture = { src: string; alt: string };

/** The first week's three steps, as one strip: each by its letter's own heading, this email's under a heavier rule. It names no day. */
function steps(p: Pen, now: FirstWeekStep, names: Record<FirstWeekStep, string>): string {
  const { c } = p;
  const cell = (step: FirstWeekStep) => {
    const on = step === now;
    return `<td width="30%" valign="top"${c({ bd: on ? "ink" : "line" }, "width:30%;padding:12px 0 0;border-top-width:2px;border-top-style:solid;")}>
      <p${c({ fg: on ? "ink" : "body" }, `margin:0;font-family:${SANS};font-size:15px;line-height:21px;${on ? "font-weight:700;" : ""}`)}>${esc(names[step])}</p>
    </td>`;
  };
  return `<tr><td style="padding:28px 0 0"><table ${TABLE} width="100%"><tr>${FIRST_WEEK.map((s) => cell(s.step)).join(gap(12))}</tr></table></td></tr>`;
}

type Register = "fish" | "strict" | "wineOil" | "fast" | "free" | "normal";
type Mark = { slot: KitSlot; tint: KitSlot; words: string; file?: string; short?: string };

/**
 * The calendar's registers, in its own words (calendar.fastShort.*), with the
 * mark each has as a picture. A plain fast and a fast-free day have none yet
 * (the arbiter's call, 2026-11-13): the kit draws them, and they go on when
 * their pictures do. A day with no fast has no mark, as in the app.
 */
const FAST: Record<Exclude<Register, "normal">, Mark> & { normal: { words: string } } = {
  fish: { slot: "fastFish", tint: "fastFishTint", words: "Fish allowed", file: "fast-fish", short: "Fish" },
  strict: { slot: "fastStrict", tint: "fastStrictTint", words: "Strict fast", file: "fast-strict", short: "Strict" },
  wineOil: { slot: "fastWineOil", tint: "fastWineOilTint", words: "Wine and oil", file: "fast-wine-oil", short: "Wine" },
  fast: { slot: "fastFast", tint: "fastFastTint", words: "Fast" },
  free: { slot: "fastFree", tint: "fastFreeTint", words: "Fast-free" },
  normal: { words: "No fast" },
};

/** The calendar's register for a day's fast, by its own kind (lib/calendar/orthodox.ts FastKind). */
const REGISTER: Record<string, Register> = { fish: "fish", strict: "strict", fast: "fast", "wine-oil": "wineOil", "fast-free": "free", "meat-free": "normal", normal: "normal" };

const markOf = (kind: Register): Mark | null => (kind === "normal" ? null : FAST[kind]);

/** A fast's mark as a picture in its register's own colour; its short word stands in where pictures are blocked. */
function fastMark(p: Pen, at: LookPictures, kind: Register, px = 18): string {
  const f = markOf(kind);
  if (!f?.file) return `<table ${TABLE}><tr><td width="${px}" height="${px}" style="width:${px}px;height:${px}px;font-size:0;line-height:0">&nbsp;</td></tr></table>`;
  const style = `border:0;outline:none;font-family:${SANS};font-size:11px;line-height:${px}px;`;
  return `<img src="${esc(`${at.base}${f.file}.png`)}" width="${px}" height="${px}" alt="${esc(f.short ?? "")}"${p.c({ fg: f.slot, cls: "only-dark" }, `display:block;${style}`)}>`;
}

/** The cross the calendar sets by a feast. Beside words it is an ornament; alone it says "Feast". */
const feastCross = (p: Pen, at: LookPictures, px: number, alone = false) =>
  `<img src="${esc(`${at.base}feast-cross.png`)}" width="${px}" height="${px}" alt="${alone ? "Feast" : ""}"${p.c({ fg: "festal", cls: "only-dark" }, `display:block;border:0;outline:none;font-family:${SANS};font-size:11px;line-height:${px}px;`)}>`;

/**
 * The week of a fast, as the app's own calendar stands on a phone
 * (components/calendar/PhoneCalendar.tsx): the week as one row of the month,
 * what each fast allows (the calendar's FastFact), and the feasts on the
 * calendar's own card. Nothing is told by a colour or a picture alone.
 */
function weekStrip(p: Pen, at: LookPictures, list: readonly LetterDay[]): string {
  const { c, bgcolor } = p;
  const reg = (l: LetterDay): Register => REGISTER[l.fast?.kind] ?? "normal";
  const feastOn = (l: LetterDay) => l.feasts?.length > 0;
  const wide = Math.floor(10000 / list.length) / 100;
  const hairline = `<table ${TABLE} width="100%"><tr><td${c({ bd: "line" }, "border-top-width:1px;border-top-style:solid;font-size:0;line-height:0;height:0;")}>&nbsp;</td></tr></table>`;

  const day = (l: LetterDay) => `<td width="${Math.floor(wide)}%" align="center" valign="top" style="width:${wide}%;text-align:center">
      <p${c({ fg: "quiet" }, `margin:0;font-family:${SANS};font-size:12px;line-height:16px;`)}>${esc(l.weekday)}</p>
      <p${c({ fg: "ink" }, `margin:6px 0 0;font-family:${SANS};font-size:18px;line-height:24px;${feastOn(l) ? "font-weight:700;" : ""}`)}>${esc(l.date)}</p>
      <table ${TABLE} align="center" style="margin:6px auto 0"><tr><td>${fastMark(p, at, reg(l), 20)}</td>${feastOn(l) ? `${gap(3)}<td>${feastCross(p, at, 14, true)}</td>` : ""}</tr></table>
    </td>`;
  const label = list.map((l) => `${l.day ?? `${l.weekday} ${l.date}`}: ${[...(l.feasts ?? []), l.fast?.label].filter(Boolean).join(". ")}`).join("; ");
  const week = `<table ${TABLE} width="100%" role="img" aria-label="${esc(label)}"><tr>${list.map(day).join("")}</tr></table>`;

  // Each register the week holds, once, in the order the week meets it; under it each of its rules with the days that keep it.
  const fasts: { kind: Register; rules: { text: string; days: string[] }[] }[] = [];
  for (const l of list) {
    if (!l.fast) continue;
    let f = fasts.find((x) => x.kind === reg(l));
    if (!f) fasts.push((f = { kind: reg(l), rules: [] }));
    const text = l.fastRule || l.fast.label;
    const r = f.rules.find((x) => x.text === text);
    if (r) r.days.push(l.weekday);
    else f.rules.push({ text, days: [l.weekday] });
  }
  const disc = (kind: Register) => {
    const f = markOf(kind);
    if (!f?.file) return `<table ${TABLE} width="40" style="width:40px"><tr><td width="40" height="40" style="width:40px;height:40px;font-size:0;line-height:0">&nbsp;</td></tr></table>`;
    return `<table ${TABLE} width="40" style="border-collapse:separate;width:40px"><tr><td width="40" height="40" align="center" valign="middle"${bgcolor(f.tint)}${c({ bg: f.tint }, "width:40px;height:40px;border-radius:999px;text-align:center;font-size:0;line-height:0;")}><table ${TABLE} align="center" style="margin:0 auto"><tr><td>${fastMark(p, at, kind, 20)}</td></tr></table></td></tr></table>`;
  };
  const fast = (f: (typeof fasts)[number], i: number) => `${i === 0 ? "" : `<table ${TABLE} width="100%"><tr><td height="18" style="height:18px;font-size:0;line-height:0">&nbsp;</td></tr></table>${hairline}<table ${TABLE} width="100%"><tr><td height="18" style="height:18px;font-size:0;line-height:0">&nbsp;</td></tr></table>`}
    <table ${TABLE} width="100%"><tr>
      <td width="40" valign="top" style="width:40px">${disc(f.kind)}</td>
      ${gap(14)}
      <td width="100%" valign="top">
        <p${c({ fg: "ink" }, `margin:0;padding:1px 0 0;font-family:${SANS};font-size:16px;line-height:22px;font-weight:600;`)}>${esc(FAST[f.kind].words)}</p>
        ${f.rules
          .map(
            (r, n) => `<p${c({ fg: "quiet" }, `margin:${n === 0 ? 2 : 12}px 0 0;font-family:${SANS};font-size:13px;line-height:19px;font-weight:600;`)}>${esc(r.days.join(", "))}</p>
        <p${c({ fg: "body" }, `margin:1px 0 0;font-family:${SANS};font-size:15px;line-height:22px;`)}>${esc(r.text)}</p>`,
          )
          .join("\n        ")}
      </td>
    </tr></table>`;

  const feasts = list.filter(feastOn);
  const feast = (l: LetterDay, i: number) => {
    const edge = i === feasts.length - 1 ? "" : "border-bottom-width:1px;border-bottom-style:solid;";
    return `<tr>
      <td width="40" valign="top"${c({ bd: "line" }, `width:40px;padding:14px 0;${edge}`)}>
        <p${c({ fg: "quiet" }, `margin:0;font-family:${SANS};font-size:12px;line-height:16px;`)}>${esc(l.weekday)}</p>
        <p${c({ fg: "ink" }, `margin:0;font-family:${SANS};font-size:20px;line-height:26px;font-weight:600;`)}>${esc(l.date)}</p>
      </td>
      <td width="14"${c({ bd: "line" }, `width:14px;min-width:14px;font-size:0;line-height:0;${edge}`)}>&nbsp;</td>
      <td width="100%" valign="middle"${c({ bd: "line" }, `padding:14px 0;${edge}`)}>
        <table ${TABLE}><tr><td valign="middle">${feastCross(p, at, 13)}</td>${gap(6)}<td valign="middle"${c({ fg: "quiet" }, `font-family:${SANS};font-size:12px;line-height:16px;font-weight:600;`)}>Major feast</td></tr></table>
        <p${c({ fg: "ink" }, `margin:3px 0 0;font-family:${SANS};font-size:16px;line-height:24px;font-weight:700;`)}>${esc(l.feasts.join(". "))}</p>
      </td>
    </tr>`;
  };
  const card = feasts.length
    ? `<tr><td style="padding:26px 0 0">
  <table ${TABLE} width="100%"${bgcolor("raised")}${c({ bg: "raised", bd: "line" }, "border-collapse:separate;border-width:1px;border-style:solid;border-radius:20px;")}>
  <tr><td style="padding:2px 16px"><table ${TABLE} width="100%">${feasts.map(feast).join("\n")}</table></td></tr>
  </table>
</td></tr>`
    : "";

  return `<tr><td style="padding:18px 0 0">${week}</td></tr>
<tr><td style="padding:20px 0 0">${hairline}</td></tr>
${fasts.length ? `<tr><td style="padding:20px 0 0">${fasts.map(fast).join("\n")}</td></tr>` : ""}
${card}`;
}

/**
 * The foot, as every letter's, centred: why the email came, Unsubscribe as a quiet button 44 tall, then what kind
 * of email it is and who sent it, the postal address and the site (lib/email/identity.ts). A frame that does not
 * carry its parts apart (the kit's samples) shows its whole sentence instead.
 */
function foot(p: Pen, at: LookPictures, frame: Frame): string {
  return `<p style="margin:0">${esc(frame.why ?? frame.footer)}</p>
  ${footEnd(p, { href: frame.unsubscribeHref, text: "Unsubscribe" })}
  ${identity(p, { kind: "newsletter", address: frame.address ?? null, site: at.site })}`;
}

// ── The pictures ────────────────────────────────────────────────────────

/** Each first-week step's picture: the app's own, cut by the kit (docs/brand/kit/email/build.mjs HEROES). */
const STEP_PICTURE: Record<FirstWeekStep, { file: string; alt: string }> = {
  morning: { file: "hero-morning-prayers.jpg", alt: "The icon of the Resurrection" },
  calendar: { file: "hero-calendar.jpg", alt: "The Church calendar in Purify" },
  verse: { file: "hero-verse.jpg", alt: "The icon of Christ" },
};

/**
 * The picture under a letter's heading, by what it is about: a first-week
 * step's own; none for "where you left off" (a Bible place, a work or a patron
 * saint) and none for the fast, whose letters stand on their words. The
 * Nativity card's forty nights (public/email/nativity-night-NN.png) lead no
 * letter from look 4 (his word, 2026-11-30: "I don't like the galaxy thing");
 * the files stay.
 */
export function pictureFor(letter: RetentionLetter, at: LookPictures = ON_THE_WEB): LookPicture | null {
  const about = letter.about;
  if (about.kind === "first_week") {
    const s = STEP_PICTURE[about.step];
    return { src: `${at.base}${s.file}`, alt: s.alt };
  }
  return null;
}

/** Each first-week step's own heading, for the strip. */
const STEP_NAMES = Object.fromEntries(FIRST_WEEK.map((s) => [s.step, firstWeekLetter(s.step).heading])) as Record<FirstWeekStep, string>;

// ── The look ────────────────────────────────────────────────────────────

/**
 * One letter drawn: the kit's `retentionLook(how, letter, frame, { picture,
 * stepNames })` for a letter a reader gets. `picture` is chosen by
 * `pictureFor` unless given (the test gives the kit's own).
 */
export function drawRetention(
  letter: RetentionLetter,
  frame: Frame,
  o: { picture?: LookPicture | null; at?: LookPictures } = {},
): string {
  const at = o.at ?? ON_THE_WEB;
  const picture = o.picture === undefined ? pictureFor(letter, at) : o.picture;
  const p = pen(KIT_DARK);
  const about = letter.about;
  const [first, ...rest] = letter.paragraphs;
  const action = { href: letter.action.href, text: letter.action.label };
  const shot = (pic: LookPicture | null) => (pic ? [hero(p, { src: pic.src, alt: pic.alt, width: 600, height: 0 })] : []);
  const rows: string[] = [];
  if (about.kind === "first_week") {
    // The step's name, its picture, its two lines, its button, then the week's three steps.
    rows.push(opening(p, { title: letter.heading }), ...shot(picture));
    if (first) rows.push(para(p, esc(first), 24));
    if (rest.length) rows.push(para(p, esc(rest.join(" ")), 12));
    rows.push(buttonRow(p, action), steps(p, about.step, STEP_NAMES));
  } else if (about.kind === "pick_up") {
    // The reader's own place is the heading, "Where you were reading" its quiet line. The letter's one sentence is drawn only for a patron saint, where it says more than the two.
    rows.push(opening(p, { title: letter.heading, sub: letter.deck }), ...shot(picture));
    if (about.line === "patron" && first) rows.push(para(p, esc(first), 24));
    rows.push(buttonRow(p, action));
  } else {
    // The fast: its name and its days, the week as the calendar gives it, the plan's line and its button, then the calendar's own word on its rules, quieter.
    rows.push(opening(p, { title: letter.heading, sub: letter.deck }), ...shot(picture));
    if (letter.days?.length) {
      if (first) rows.push(para(p, esc(first), 24));
      rows.push(weekStrip(p, at, letter.days));
    }
    const after = letter.after ?? [];
    after.slice(0, -1).forEach((t) => rows.push(para(p, esc(t), 22)));
    rows.push(buttonRow(p, action, 24));
    if (after.length) rows.push(quietPara(p, after[after.length - 1], 20));
  }
  rows.push(signOff(p));
  return kitShell(p, {
    title: letter.subject,
    preheader: first ?? letter.deck ?? letter.heading,
    kind: frame.eyebrow,
    rows,
    foot: foot(p, at, frame),
    assets: { cross: `${at.base}cross.png` },
  });
}

/** The letter's plain text, for the part a mail app shows with no HTML: its words in order, the button said in words, the foot. */
function letterText(letter: RetentionLetter, frame: Frame): string {
  return [
    letter.heading,
    ...(letter.deck ? [letter.deck] : []),
    ...letter.paragraphs,
    ...(letter.days ?? []).map((d) => `${d.day}: ${d.name}`),
    ...(letter.after ?? []),
    `${letter.action.label}: ${letter.action.href}`,
    SIGN_OFF,
    "--",
    frame.footer,
    `Unsubscribe: ${frame.unsubscribeHref}`,
  ].join("\n\n");
}

/** The look, as render.ts's LOOKS takes it: one for all three emails. */
export function retentionLook(letter: RetentionLetter, frame: Frame): EmailContent {
  return { subject: letter.subject, html: drawRetention(letter, frame), text: letterText(letter, frame) };
}
