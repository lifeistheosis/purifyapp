import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";

import patches from "@/data/changelog/patches.json";
import { userIdByEmail } from "@/lib/admin/accountEmails";
import { readDayRows } from "@/lib/admin/dayCounts.server";
import { dayKey } from "@/lib/admin/dayWindow";
import {
  dayGoals,
  DONE_STATES,
  heldForOrders,
  isDay,
  TO_BUY_STATES,
  type DayGoal,
  type DayGoalsData,
  type OpenOrder,
} from "@/lib/admin/goalByDay";
import { milestones, type GoalMark, type GoalsData } from "@/lib/admin/milestones";
import { readPlusFacts } from "@/lib/admin/plusEvents.server";
import { withoutOwnTestOrders } from "@/lib/admin/testOrders";
import { DEVELOPER_EMAILS } from "@/lib/dev/developer";
import { readSavedNow } from "@/lib/marketing/storeRatingsLive";
import { bankRunningCosts } from "@/lib/owner/bank.mjs";
import { mercuryConfigured, readBank, type BankRead } from "@/lib/owner/mercury.server";
import { boxBudget } from "@/lib/premium/boxBudget";

/**
 * Everything the Goals page counts, read once for the page's route
 * (app/api/admin/goals) and for the goal email (lib/admin/goalMail.ts): the
 * kept events, his marks and the email switch (site_settings, one key), the
 * app's monthly costs (monthlyCosts: the bank once it holds a whole month, his
 * cost lines until then), the releases, new accounts by day, the store's rating
 * and the shop this month; and, once he has set a goal with a day, the bank's
 * balance and what is held back from it (readDayGoals). A source that cannot
 * be read is left out of what it feeds, never guessed.
 */

export const GOALS_KEY = "goals_marks";

export const GoalsSetting = z.object({
  marks: z
    .array(
      z.object({
        name: z.string().trim().min(1).max(40),
        weeklyCents: z.number().int().min(100).max(100_000_000),
      }),
    )
    .max(2)
    .default([]),
  /** The email when he hits a goal. On unless he turns it off. */
  mail: z.boolean().default(true),
  /** Goals with a day: an amount free in the bank by a day (lib/admin/goalByDay.ts). */
  byDay: z
    .array(
      z.object({
        name: z.string().trim().min(1).max(40),
        cents: z.number().int().min(100).max(100_000_000),
        by: z.string().refine(isDay, "a day written YYYY-MM-DD"),
      }),
    )
    .max(3)
    .default([]),
});
export type GoalsSettingValue = z.infer<typeof GoalsSetting>;

export function readSetting(value: unknown): GoalsSettingValue {
  const parsed = GoalsSetting.safeParse(value ?? {});
  return parsed.success ? parsed.data : { marks: [], mail: true, byDay: [] };
}

const DAY_MS = 86_400_000;

/** Where the monthly costs came from: the bank's last whole months, or his typed cost lines. */
export type CostsFrom = { source: "bank"; months: string[] } | { source: "lines" };

/**
 * The bank, for Goals: read at most 1.5 s. A cold read pages Mercury for four
 * months, and Goals was slow on it (his walk, 2026-11-24); past that this open
 * goes on without it, and the read carries on and is kept ten minutes
 * (readBank) for the next. `note` says why there is no read, when there is none.
 */
export async function bankForGoals(): Promise<{ read: BankRead | null; note: string | null }> {
  if (!mercuryConfigured()) return { read: null, note: "The bank is not connected on this server." };
  const read = await Promise.race([
    readBank().catch(() => null),
    new Promise<null>((r) => setTimeout(() => r(null), 1500)),
  ]);
  return read ? { read, note: null } : { read: null, note: "The bank did not answer just now. It is read again on the next open." };
}

/**
 * The app's monthly running costs, in cents. His word, 2026-11-24: costs are
 * typed in by hand while some services bill by use, and the bank takes over
 * once bills go through it. So: the average of the bank's last whole months
 * (up to three, transfers and goods left out) as soon as the bank holds one,
 * and his active cost lines (the Costs tab, public.expense_lines) until then.
 * Null when neither could be read.
 */
