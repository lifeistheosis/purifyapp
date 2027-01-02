"use client";

// What the users' Vault is made of, kept on the phone with whose it is, so that it stands whole at the tap and without a
// signal (N86): from the account the days, the plans read to their end and the badges; from this phone its own days. The
// account is asked again at most every ten minutes, and only for its last weeks (./days.ts). Its rows are the reader's own,
// read under their own sign-in, and nothing is sent: nobody else sees any of it.
//
// Which prayer a day held is never asked for.

import { useSyncExternalStore } from "react";

import { deviceMatchesAccount } from "@/lib/accounts/gate";
import { readPrayedDates, PRAYER_EVENT } from "@/lib/prayers/storage";
import { isBadgeId, type EarnedBadge } from "@/lib/profile/badges";
import { fetchMyProfile } from "@/lib/profile/client";
import { todayKey } from "@/lib/rhythm/dayKey";
import { createClient } from "@/lib/supabase/client";
import { readLocalSessionUser } from "@/lib/supabase/localSession";
import { pageAllSettled } from "@/lib/supabase/pageAll";

import { answered, NO_DAYS, parseDays, withDays, type KeptDays } from "./days";

/** Both belong to the account signed in, as all that begins with "purify" does (lib/accounts/ownership.ts). */
const ACCOUNT_KEY = "purify:vault.account";
const PHONE_KEY = "purify:vault.phone";
const LAID_KEY = "purify:vault.laid";

const AGAIN_MS = 10 * 60_000;
/** Every day is counted anew after so long: a day that came in late from another phone is then in it. */
const WHOLE_MS = 30 * 86_400_000;
/** A page does not wait longer than this for an account: it stands with what the phone knows. */
const WAIT_MS = 5000;

type PlanDay = { plan: string; day: string };
type Account = { of: string; at: number; whole: number; days: KeptDays; badges: EarnedBadge[]; plans: PlanDay[] };

export type FromStore = {
  /** Who is signed in on this phone. */
  of: string | null;
  days: KeptDays;
  badges: readonly EarnedBadge[] | null;
  plans: readonly PlanDay[];
  /** This phone has never heard the account's word, and is asking for it now. */
  waiting: boolean;
};

const NOTHING: FromStore = { of: null, days: NO_DAYS, badges: null, plans: [], waiting: false };

const parsed = (key: string): unknown => {
  try {
    return JSON.parse(window.localStorage.getItem(key) ?? "null");
  } catch {
    return null;
  }
};
const keep = (key: string, value: unknown) => {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage is blocked or full: the Vault still stands, and is asked for again next time.
  }
};

const day = (v: unknown): v is string => typeof v === "string" && /^\d{4}-\d{2}-\d{2}/.test(v);

function readAccount(of: string): Account | null {
  const v = parsed(ACCOUNT_KEY) as Partial<Account> | null;
  if (!v || v.of !== of || typeof v.at !== "number") return null;
  return {
    of,
    at: v.at,
    whole: typeof v.whole === "number" ? v.whole : 0,
    days: parseDays(v.days),
    badges: (Array.isArray(v.badges) ? v.badges : []).filter((b) => b && isBadgeId(b.id)).map((b) => ({ id: b.id, since: day(b.since) ? b.since : null })),
    plans: (Array.isArray(v.plans) ? v.plans : []).filter((p) => p && typeof p.plan === "string" && day(p.day)),
  };
}

const DATES = /^purify\.prayers\.(.+)\.dates$/;
/** Every day this phone holds a mark for, whatever the mark was: about the last month. */
function daysOnPhone(): string[] {
  const out = new Set<string>();
  try {
    for (let i = 0; i < window.localStorage.length; i++) {
      const rule = DATES.exec(window.localStorage.key(i) ?? "")?.[1];
      if (rule) for (const d of readPrayedDates(rule)) out.add(d);
    }
  } catch {
    // Blocked storage: no days here.
  }
  return [...out];
}

let state: FromStore | null = null;
let asking: string | null = null;
/** The account that did not answer in time, or cannot be reached: nothing waits for it. */
let silent: string | null = null;
const listeners = new Set<() => void>();

