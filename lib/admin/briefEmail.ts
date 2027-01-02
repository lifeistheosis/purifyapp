import {
  daysRow,
  door,
  fact,
  fullButton,
  group,
  moneyRow,
  notice,
  ownAssets,
  ownLetter,
  part,
  stacks,
  type Lead,
  type Money,
  type OwnAssets,
  type Part,
  type Row,
  type Sign,
} from "@/lib/email/ownerKit";

import type { PieceView, TodayPart } from "./briefToday";
import { needWords, type Need } from "./needWords";
import {
  allWaitingRead,
  attention,
  briefSubject,
  cameIn,
  cents,
  isMiss,
  isQuiet,
  monthDay,
  moved,
  needsHim,
  plural,
  workedAndNot,
  type BriefFigures,
  type ContextEvent,
  type Figure,
  type Miss,
} from "./ownerBrief";

/**
 * The owner's brief, drawn on the one design (his note N53, 2026-12-31: "revamped owner email designs and content
 * context"). Its figures and its words are lib/admin/ownerBrief.ts; its pieces, lib/email/ownerKit.ts.
 *
 * THE ORDER, and why. What needs him comes first, each thing named, with what to do and the page of the panel it is done
 * on: the whole row is the way there. Then what goes out today, since the Hold is the one thing with a clock on it, and
 * what comes tomorrow. Then how the day went: readers, Plus, money. Then what readers opened, said and looked for. What
 * could not be read is said at the end, as that, and never as 0. On a phone it is read down; on a computer today stands
 * beside yesterday, so both are on the first screen, and no heading there carries a line, so the cards begin on one height.
 *
 * On the weekly day the figures stand in two groups, what worked and what did not, each once, with a chart for each area
 * under them; and before them the three things worth his attention.
 *
 * Every link only opens the panel. None holds, sends or changes anything.
 */

export type BriefLinks = {
  /** The admin, e.g. "https://purifyapp.net/admin". Each link adds `#tab=`. */
  admin: string;
};

const num = (v: number) => v.toLocaleString("en-US");
const weekday = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { weekday: "long", timeZone: "UTC" });
const letterOf = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { weekday: "narrow", timeZone: "UTC" });
const COUNT = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"];

/** "Six things need you". "Nothing" is said only where all that could was read. */
const needLine = (count: number, known: boolean) =>
  count === 0 ? (known ? "Nothing needs you" : "Not all could be read") : `${COUNT[count] ?? num(count)} ${count === 1 ? "thing needs" : "things need"} you`;

/** "Jan 3"; "Dec 28 to Jan 3": short, so that the week and what needs him share one line on a phone. */
const shortDay = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
const shortSpan = ({ start, end }: BriefFigures["span"]) => `${shortDay(start)} to ${start.slice(0, 7) === end.slice(0, 7) ? Number(end.slice(8, 10)) : shortDay(end)}`;

const has = <T>(x: T | null | undefined | false): x is T => Boolean(x);

// ── Today ───────────────────────────────────────────────────────────────

/** An email that goes out today: its subject, where it stands, and the one thing he can do about it on the page named. */
function pieceRow(a: OwnAssets, pc: PieceView, at: (tab: string) => string): Row {
  const row = (says: string, action: { text: string; href: string } | null) => notice(a, { sign: "email", name: pc.name, lines: [pc.subject, says].filter(has), action });
  switch (pc.state) {
    case "goes":
      return row(`Goes to readers at ${pc.at}, New York time`, { text: "Hold it", href: at("calendar") });
    case "first look":
      return row(`Goes to you alone at ${pc.at}, New York time, in the emails' new look. Readers get none by itself until you have cleared it.`, { text: "Hold it, or clear the look", href: at("calendar") });
    case "waits for your look":
      return row("Waits for your look. The first email in the new look is in your inbox; clear it, and the emails go to readers again.", { text: "Clear the look", href: at("calendar") });
    case "held":
      return row("Held. It waits for you.", { text: "Send it", href: at("email") });
    case "by hand":
      return row(`Ready for you to send by hand${pc.why ? `: ${pc.why}` : ""}.`, { text: "Send it", href: at("email") });
    case "nothing":
      return notice(a, { sign: "email", name: pc.name, lines: [`Nothing to send today. ${pc.why ?? ""}`.trim()] });
    case "gone":
      return row("Gone out", null);
  }
}

