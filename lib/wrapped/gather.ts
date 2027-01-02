"use client";

// A reader's own 2026, found (N85): on their account, in the rows that are theirs alone (row level security), and on this
// phone, for what no account keeps (./onPhone.ts). It is put together here and sent nowhere. ./year.ts works out what can be
// told of it.
//
// Which prayer they prayed is never asked for: only how many times, and on which days they were here.

import type { User } from "@supabase/supabase-js";

import { deviceMatchesAccount } from "@/lib/accounts/gate";
import { apiFetch } from "@/lib/api/client";
import { localBookNames } from "@/lib/bible/books";
import { isBadgeId } from "@/lib/profile/badges";
import { fetchMyProfile } from "@/lib/profile/client";
import type { MyProfile } from "@/lib/profile/publicProfile";
import { chosenName } from "@/lib/profile/readerName";
import { READINGS_RULE } from "@/lib/readings/flow";
import { parseShelf, SAME_BOOK } from "@/lib/reading/yourBooks";
import { chosenKey, verseKey } from "@/lib/remember/schedule";
import { todayKey } from "@/lib/rhythm/dayKey";
import { keptWordsOf } from "@/lib/saved/verseWords";
import { createClient } from "@/lib/supabase/client";
import { readLocalSessionUser } from "@/lib/supabase/localSession";
import { pageAllSettled } from "@/lib/supabase/pageAll";
import { firstNameOf } from "@/lib/today/firstName";
import { isTold, LAST_DAY, NEW_YEAR } from "./dates";
import { onPhone, type OnPhone, type VersePlace } from "./onPhone";
import type { Found, Given } from "./year";

type Translate = (key: string) => string;

/** The year as it was last found, kept with the account's other things on this phone: seen again without a connection. */
const KEY = "purify:wrapped.found";
/** A slow connection is waited for, while the first stone lies there. Where the year was found before, that is played as
 *  soon as the first picture has been read, and the newer one is kept for the next time. */
const WAIT_MS = 9000;
const KNOWN_MS = 3000;
/** A request that failed is sent once more after this. Left to itself the client tries three times more, and that is seven
 *  seconds before a phone without a network hears that it has none. */
const AGAIN_MS = 900;
/** A longer verse is small on its leaf, and gone before it is read. */
const VERSE_MAX = 190;

/** What came in time, or nothing. */
const soon = <T>(what: Promise<T>, ms = WAIT_MS): Promise<T | undefined> => Promise.race([what.catch(() => undefined), new Promise<undefined>((done) => setTimeout(() => done(undefined), ms))]);

type Rows = Pick<Found, "days" | "prayed"> & { plans: { plan: string; day: string }[] };

async function rowsOf(id: string): Promise<Rows> {
  const own = (columns: string, count?: { count: "exact"; head: true }) =>
    createClient().from("prayer_completions").select(columns, count).retry(false).eq("user_id", id).gte("prayed_on", NEW_YEAR).lte("prayed_on", LAST_DAY);
  const [days, prayed, plans] = await Promise.all([
    pageAllSettled<{ prayed_on: string }>((from, to) => own("prayed_on").order("prayed_on").order("rule_id").range(from, to).returns<{ prayed_on: string }[]>()),
    own("prayed_on", { count: "exact", head: true }).not("rule_id", "like", "day:%").not("rule_id", "like", "plan:%").neq("rule_id", READINGS_RULE),
    own("rule_id, prayed_on").like("rule_id", "plan:%").order("prayed_on").order("rule_id").returns<{ rule_id: string; prayed_on: string }[]>(),
  ]);
  const wrong = days.error ?? prayed.error ?? plans.error;
  if (wrong) throw new Error(wrong.message);
  return {
    days: [...new Set((days.data ?? []).map((r) => r.prayed_on.slice(0, 10)))],
    prayed: prayed.count ?? 0,
    plans: (plans.data ?? []).map((r) => ({ plan: r.rule_id.slice("plan:".length), day: r.prayed_on.slice(0, 10) })),
  };
}

/** What they gave in Community, as the website counts it (app/api/wrapped). An app that is ahead of the website goes without. */
async function givenBy(): Promise<Given | undefined> {
  const r = await apiFetch("/api/wrapped", { cache: "no-store" });
  if (!r.ok) return undefined;
  const { given } = (await r.json()) as { given?: Partial<Record<keyof Given, unknown>> };
  const n = (v: unknown) => (typeof v === "number" && v > 0 ? Math.floor(v) : 0);
  return { amens: n(given?.amens), words: n(given?.words), greetings: n(given?.greetings) };
}

/** The badges of that year, without those they keep off their profile. What is paid for is not a badge of the year. */
const badgesOf = (p: MyProfile): Found["badges"] =>
  (p.allBadges ?? []).filter((b) => b.since && isTold(todayKey(new Date(b.since))) && !p.hiddenBadges?.includes(b.id)).flatMap(({ id }) => (isBadgeId(id) ? [id] : []));