function found(): FromStore {
  const of = readLocalSessionUser()?.id ?? null;
  const today = todayKey();
  // Another account's things may still lie on this phone: they are nobody's here.
  const here = of === null || deviceMatchesAccount() ? daysOnPhone() : [];
  if (of === null) return { ...NOTHING, days: withDays(parseDays(parsed(PHONE_KEY)), here, today) };
  const account = readAccount(of);
  return { of, days: withDays(account?.days ?? NO_DAYS, here, today), badges: account?.badges ?? null, plans: account?.plans ?? [], waiting: account === null && silent !== of };
}

function emit() {
  state = found();
  for (const l of listeners) l();
}

async function ask(of: string): Promise<void> {
  if (asking === of) return;
  const was = readAccount(of);
  if (was && Date.now() - was.at < AGAIN_MS) return;
  asking = of;
  const late = setTimeout(() => {
    silent = of;
    emit();
  }, WAIT_MS);
  try {
    const all = !was || Date.now() - was.whole > WHOLE_MS;
    const before = all ? NO_DAYS : was.days;
    const own = (columns: string) => createClient().from("prayer_completions").select(columns).retry(false).eq("user_id", of);
    const [days, plans, me] = await Promise.all([
      pageAllSettled<{ prayed_on: string }>((from, to) => own("prayed_on").gte("prayed_on", before.from || "2026-01-01").order("prayed_on").order("rule_id").range(from, to).returns<{ prayed_on: string }[]>()),
      own("rule_id, prayed_on").like("rule_id", "plan:%").order("prayed_on").order("rule_id").returns<{ rule_id: string; prayed_on: string }[]>(),
      fetchMyProfile(),
    ]);
    // Somebody else has signed in on this phone since.
    if ((readLocalSessionUser()?.id ?? null) !== of || days.error) return;
    keep(ACCOUNT_KEY, {
      of,
      at: Date.now(),
      whole: all ? Date.now() : was.whole,
      days: answered(before, days.data.map((r) => r.prayed_on), todayKey()),
      badges: me.ok ? (me.profile.allBadges ?? me.profile.badges) : (was?.badges ?? []),
      plans: plans.error ? (was?.plans ?? []) : (plans.data ?? []).map((r) => ({ plan: r.rule_id.slice("plan:".length), day: r.prayed_on.slice(0, 10) })),
    } satisfies Account);
  } catch {
    // No signal: what the phone knows stands.
  } finally {
    clearTimeout(late);
    if (asking === of) asking = null;
    silent = of;
    emit();
  }
}

/** Ask the account for what is new, once the page has opened. Signed out, the phone's own days are written down before it lets
 *  the older ones go (it keeps about thirty). */
export function refreshVault(): void {
  const now = found();
  if (now.of) void ask(now.of);
  else if (now.days.days.length || now.days.before) keep(PHONE_KEY, now.days);
}

const onStorage = (e: StorageEvent) => {
  if (!e.key || e.key === ACCOUNT_KEY || e.key === PHONE_KEY || DATES.test(e.key)) emit();
};
function subscribe(listener: () => void): () => void {
  if (listeners.size === 0) {
    window.addEventListener(PRAYER_EVENT, emit);
    window.addEventListener("storage", onStorage);
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size) return;
    window.removeEventListener(PRAYER_EVENT, emit);
    window.removeEventListener("storage", onStorage);
    // Asked anew when it is next drawn: the day may have changed, or the reader.
    state = null;
  };
}

/** What is known of it now. Nothing on the server and in the first draw. */
export const useVaultStore = (): FromStore => useSyncExternalStore(subscribe, () => (state ??= found()), () => NOTHING);

/** How many stones this reader has seen laid: those since then go in before their eyes. */
export function stonesSeen(of: string | null): number {
  const v = parsed(LAID_KEY) as { of?: unknown; n?: unknown } | null;
  return v && (v.of ?? null) === of && typeof v.n === "number" && v.n >= 0 ? v.n : 0;
}
export const sawStones = (of: string | null, n: number): void => keep(LAID_KEY, { of, n });