/** The board message on its day. It never posts itself. */
function boardRow(a: OwnAssets, b: NonNullable<TodayPart["board"]>, at: (tab: string) => string): Row {
  const says =
    b.saved === "saved" || b.saved === "week has a row"
      ? "A draft waits in Patch notes for your tap. It never posts itself."
      : b.saved === "preview" && b.text
        ? "This draft is saved to Patch notes when the brief goes, for your tap. It never posts itself."
        : b.text
          ? "A draft from the week, for you to post in Patch notes. It never posts itself."
          : "Yours to write in Patch notes. It never posts itself.";
  return notice(a, { sign: "patch-notes", name: "The board message", lines: [says], quote: b.text, action: { text: "Open Patch notes", href: at("patch-notes") } });
}

/** Today's parts: what needs him, what goes out, what comes tomorrow. */
function todayParts(a: OwnAssets, today: TodayPart, needs: readonly Need[], at: (tab: string) => string): Part[] {
  const way = (n: Need) => door(a, { sign: n.tab, name: n.name, line: n.line || undefined, href: at(n.tab) });
  const out: Part[] = [];
  if (needs.length) out.push(part({ heading: "Needs you", cards: [group(needs.map(way))] }));
  const going = [...today.pieces.map((pc) => pieceRow(a, pc, at)), ...(today.board ? [boardRow(a, today.board, at)] : [])];
  if (going.length) out.push(part({ heading: "Goes out today", cards: [group(going)] }));
  // The calendar's heads-up (docs/plans/v2.0/calendar.md): tomorrow's release step, box or his own item.
  if (today.tomorrow?.length) out.push(part({ heading: "Tomorrow", cards: [group(today.tomorrow.map(needWords).map(way))] }));
  return out;
}

// ── How it went ─────────────────────────────────────────────────────────

const EVENT: Record<ContextEvent["kind"], Sign> = { release: "drop", eikon: "eikon-box", sale: "shop" };

/** A release, a box or a sale in these days: said before the figures, which are how it went. */
const eventPart = (a: OwnAssets, events: readonly ContextEvent[]): Part =>
  part({ heading: "How it went", cards: [group(events.map((e) => notice(a, { sign: EVENT[e.kind], name: e.line.replace(/\.$/, ""), lines: [] })))] });

/** Money in by where it came from. What it came to, and beside what, is said already on the weekly brief. */
function moneyPart(a: OwnAssets, m: Exclude<BriefFigures["money"], Miss>, week: boolean): Part {
  const t = m.total;
  const said = week && m.priorKept;
  const parts: Money["parts"][number][] = [{ slot: "shop", name: `Shop, ${plural(m.orders.now, "order", "orders")}`, amount: cents(t.shop), cents: t.shop }];
  if (m.subs === "kept") {
    parts.push({ slot: "plus", name: "Purify Plus", amount: cents(t.plus), cents: t.plus }, { slot: "box", name: "EIKON Box", amount: cents(t.box), cents: t.box });
    if (t.unnamed > 0) parts.push({ slot: "ink", name: "A plan not named", amount: cents(t.unnamed), cents: t.unnamed });
  }
  return part({
    heading: said ? "Where the money came from" : "Money in",
    cards: [
      group([
        moneyRow(a, {
          total: said ? null : { amount: cents(cameIn(t)), line: m.priorKept ? moved({ now: cameIn(t), before: cameIn(m.prior) }) : undefined },
          parts,
          back: t.refunds ? cents(t.refunds) : null,
          kept: { amount: cents(cameIn(t) - t.refunds), line: "After the stores' cut, before\u00a0Stripe's\u00a0fees" },
        }),
      ]),
    ],
  });
}

type PlusRow = { name: string; value: string; line?: string; big?: boolean };