function entries(): [string, string][] {
  const out: [string, string][] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    const value = key?.startsWith("purify") ? localStorage.getItem(key) : null;
    if (key && value !== null) out.push([key, value]);
  }
  return out;
}

async function wordsFor({ book, chapter, verse }: VersePlace): Promise<string | null> {
  const kept = keptWordsOf(book, chapter, verse);
  if (kept) return kept;
  const r = await apiFetch(`/api/bible/verse?book=${encodeURIComponent(book)}&chapter=${chapter}&from=${verse}&to=${verse}`);
  if (!r.ok) return null;
  const { verses } = (await r.json()) as { verses?: { n: number; text: string }[] };
  return verses?.find((v) => v.n === verse)?.text?.trim() || null;
}

/** One verse of theirs, in its words: the one they are learning by heart, or the first they kept that fits its leaf. */
async function verseOf(verses: readonly VersePlace[], t: Translate): Promise<Found["kept"]["verse"]> {
  const learning = chosenKey();
  const order = verses.toSorted((a, b) => Number(verseKey(b.book, b.chapter, b.verse) === learning) - Number(verseKey(a.book, a.chapter, a.verse) === learning));
  for (const place of order.slice(0, 4)) {
    const text = await wordsFor(place);
    const book = localBookNames(t)[place.book];
    if (text && book && text.length <= VERSE_MAX) return { text, label: `${book} ${place.chapter}:${place.verse}` };
  }
  return null;
}

/** The books read to their end, by their titles: from the shelf, a file the app carries (app/reading-data/books.json). */
async function titlesOf(works: OnPhone["works"]): Promise<{ title: string; day: string }[]> {
  if (!works.length) return [];
  const shelf = parseShelf(await (await fetch("/reading-data/books.json")).json());
  const books = new Map(works.map(({ key, day }) => [SAME_BOOK[key] ?? key, day]));
  return [...books].flatMap(([key, day]) => (shelf?.[key] ? [{ title: shelf[key].title, day }] : []));
}

const NOTHING: OnPhone = { kept: { verses: 0, marks: 0, notes: 0, saints: 0 }, verses: [], works: [] };

function remembered(id: string): Found | null {
  try {
    const kept = JSON.parse(localStorage.getItem(KEY) ?? "null") as { of: string; found: Found } | null;
    return kept?.of === id ? kept.found : null;
  } catch {
    return null;
  }
}

async function find(user: User, before: Found | null, t: Translate): Promise<Found | undefined> {
  // Another account's things may still lie on this phone: they are nobody's here.
  const phone = deviceMatchesAccount() ? onPhone(entries()) : NOTHING;
  const days = rowsOf(user.id).catch(() => new Promise((go) => setTimeout(go, AGAIN_MS)).then(() => rowsOf(user.id)));
  const more = Promise.all([soon(fetchMyProfile()), soon(givenBy()), soon(verseOf(phone.verses, t), 5000), soon(titlesOf(phone.works), 5000)]);
  // Without their days there is no year, and nothing else is waited for.
  const rows = await soon(days);
  if (!rows) return undefined;
  const [profile, given, verse, titles] = await more;
  const me = profile?.ok ? profile.profile : null;
  const plans = rows.plans.filter(({ plan }, i) => t(`plans.${plan}.name`) !== `plans.${plan}.name` && rows.plans.findIndex((p) => p.plan === plan) === i);
  const found: Found = {
    name: firstNameOf(chosenName(user)) || null,
    joined: user.created_at ? todayKey(new Date(user.created_at)) : null,
    days: rows.days,
    prayed: rows.prayed,
    finished: [...plans, ...(titles ?? [])].sort((a, b) => a.day.localeCompare(b.day)),
    kept: { ...phone.kept, verse: verse ?? null },
    patron: me ? (me.patronSaint?.slug ?? null) : (before?.patron ?? null),
    given: given ?? before?.given ?? { amens: 0, words: 0, greetings: 0 },
    badges: me ? badgesOf(me) : (before?.badges ?? []),
  };
  try {
    localStorage.setItem(KEY, JSON.stringify({ of: user.id, found }));
  } catch {
    // A phone that keeps nothing: it is found again the next time.
  }
  return found;
}

/** What was found; null for who has no account; "away" when it could not be had, and was never had before. */
export async function gather(t: Translate): Promise<Found | null | "away"> {
  const user = readLocalSessionUser();
  if (!user) return null;
  const before = remembered(user.id);
  // A phone that says it has no connection has none. One that says it has may be wrong.
  if (navigator.onLine === false) return before ?? "away";
  const found = find(user, before, t).catch(() => undefined);
  return (await (before ? soon(found, KNOWN_MS) : found)) ?? before ?? "away";
}
