// "Come with me on Sunday" as a page the friend opens (N28; his Yes of January 1, 2027: "Yes. A first name at most,
// nothing kept by us, closed the day after").
//
// Everything the page shows stands in the link, after its #. A browser keeps that part of an address to itself and never
// sends it to a server, so nothing of an invitation reaches Purify: there is no table, no account and nothing to delete.
// The day is in the link too, so the page closes the day after by itself.

import { TEST_BUILD } from "@/lib/build/testBuild";
import { clockLine } from "@/lib/notifications/clock";
import { shareLink } from "@/lib/site";
import { addDays, dateOf, daysBetween, formatDay, sundaysFrom } from "@/lib/start/liturgyPlan";

import { COME } from "./comeSwitch";

/** Where a link leads. Until the website has the friend's page, a test build's link opens the guide, which it has: the same link, and never a page that is not there. */
const SENT_TO = TEST_BUILD ? "/start/first-liturgy" : COME;

export type Invitation = {
  /** "2027-01-10". */
  day: string;
  /** When the Liturgy begins, by the clock of the parish: "10:00". */
  hour: string;
  church: string;
  /** A street or a town. Empty where none was given. */
  where: string;
  /** A first name at most. Empty where none was given. */
  name: string;
};

/** How many letters each may have. */
export const LONGEST = { church: 60, where: 80, name: 24 } as const;
export type Typed = keyof typeof LONGEST;

