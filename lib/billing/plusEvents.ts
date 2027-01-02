import type { SupabaseClient } from "@supabase/supabase-js";

import { isTableAbsent } from "@/lib/admin/tableAbsent";

import { lastDayOf } from "./webhookGrant";

/**
 * Every RevenueCat event, kept (1.9, admin item A2, Edgar's yes of
 * 2026-11-09): a purchase, a renewal, a cancel, an expiry, a failed charge, a
 * refund. The webhook (app/api/billing/revenuecat/route.ts) used to keep one
 * fact per member, the date Plus runs to, and drop the rest, so the admin
 * could not say who joined or left, which trials paid, or what Plus brought
 * in on a day. The table is supabase/migrations/20261110002920_plus_events.sql.
 *
 * Best effort: a missing table, a slow database or a malformed event is a
 * warning in the log. A retried delivery is kept once: the event's own id is
 * unique in the table.
 *
 * A gift's days are worked out from these rows (audit F-53, lib/gifts/days.ts).
 * So an account's word is kept before anything else is done with it, and for a
 * member with a gift that still has days, a word that could not be kept is
 * asked for again. For everybody else keeping it changes nothing that
 * RevenueCat is told.
 *
 * What a row holds is the privacy line Edgar approved (2026-11-09, and as it
 * reads from his yes to 68 on 2026-11-10): "When you buy or renew a
 * membership, we keep a record of it: which store, the plan, whether it is a
 * free trial, the price and the dates, and, when a membership ends, why. Once
 * you delete your account, it is no longer linked to you." So: the
 * member's account id (cleared when the account is deleted), and never a card,
 * an email, a country or the store's own order number (which the store could
 * trace back to the buyer after the account is gone).
 *
 * The field names are RevenueCat's webhook event fields.
 */

/** A RevenueCat webhook event, the parts this keeps. */
export type RcWebhookEvent = {
  id?: unknown;
  type?: unknown;
  app_user_id?: unknown;
  store?: unknown;
  environment?: unknown;
  period_type?: unknown;
  product_id?: unknown;
  price?: unknown;
  currency?: unknown;
  price_in_purchased_currency?: unknown;
  takehome_percentage?: unknown;
  renewal_number?: unknown;
  is_trial_conversion?: unknown;
  cancel_reason?: unknown;
  expiration_reason?: unknown;
  event_timestamp_ms?: unknown;
  purchased_at_ms?: unknown;
  expiration_at_ms?: unknown;
  /** BILLING_ISSUE only: to when the store still gives them what they pay for, while it tries the charge again. */
  grace_period_expiration_at_ms?: unknown;
  /** TRANSFER only: the ids that lose the purchase, and those that get it. */
  transferred_from?: unknown;
  transferred_to?: unknown;
};

/** One row of public.plus_events, as the webhook writes it. */
export type PlusEventRow = {
  event_id: string;
  user_id: string | null;
  type: string;
  store: string | null;
  environment: string | null;
  period_type: string | null;
  product_id: string | null;
  price_usd: number | null;
  currency: string | null;
  price_in_currency: number | null;
  takehome: number | null;
  renewal_number: number | null;
  trial_conversion: boolean | null;
  reason: string | null;
  event_at: string;
  purchased_at: string | null;
  expires_at: string | null;
};

/**
 * Events that say nothing about a membership or its money: the dashboard's
 * test button, an alias, an experiment, a web invoice (the purchase it bills
 * arrives as its own event), and virtual currency. Anything else is kept, a
 * type RevenueCat adds later included; the admin counts only the types it
 * knows (lib/admin/plusHistory.ts). A purchase that moves between two accounts
 * is kept for each of them (movedRows).
 */
const NOT_KEPT = new Set([
  "TEST",
  "TRANSFER",
  "SUBSCRIBER_ALIAS",
  "EXPERIMENT_ENROLLMENT",
  "INVOICE_ISSUANCE",
  "VIRTUAL_CURRENCY_TRANSACTION",
]);

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function text(v: unknown, max: number): string | null {
  if (typeof v !== "string") return null;
  const t = v.trim();
  return t && t.length <= max ? t : null;
}

function amount(v: unknown): number | null {
  return typeof v === "number" && Number.isFinite(v) ? Math.round(v * 100) / 100 : null;
}