/** What moved in Plus, one figure to a row, and nothing that did not. */
function plusMoved(pl: Exclude<BriefFigures["plus"], Miss>): PlusRow[] {
  return [
    pl.trials ? { name: "Began a free trial", value: num(pl.trials) } : null,
    pl.renewalOff ? { name: "Turned renewal off", value: num(pl.renewalOff) } : null,
    pl.left ? { name: "Plans that ended", value: num(pl.left) } : null,
    pl.cardFailed ? { name: "A card that failed", value: num(pl.cardFailed) } : null,
  ].filter(has);
}

/** A day: readers, then Plus where something moved, held against the same day last week. */
function dayParts(a: OwnAssets, f: BriefFigures): Part[] {
  const big = (name: string, value: string, line?: string) => fact(a, { name, value, line, big: true });
  const cards: ReturnType<typeof group>[] = [];
  if (!isMiss(f.readers)) {
    const r = f.readers;
    cards.push(group([big("Visitors", num(r.visitors.now), moved(r.visitors)), big("New accounts", num(r.signups.now), moved(r.signups))]));
  }
  let still = false;
  if (!isMiss(f.plus)) {
    const pl = f.plus;
    const rows = plusMoved(pl).map((x) => big(x.name, x.value));
    if (pl.joined.now) rows.unshift(big("Plus members joined", num(pl.joined.now), pl.priorKept ? moved(pl.joined) : undefined));
    if (rows.length) cards.push(group(rows));
    still = rows.length === 0;
  }
  const out: Part[] = [];
  if (cards.length) out.push(part({ heading: "Yesterday", cards, after: `Against ${f.span.against}.${still ? " No change in Plus." : ""}` }));
  if (!isMiss(f.money)) out.push(moneyPart(a, f.money, false));
  return out;
}

/** A week: every figure once, in the group of those that rose or of those that fell. */
function weekParts(a: OwnAssets, f: BriefFigures): Part[] {
  const { worked, not, same } = workedAndNot(f);
  const rows = (list: readonly Figure[]) => group(list.map((x) => fact(a, { name: x.name, value: x.value, line: x.moved, big: true })));
  const out: Part[] = [];
  // What they are held against is said once, under the last of them.
  const groups = [
    worked.length ? { heading: "What worked", cards: [rows(worked)] } : null,
    not.length ? { heading: "What did not", cards: [rows(not)] } : null,
    same.length ? { heading: "What stayed the same", cards: [group(same.map((x) => fact(a, { name: x.name, value: x.value, big: true })))] } : null,
  ].filter(has);
  groups.forEach((g, i) => out.push(part({ ...g, after: i === groups.length - 1 ? `Against ${f.span.against}.` : undefined })));
  if (!isMiss(f.money)) out.push(moneyPart(a, f.money, true));
  return out;
}

/** The week day by day, a chart for each area, then Plus and what sold it. */
function weekMore(a: OwnAssets, f: BriefFigures): Part[] {
  const charts: Row[] = [];
  if (!isMiss(f.readers)) {
    const days = f.readers.days.map((d) => letterOf(d.day));
    charts.push(daysRow({ title: "Visitors", days, values: f.readers.days.map((d) => d.visitors) }), daysRow({ title: "New accounts", days, values: f.readers.days.map((d) => d.signups) }));
  }
  if (!isMiss(f.money)) {
    charts.push(daysRow({ title: "Money in", days: f.money.days.map((d) => letterOf(d.day)), values: f.money.days.map((d) => Math.round(cameIn(d) / 100)), say: (v) => `$${num(v)}` }));
  }
  const out: Part[] = [];
  if (charts.length) out.push(part({ heading: "Day by day", cards: charts.map((c) => group([c])) }));

  const plus: PlusRow[] = [];
  const now = f.week?.plus;
  if (now) {
    if (now.paying !== null) plus.push({ name: "Paying members now", value: num(now.paying) });
    if (now.paying !== null && now.trials !== null) plus.push({ name: "In a free trial now", value: num(now.trials) });
    if (now.mrrCents !== null) plus.push({ name: "A month of Plus", line: now.source === "revenuecat" ? "From RevenueCat" : "At list price", value: cents(now.mrrCents) });
  }
  if (!isMiss(f.plus)) {
    if (!f.plus.priorKept) plus.push({ name: "Members joined", value: num(f.plus.joined.now) });
    plus.push(...plusMoved(f.plus));
  }
  if (plus.length) out.push(part({ heading: "Plus", cards: [group(plus.map((x) => fact(a, { ...x, ink: true })))] }));

  const locks = f.week?.locks;
  if (locks && locks.taps > 0) {
    out.push(
      part({
        heading: "What sold Plus",
        line: "What readers without Plus tapped",
        cards: [group(locks.top.map((x) => fact(a, { name: x.name, line: `Tapped ${plural(x.taps, "time", "times")}`, value: x.bought ? `${num(x.bought)} bought` : "None bought" })))],
      }),
    );
  }
  return out;
}