export async function monthlyCosts(
  admin: SupabaseClient,
  now: Date = new Date(),
  /** The bank, when the caller has read it already (bankForGoals); left out, it is read here. */
  bankRead?: BankRead | null,
): Promise<{ cents: number; from: CostsFrom } | null> {
  const bank = bankRead === undefined ? (await bankForGoals()).read : bankRead;
  const fromBank = bank ? bankRunningCosts(bank.months, now.toISOString().slice(0, 7)) : null;
  if (fromBank) return { cents: fromBank.cents, from: { source: "bank", months: fromBank.months } };
  const { data, error } = await admin.from("expense_lines").select("monthly_cents, active");
  if (error) return null;
  const cents = ((data ?? []) as { monthly_cents: number | null; active: boolean | null }[])
    .filter((r) => r.active !== false)
    .reduce((n, r) => n + (r.monthly_cents ?? 0), 0);
  return { cents, from: { source: "lines" } };
}

export type GoalsRead =
  | { ok: true; data: GoalsData; setting: GoalsSettingValue; marksSaved: boolean; costsRead: boolean; costsFrom: CostsFrom | null }
  | { ok: false; status: number; error: string };

/** An EIKON box made and not sent yet (public.eikon_drop_claims, 20261130032008_eikon_box_sent.sql). */
const BOX_UNSENT = ["owed", "claimed", "packed"];

/**
 * What his goals with a day count from (lib/admin/goalByDay.ts): the bank's
 * balance, and what is held back from it: the next bills (`costs`), the paid
 * orders not sent yet (their labels, and the goods still to buy at their cost
 * in Catalogue; his own test orders out) and the EIKON boxes made and not sent
 * yet, each at its ceiling. Read only when he has set one, so the hourly goal
 * email asks the database nothing more for a page without them.
 */
async function readDayGoals(
  admin: SupabaseClient,
  goals: readonly DayGoal[],
  bank: { read: BankRead | null; note: string | null },
  costs: { cents: number; from: CostsFrom } | null,
  now: Date,
): Promise<DayGoalsData> {
  const [ordersRes, boxesRes] = await Promise.all([
    admin
      .from("shop_orders")
      .select("email, shipping_cents, fulfillment_status, items:shop_order_items(product_id, quantity)")
      .eq("payment_status", "paid")
      .not("fulfillment_status", "in", `(${DONE_STATES.join(",")})`),
    admin.from("eikon_drop_claims").select("id", { count: "exact", head: true }).in("status", BOX_UNSENT),
  ]);

  let orders: { cents: number; orders: number; unknownItems: number } | null = null;
  if (!ordersRes.error) {
    const open = withoutOwnTestOrders((ordersRes.data ?? []) as (OpenOrder & { email: string | null })[]);
    const ids = [
      ...new Set(
        open
          .filter((o) => TO_BUY_STATES.includes(o.fulfillment_status))
          .flatMap((o) => (o.items ?? []).map((i) => i.product_id))
          .filter((id): id is string => Boolean(id)),
      ),
    ];
    const cost = new Map<string, number | null>();
    let costRead = true;
    for (let i = 0; i < ids.length; i += 100) {
      const { data, error } = await admin.from("shop_product_sourcing").select("product_id, supplier_cost_cents").in("product_id", ids.slice(i, i + 100));
      if (error) {
        costRead = false;
        break;
      }
      for (const s of (data ?? []) as { product_id: string; supplier_cost_cents: number | null }[]) cost.set(s.product_id, s.supplier_cost_cents);
    }
    if (costRead) orders = heldForOrders(open, cost);
  }

  const boxes = boxesRes.error ? null : (boxesRes.count ?? 0);
  // The dearer plan's ceiling, so a box is never costed under what it may take.
  const ceiling = Math.max(boxBudget("proMonthly").maxCents, boxBudget("proYearly").maxCents);
  const bankCents = bank.read ? Math.round(bank.read.accounts.reduce((n, a) => n + (Number(a.balance) || 0), 0) * 100) : null;

  return dayGoals(goals, {
    bankCents,
    bankNote: bank.note,
    held: {
      billsCents: costs?.cents ?? null,
      billsFrom: costs?.from.source ?? null,
      ordersCents: orders?.cents ?? null,
      orders: orders?.orders ?? 0,
      unknownItems: orders?.unknownItems ?? 0,
      boxesCents: boxes === null ? null : boxes * ceiling,
      boxes: boxes ?? 0,
    },
    today: now.toISOString().slice(0, 10),
  });
}