function moment(v: unknown): string | null {
  if (typeof v !== "number" || !Number.isFinite(v) || v <= 0) return null;
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

/**
 * The row an event becomes, or null when it is not kept: an event this file
 * does not keep, or one with no id or type to keep it by. Pure.
 */
export function plusEventRow(event: RcWebhookEvent, now: number = Date.now()): PlusEventRow | null {
  const eventId = text(event.id, 200);
  const type = text(event.type, 64);
  if (!eventId || !type || NOT_KEPT.has(type)) return null;
  const user = typeof event.app_user_id === "string" && UUID.test(event.app_user_id) ? event.app_user_id.toLowerCase() : null;
  const share = event.takehome_percentage;
  const takehome = typeof share === "number" && Number.isFinite(share) ? Math.round(share * 1e5) / 1e5 : null;
  const renewal = event.renewal_number;
  return {
    event_id: eventId,
    user_id: user,
    type,
    store: text(event.store, 64),
    environment: text(event.environment, 32),
    period_type: text(event.period_type, 32),
    product_id: text(event.product_id, 200),
    price_usd: amount(event.price),
    currency: text(event.currency, 8),
    price_in_currency: amount(event.price_in_purchased_currency),
    takehome: takehome !== null && takehome >= 0 && takehome <= 1 ? takehome : null,
    renewal_number: typeof renewal === "number" && Number.isInteger(renewal) && renewal >= 0 ? renewal : null,
    trial_conversion: typeof event.is_trial_conversion === "boolean" ? event.is_trial_conversion : null,
    // RevenueCat sends one or the other: why a renewal was turned off, or why
    // a membership ended (UNSUBSCRIBE, BILLING_ERROR, CUSTOMER_SUPPORT, ...).
    reason: text(event.cancel_reason, 64) ?? text(event.expiration_reason, 64),
    event_at: moment(event.event_timestamp_ms) ?? new Date(now).toISOString(),
    purchased_at: moment(event.purchased_at_ms),
    // A failed charge runs to the last day that the store gives them to mend it. No other word of theirs names that day.
    expires_at: moment(type === "BILLING_ISSUE" ? lastDayOf(event as Parameters<typeof lastDayOf>[0]) : event.expiration_at_ms),
  };
}

/** The reason on a TRANSFER: a plan of theirs went to another account, or one came here from there. */
export const MOVED_AWAY = "TRANSFERRED_FROM";
export const MOVED_HERE = "TRANSFERRED_TO";

/**
 * A purchase that moves to another account, as a row for each account it
 * leaves and each it comes to. It names a store, and no product and no day.
 */
function movedRows(event: RcWebhookEvent, now: number): PlusEventRow[] {
  const id = text(event.id, 180);
  const base = plusEventRow({ type: "MOVE", id: event.id, store: event.store, environment: event.environment, event_timestamp_ms: event.event_timestamp_ms }, now);
  if (!id || !base) return [];
  const accounts = (ids: unknown) => [...new Set((Array.isArray(ids) ? ids : []).flatMap((x) => (typeof x === "string" && UUID.test(x) ? [x.toLowerCase()] : [])))];
  const from = accounts(event.transferred_from);
  const to = accounts(event.transferred_to);
  // An account on both sides keeps what it has.
  const side = (ids: string[], others: string[], name: string, reason: string) =>
    ids.filter((user) => !others.includes(user)).map((user_id, i) => ({ ...base, event_id: `${id}:${name}${i ? `:${i + 1}` : ""}`, user_id, type: "TRANSFER", reason }));
  return [...side(from, to, "from", MOVED_AWAY), ...side(to, from, "to", MOVED_HERE)];
}

/** Every row an event becomes. Pure. */
export function plusEventRows(event: RcWebhookEvent, now: number = Date.now()): PlusEventRow[] {
  if (event.type === "TRANSFER") return movedRows(event, now);
  const row = plusEventRow(event, now);
  return row ? [row] : [];
}

export type KeepOutcome = "kept" | "not kept" | "no table" | "failed";

/** While the table is not there, it is asked again after this long, not on every event. */
const ABSENT_FOR_MS = 10 * 60_000;
let absentUntil = 0;

/**
 * Keep one event. Never throws, and never waits on anything but its write (a
 * move is a write for each account). `db` is a factory so a client that cannot
 * be made (no service key on this server) is a warning here, not an error in
 * the webhook.
 */
export async function keepPlusEvent(
  db: () => SupabaseClient,
  event: RcWebhookEvent,
  now: number = Date.now(),
): Promise<KeepOutcome> {
  const rows = plusEventRows(event, now);
  if (!rows.length) return "not kept";
  if (now < absentUntil) return "no table";
  try {
    const client = db();
    const write = (r: PlusEventRow) => client.from("plus_events").upsert(r, { onConflict: "event_id", ignoreDuplicates: true });
    for (const row of rows) {
      let { error } = await write(row);
      // An account deleted before RevenueCat's last word on it (an expiry, a
      // refund): the money still moved, so the event is kept, linked to no one.
      if (error?.code === "23503" && row.user_id) ({ error } = await write({ ...row, user_id: null }));
      if (!error) continue;
      if (isTableAbsent(error)) {
        absentUntil = now + ABSENT_FOR_MS;
        return "no table";
      }
      console.warn(`[revenuecat] event ${row.type} not kept: ${error.message}`);
      return "failed";
    }
    return "kept";
  } catch (e) {
    console.warn(`[revenuecat] event not kept: ${(e as Error).message}`);
    return "failed";
  }
}

/** Tests only: forget that the table was missing. */
export function __resetPlusEvents() {
  absentUntil = 0;
}