// ── What readers opened, said and looked for ────────────────────────────

function readersParts(a: OwnAssets, f: BriefFigures, today: TodayPart, said: { questions: boolean; errors: boolean }): Part[] {
  const out: Part[] = [];
  const week = f.span.kind === "week";

  if (!isMiss(f.opened)) {
    const lead = (sign: Sign) => (x: { label: string; count: number; picture?: string | null }) => ({ ...x, lead: (x.picture ? { picture: x.picture } : { sign }) as Lead });
    const all = [...f.opened.saints.map(lead("saint")), ...f.opened.prayers.map(lead("prayer")), ...f.opened.chapters.map(lead("book"))].sort((x, y) => y.count - x.count).slice(0, 5);
    if (all.length) out.push(part({ heading: "Opened most", cards: [group(all.map((x) => fact(a, { lead: x.lead, name: x.label, value: plural(x.count, "reader", "readers") })))] }));
  }

  // A test's answer is the week's alone: a day's brief says nothing of tests, whatever it is handed.
  if (week && f.tests && !isMiss(f.tests) && f.tests.length) {
    out.push(part({ heading: "Tests", cards: [group(f.tests.map((t) => fact(a, { name: t.asks, line: `${t.line} ${t.progress}`, value: t.word })))] }));
  }

  if (!isMiss(f.community) && (f.community.replies > 0 || f.community.questions.count > 0)) {
    const c = f.community;
    const u = c.questions.unanswered;
    const cards = [
      group([
        fact(a, { name: "Replies", value: num(c.replies), big: true }),
        fact(a, { name: "Questions for a priest", line: u && !said.questions ? `${num(u)} with no answer yet` : undefined, value: num(c.questions.count), big: true }),
      ]),
    ];
    if (c.answered.length) cards.push(group(c.answered.map((x) => fact(a, { name: x.label, value: plural(x.count, "reply", "replies") }))));
    out.push(part({ heading: "Community", cards }));
  }

  if (!isMiss(f.misses) && f.misses.total > 0 && f.misses.top.length) {
    out.push(part({ heading: "Searched for and not found", cards: [group(f.misses.top.map((x) => fact(a, { name: x.label, value: plural(x.count, "time", "times") })))] }));
  }

  if (!isMiss(f.errors) && f.errors.total > 0 && !said.errors) {
    out.push(part({ heading: "Errors", cards: [group(f.errors.top.map((x) => fact(a, { name: x.label, line: x.under, value: num(x.count), ink: true })))] }));
  }

  const unread = couldNotBeRead(f, today);
  if (unread.length) out.push(part({ heading: "Could not be read", cards: [group(unread.map((x) => fact(a, x)))] }));
  return out;
}

/** Everything that was not read, or not kept yet: said so, and never as 0 or as nothing. */
function couldNotBeRead(f: BriefFigures, today: TodayPart): { name: string; value: string }[] {
  const week = f.span.kind === "week";
  const out: { name: string; value: string }[] = [];
  const miss = (name: string, got: unknown) => isMiss(got) && out.push({ name, value: got === "not read" ? "Not read" : "Not kept yet" });
  if (today.boardError) miss("Your board", "not read");
  if (f.waiting.refunds === null) miss("Refund requests", "not read");
  if (f.waiting.messages === null) miss("Messages", "not read");
  if (f.waiting.toPost === null) miss("Orders to send", "not read");
  miss("Visitors and new accounts", f.readers);
  miss("Money in", f.money);
  if (!isMiss(f.money)) miss("Plus and the EIKON Box in money", f.money.subs);
  miss("Plus members", f.plus);
  if (week && f.week?.plus && f.week.plus.paying === null) miss("Paying members now", "not read");
  if (week && f.week && !f.week.locks) miss("What sold Plus", "not read");
  if (week) miss("The tests", f.tests);
  miss("What was opened", f.opened);
  miss("Community", f.community);
  miss("Searches that found nothing", f.misses);
  miss("Errors", f.errors);
  return out;
}

