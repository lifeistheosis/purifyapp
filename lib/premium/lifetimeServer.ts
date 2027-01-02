// Plus for life, on the server: whether it is open, and what one reader would
// pay today (lib/premium/lifetime.ts holds the rules; this reads the database).
//
// OPEN only when the owner turns it on: PLUS_LIFETIME_OPEN=1 on the website,
// after he has signed off and run supabase/migrations/20261130041430_plus_for_life.sql,
// with Stripe's key and RevenueCat's v2 key set. Until then the card does not show and the
// checkout answers "not open yet", so the code can reach main ahead of the SQL.

import type { SupabaseClient } from "@supabase/supabase-js";

import { isTableAbsent } from "@/lib/admin/tableAbsent";
import { revenuecatV2Configured } from "@/lib/billing/revenuecatV2";

import { LIFETIME, creditFor, quoteFor, type LifetimeQuote } from "./lifetime";

export function lifetimeOpen(env: Record<string, string | undefined> = process.env): boolean {
  // RevenueCat's v2 key too: without it a website subscription could not be
  // turned off for a buyer, and they would pay twice (lib/premium/lifetimeBilling.ts).
  return env.PLUS_LIFETIME_OPEN === "1" && !!env.STRIPE_SECRET_KEY && revenuecatV2Configured(env);
}

/** The founding places still to be had; 0 when the table is not there yet. */
export async function foundingLeft(admin: SupabaseClient): Promise<number> {
  const { data, error } = await admin.rpc("founding_places_left");
  if (error) return 0;
  return typeof data === "number" ? data : Number(data) || 0;
}

const lifetimeRow = (admin: SupabaseClient, userId: string) =>
  admin.from("plus_lifetime").select("founding_number, refunded_at").eq("user_id", userId).maybeSingle();

/** A member's own lifetime purchase, when they hold one that stands. */
export async function ownLifetime(admin: SupabaseClient, userId: string): Promise<{ foundingNumber: number | null } | null> {
  const { data, error } = await lifetimeRow(admin, userId);
  if (error || !data || data.refunded_at) return null;
  return { foundingNumber: (data.founding_number as number | null) ?? null };
}

/** Whether they hold Plus for life, where a wrong "no" would cost them: null when it could not be read. Until the table is there, nobody does. */
export async function holdsLifetime(admin: SupabaseClient, userId: string): Promise<boolean | null> {
  const { data, error } = await lifetimeRow(admin, userId);
  if (error) return isTableAbsent(error) ? false : null;
  return !!data && !data.refunded_at;
}

/** The upgrade credit this member has today, from their plan and the store's word on their latest event. */
export async function memberCredit(admin: SupabaseClient, userId: string, now: Date = new Date()) {
  const [{ data: row }, { data: last, error: lastError }] = await Promise.all([
    admin.from("entitlements").select("plus_until, pro_until, plus_source").eq("user_id", userId).maybeSingle(),
    admin
      .from("plus_events")
      .select("period_type")
      .eq("user_id", userId)
      // A plan that moved between two accounts says nothing of its period.
      .neq("type", "TRANSFER")
      .order("event_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);
  // Without the events table the trial cannot be told apart: no credit, rather than one unpaid for.
  if (lastError && isTableAbsent(lastError)) return null;
  return creditFor(row, (last as { period_type?: string | null } | null)?.period_type ?? null, now);
}

export type LifetimeCounts = { members: number; founders: number; foundingPlaces: number; foundingLeft: number; cents: number };

/** For the admin: purchases that stand, the founders among them, the places left and the money in. Null until the SQL is run. */
export async function readLifetimeCounts(admin: SupabaseClient): Promise<LifetimeCounts | null> {
  const { data, error } = await admin.from("plus_lifetime").select("paid_cents, founding_number").is("refunded_at", null);
  if (error || !data) return null;
  const rows = data as { paid_cents: number | null; founding_number: number | null }[];
  return {
    members: rows.length,
    founders: rows.filter((r) => r.founding_number !== null).length,
    foundingPlaces: LIFETIME.foundingPlaces,
    foundingLeft: await foundingLeft(admin),
    cents: rows.reduce((sum, r) => sum + (r.paid_cents ?? 0), 0),
  };
}

export async function readQuote(admin: SupabaseClient, userId: string | null): Promise<LifetimeQuote> {
  const open = lifetimeOpen();
  if (!open) return quoteFor({ open, foundingLeft: 0, credit: null, owned: false, foundingNumber: null });
  const [left, own, credit] = await Promise.all([
    foundingLeft(admin),
    userId ? ownLifetime(admin, userId) : Promise.resolve(null),
    userId ? memberCredit(admin, userId) : Promise.resolve(null),
  ]);
  return quoteFor({ open, foundingLeft: left, credit, owned: !!own, foundingNumber: own?.foundingNumber ?? null });
}