export async function readGoals(admin: SupabaseClient, now: Date = new Date()): Promise<GoalsRead> {
  const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)).toISOString();
  // The bank once, for the bills and for the goals with a day.
  const bankP = bankForGoals();
  const [plus, settingRow, costsRes, rating, ownerIds, orders, payingRes] = await Promise.all([
    readPlusFacts(admin, "1970-01-01T00:00:00Z"),
    admin.from("site_settings").select("value").eq("key", GOALS_KEY).maybeSingle(),
    bankP.then((b) => monthlyCosts(admin, now, b.read)),
    readSavedNow().catch(() => null),
    Promise.all(DEVELOPER_EMAILS.map((e) => userIdByEmail(e).catch(() => null))).then(
      (ids) => new Set(ids.filter((id): id is string => !!id)),
    ),
    admin.from("shop_orders").select("email, total_cents, payment_status, paid_at").eq("payment_status", "paid").gte("paid_at", monthStart),
    // Paying by the entitlements, for the members carried over (milestones' payingIds).
    admin.from("entitlements").select("user_id").gt("plus_until", now.toISOString()).in("plus_source", ["apple", "google", "stripe"]),
  ]);

  if (plus.state !== "ok") {
    return plus.state === "absent"
      ? { ok: false, status: 503, error: "The kept events (public.plus_events) are not on this database yet." }
      : { ok: false, status: 503, error: "The kept events could not be read just now." };
  }

  let signupsByDay: Map<string, number> | null = null;
  if (plus.since) {
    // The days through yesterday, as the function was always asked for them,
    // from the server's one memory of days (lib/admin/dayCounts.server.ts):
    // once they are held, Goals and its email ask the database nothing here.
    const days = Math.min(800, Math.ceil((now.getTime() - Date.parse(plus.since)) / DAY_MS) + 8);
    try {
      const rows = await readDayRows(dayKey(new Date(now.getTime() - days * DAY_MS)), days);
      signupsByDay = new Map(rows.map((r) => [r.day, r.signups]));
    } catch {
      // Left out, as a failed count always was: milestones reads null as not read.
    }
  }

  const costs = costsRes?.cents ?? 0;
  const shop = orders.error ? null : withoutOwnTestOrders((orders.data ?? []) as { email: string | null; total_cents: number | null }[]);
  const setting: GoalsSettingValue = settingRow.error ? { marks: [] as GoalMark[], mail: true, byDay: [] } : readSetting(settingRow.data?.value);
  const byDay = setting.byDay.length > 0 ? await readDayGoals(admin, setting.byDay, await bankP, costsRes, now) : null;

  const data = milestones({
    facts: plus.facts,
    since: plus.since,
    now,
    ownerIds,
    marks: setting.marks,
    monthlyCostsCents: costs,
    releases: (patches as { version: string; date: string }[]).map((p) => ({ version: p.version, date: p.date })),
    signupsByDay,
    rating: rating?.ok && rating.value.play ? { stars: rating.value.play.rating, store: "Google Play" } : null,
    extra: shop ? { monthCents: shop.reduce((n, o) => n + (o.total_cents ?? 0), 0), orders: shop.length } : null,
    payingIds: payingRes.error ? [] : ((payingRes.data ?? []) as { user_id: string }[]).map((r) => r.user_id),
  });
  return { ok: true, data: { ...data, mail: setting.mail, byDay }, setting, marksSaved: !settingRow.error && !!settingRow.data, costsRead: !!costsRes, costsFrom: costsRes?.from ?? null };
}