/** What was read and holds nothing, in one quiet line at the end. */
function nothingOf(f: BriefFigures): string | null {
  const none = [
    !isMiss(f.opened) && !f.opened.saints.length && !f.opened.prayers.length && !f.opened.chapters.length && "no saint, prayer or chapter was opened",
    !isMiss(f.community) && f.community.replies === 0 && f.community.questions.count === 0 && "nothing new was said in Community",
    !isMiss(f.errors) && f.errors.total === 0 && "no errors were reported",
  ].filter(has);
  if (!none.length) return null;
  const line = none.length > 1 ? `${none.slice(0, -1).join(", ")} and ${none.at(-1)}` : none[0];
  return `${line.charAt(0).toUpperCase()}${line.slice(1)}.`;
}

// ── The letter ──────────────────────────────────────────────────────────

/** The whole letter. It carries no reader's Unsubscribe: it goes to the owner alone, from ADMIN_EMAILS. */
export function briefEmail(f: BriefFigures, today: TodayPart, links: BriefLinks): { subject: string; html: string } {
  const site = new URL(links.admin).origin;
  const a = ownAssets(site);
  const at = (tab: string) => `${links.admin}#tab=${tab}`;
  const week = f.span.kind === "week";
  const quiet = isQuiet(f, today);
  const known = allWaitingRead(f, today);
  const needs = needsHim(f, today);
  const subject = briefSubject(f, today);
  const none = quiet ? "A quiet day: no orders, no change in Plus, nothing new in Community, and no errors." : nothingOf(f);

  let body: string;
  if (quiet && !isMiss(f.readers)) {
    const r = f.readers;
    body = stacks([
      [
        part({
          heading: "Yesterday",
          cards: [group([fact(a, { name: "Visitors", line: moved(r.visitors), value: num(r.visitors.now), big: true }), fact(a, { name: "New accounts", line: moved(r.signups), value: num(r.signups.now), big: true })])],
          after: `Against ${f.span.against}.`,
        }),
      ],
    ]);
  } else {
    const three = week ? attention(f) : [];
    const said = { questions: three.some((x) => x.tab === "community"), errors: three.some((x) => x.tab === "health") && !isMiss(f.errors) && f.errors.top.length < 2 };
    const first = [
      ...todayParts(a, today, needs, at),
      ...(three.length ? [part({ heading: "Worth your attention", cards: [group(three.map((x) => door(a, { sign: x.tab, name: x.name, line: x.line, href: at(x.tab) })))] })] : []),
      ...(f.context.length ? [eventPart(a, f.context)] : []),
      ...(week ? weekParts(a, f) : dayParts(a, f)),
    ];
    body = stacks([first, week ? weekMore(a, f) : [], readersParts(a, f, today, said)]);
  }

  const day = today.day;
  const html = ownLetter({
    title: subject,
    preheader: needs.length ? `${needs.map((n) => (n.line ? `${n.name}: ${n.line}` : n.name)).join(". ")}.` : `${needLine(0, known)}. ${week ? "Your week" : "Yesterday"}, on one page.`,
    kind: "Morning brief",
    heading: week ? "Your week" : weekday(day),
    line: `${week ? shortSpan(f.span) : monthDay(day)} · ${needLine(needs.length, known)}`,
    body: `${body}\n${fullButton({ text: "Open the panel", href: links.admin, over: none })}`,
    wide: !quiet,
    foot: { line: "Days are counted in UTC, as in the panel. This\u00a0brief\u00a0goes\u00a0to\u00a0you\u00a0alone.", change: { text: "Change the hour or the weekly day", href: at("calendar") } },
    site,
    assets: a,
  });
  return { subject, html };
}