// Letters and figures of any script, and the marks that a name or an address has. No colon, slash or @: what is typed here
// is shown on Purify's own page, and can be no link and no address of a site.
const NOT_KEPT = /[^\p{L}\p{M}\p{N} .,'’‘()&+\-–·،]/gu;

/** What a finger types, as it goes: only what may stand there, and no longer than it may be. */
export function typed(text: string, longest: number): string {
  return [...text.normalize("NFC").replace(/\s/g, " ").replace(NOT_KEPT, "").replace(/ {2,}/g, " ").replace(/^ /, "")].slice(0, longest).join("");
}

const clean = (text: string, longest: number): string => typed(text, longest).trim();

const DAY = /^(20\d\d)(\d\d)(\d\d)$/;
const HOUR = /^([01]\d|2[0-3])([0-5]\d)$/;

/** "20270110" as "2027-01-10", or null where there is no such day. */
function dayFrom(text: string): string | null {
  const m = DAY.exec(text);
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return d.getMonth() === Number(m[2]) - 1 && d.getDate() === Number(m[3]) ? `${m[1]}-${m[2]}-${m[3]}` : null;
}

/** An invitation of what was given, or null while the day, the hour or the church is missing. */
export function invitationOf(given: Partial<Invitation>): Invitation | null {
  const day = dayFrom((given.day ?? "").replace(/-/g, ""));
  const hour = HOUR.test((given.hour ?? "").replace(":", "")) ? given.hour! : null;
  const church = clean(given.church ?? "", LONGEST.church);
  if (!day || !hour || !church) return null;
  return { day, hour, church, where: clean(given.where ?? "", LONGEST.where), name: clean(given.name ?? "", LONGEST.name) };
}

// ---- The link ------------------------------------------------------------

/** The form of a link. Another form takes another number, so that an older link is still read. No place on a page is named with a number first. */
const FORM = "1";
const SIGNS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
/** What an invitation's part of an address looks like: nothing a messenger would cut or change. */
const LOOKS = /^[1-9][\w-]{2}[\w-]{16,}$/;

/** Two signs that say whether the rest came whole. */
function seal(body: string): string {
  let sum = 7;
  for (let i = 0; i < body.length; i++) sum = (sum * 31 + body.charCodeAt(i)) % 4096;
  return SIGNS[sum >> 6] + SIGNS[sum & 63];
}

/** What stands after the # of an invitation's link. */
export function packed(i: Invitation): string {
  const bytes = new TextEncoder().encode([i.day.replace(/-/g, ""), i.hour.replace(":", ""), i.name, i.church, i.where].join("\n"));
  let raw = "";
  for (const b of bytes) raw += String.fromCharCode(b);
  const body = btoa(raw).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  return FORM + seal(body) + body;
}

/** True where the part after the # is an invitation's, and not the name of a place on the page. */
export const isPacked = (hash: string): boolean => LOOKS.test(hash.replace(/^#/, ""));

export type Opened =
  /** No invitation in the address. */
  | { kind: "none" }
  /** One that lost a part on its way. */
  | { kind: "broken" }
  /** Its day is over: nothing of it is shown. */
  | { kind: "passed" }
  | { kind: "open"; invitation: Invitation };

/** The invitation in an address, as it stands today. `today` is the friend's own day. */
export function opened(hash: string, today: string): Opened {
  const part = hash.replace(/^#/, "").replace(/[^\w-]+$/, "");
  if (!isPacked(part)) return { kind: "none" };
  const body = part.slice(3);
  if (part[0] !== FORM || seal(body) !== part.slice(1, 3)) return { kind: "broken" };
  let fields: string[];
  try {
    const raw = atob(body.replace(/-/g, "+").replace(/_/g, "/"));
    fields = new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(raw, (c) => c.charCodeAt(0))).split("\n");
  } catch {
    return { kind: "broken" };
  }
  if (fields.length !== 5) return { kind: "broken" };
  const [day, hour, name, church, where] = fields;
  const invitation = invitationOf({ day, hour: `${hour.slice(0, 2)}:${hour.slice(2)}`, name, church, where });
  if (!invitation) return { kind: "broken" };
  return daysBetween(invitation.day, today) > 0 ? { kind: "passed" } : { kind: "open", invitation };
}

// ---- Its days and hours --------------------------------------------------

/** The two Sundays offered: on a Sunday the one that is today is left out, since the invitation is sent on the way home. */
export function sundaysAhead(today: string): [string, string] {
  const { first, second, todayIsSunday } = sundaysFrom(today);
  return todayIsSunday ? [second, addDays(second, 7)] : [first, second];
}

/** The hours most parishes begin at on a Sunday morning, one tap each. */
export const HOURS = ["09:00", "09:30", "10:00", "10:30"] as const;

export const isSunday = (day: string): boolean => dateOf(day).getDay() === 0;

/** A quarter of an hour before it begins: the guide says ten or fifteen minutes early. */
export function comeAt(hour: string): string {
  const [h, m] = hour.split(":").map(Number);
  const at = (h * 60 + m - 15 + 1440) % 1440;
  return `${String(Math.floor(at / 60)).padStart(2, "0")}:${String(at % 60).padStart(2, "0")}`;
}

// ---- What is sent --------------------------------------------------------

type Say = (key: string, values?: Record<string, string>) => string;

/** "Come with me on Sunday", or where the day is another: a feast in the week. */
export const titleKey = (day: string): string => (isSunday(day) ? "invite.title" : "come.other");

/** "Sunday, January 10 · 10:00 AM". */
export const whenLine = (i: Pick<Invitation, "day" | "hour">, locale: string): string => `${formatDay(i.day, locale)} · ${clockLine(i.hour, locale)}`;

/** "St. Nicholas, Springfield". */
export const placeLine = (i: Pick<Invitation, "church" | "where">): string => [i.church, i.where].filter(Boolean).join(", ");

/** The message that carries the link: whoever never opens it knows the day, the hour and the church all the same. */
export function messageOf(i: Invitation, t: Say, locale: string): { title: string; text: string; link: string } {
  const title = t(titleKey(i.day));
  return { title, text: [title, whenLine(i, locale), placeLine(i)].join("\n"), link: shareLink(`${SENT_TO}#${packed(i)}`) };
}

/** What a friend who comes sends back, as their own message. */
export const answerOf = (i: Invitation, t: Say, locale: string): string => t("come.answer", { day: formatDay(i.day, locale), hour: clockLine(i.hour, locale) });

/** The church on a map, asked for by the one who taps it: an iPhone's own maps, or Google's. */
export function mapLink(i: Pick<Invitation, "church" | "where">, apple: boolean): string {
  const asked = encodeURIComponent(placeLine(i));
  return apple ? `https://maps.apple.com/?q=${asked}` : `https://www.google.com/maps/search/?api=1&query=${asked}`;
}

// ---- What the phone of the one who invites remembers ---------------------

const KEPT = "purify:invite";

/** The church, the hour, the place and the name, so that next week is one tap. On this phone alone; the day is never kept. */
export type Kept = Omit<Invitation, "day"> & {
  /** The last one sent or looked at: whoever opens it here is looking at their own. */
  last: string;
};
export const NOTHING: Kept = { hour: "", church: "", where: "", name: "", last: "" };

export function readKept(): Kept {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(KEPT) ?? "null");
    if (!raw || typeof raw !== "object") return NOTHING;
    const from = raw as Record<string, unknown>;
    const text = (key: keyof Kept) => (typeof from[key] === "string" ? (from[key] as string) : "");
    return {
      hour: HOUR.test(text("hour").replace(":", "")) ? text("hour") : "",
      church: clean(text("church"), LONGEST.church),
      where: clean(text("where"), LONGEST.where),
      name: clean(text("name"), LONGEST.name),
      last: isPacked(text("last")) ? text("last") : "",
    };
  } catch {
    return NOTHING;
  }
}

export function keep(i: Invitation): void {
  const { day: _day, ...rest } = i;
  void _day;
  try {
    localStorage.setItem(KEPT, JSON.stringify({ ...rest, last: packed(i) } satisfies Kept));
  } catch {
    // A private window keeps nothing: the page still works.
  }
}

/** True where this is the reader's own invitation, opened to see what the friend will see. */
export const isOwn = (hash: string): boolean => hash.replace(/^#/, "") === readKept().last && readKept().last !== "";

// ---- What the friend's phone remembers -----------------------------------

/** The invitation a friend said yes to, so that the page opened again shows it. On their phone alone, and gone when the day is. */
const COMING = "purify:coming";
const told = new Set<() => void>();
/** What was said since the page opened: it holds where a private window keeps nothing. */
let said: string | null = null;

export function coming(): string {
  if (said !== null) return said;
  try {
    return localStorage.getItem(COMING) ?? "";
  } catch {
    return "";
  }
}

/** Yes to this invitation, or to none. */
export function sayComing(part: string): void {
  said = part;
  try {
    if (part) localStorage.setItem(COMING, part);
    else localStorage.removeItem(COMING);
  } catch {
    // Kept until the page closes.
  }
  for (const tell of told) tell();
}

export function onComing(tell: () => void): () => void {
  told.add(tell);
  return () => void told.delete(tell);
}
