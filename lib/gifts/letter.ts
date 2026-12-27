import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import { listSubscriptions, type RcSubscription } from "@/lib/billing/revenuecatV2";
import { giftGivenEmail } from "@/lib/email/giftGiven";
import { suppressedAmong } from "@/lib/email/suppression";
import type { EmailContent } from "@/lib/email/templates/build";
import { isLifetimeUntil } from "@/lib/premium/lifetime";
import { paysForPro, planOf, proRuns, storeOf, willCharge } from "@/lib/premium/lifetimeBilling";

import { computeGiftGrant } from "./grant";
import type { WhyNoLetter } from "./noLetter";

/**
 * The email that goes with a gift, built for one reader from their own plan (his note 6, 2026-12-25). The admin's
 * preview, the copy he sends himself and the one the reader gets are all made here, so what he saw is what they get.
 *
 * NONE FOR A READER WHO PAYS. The letter says that nothing is charged, then or after, and their store will charge them.
 * A gift of Pro to one who has turned their Plus off is a gift like any other: it lasts, and nothing charges them.
 * Whether the days last beside their plan is said to the admin before it sends (./noLetter.ts): Pro lasts beside a Plus
 * they pay for, and every other gift is written over by the store's next word (audit F-53).
 * NONE FOR PLUS TO ONE WHO HAS IT FOR LIFE: there is no day it could end, and a gift adds nothing to it. Pro is added.
 * NONE FOR ONE WHO CALLED AN EMAIL OF OURS SPAM (lib/email/suppression.ts): they did not ask for this one.
 */
export type GiftToSend = { tier: "plus" | "pro"; days: number; message?: string | null };
export type GiftLetter = { email: EmailContent; why: null } | { email: null; why: WhyNoLetter };

/** A store's own name in plus_source: a plan they pay for. */
const PAID = new Set(["apple", "google", "stripe"]);

export type GiftPlanRow = { plus_until: string | null; pro_until: string | null; plus_source: string | null; auto_renew: boolean | null } | null;

/** Their row says that they pay. A gift opened during a paid plan leaves "gift" as the source, and the plan still renews. */
function pays(row: GiftPlanRow, now: Date): boolean {
  if (!PAID.has(row?.plus_source ?? "") && row?.auto_renew !== true) return false;
  // Beside Plus for life, only a Pro that runs can be paid for.
  if (isLifetimeUntil(row?.plus_until)) return proRuns(row, now);
  return [row?.plus_until, row?.pro_until].some((d) => !!d && Date.parse(d) > now.getTime());
}

/**
 * They pay for Plus and have no Pro of a store's, on RevenueCat's word: their row can not say it (paysForPro). A Pro on
 * trial, or in its last day, is no payment yet, and the store will still write its own last day over a gift's.
 */
export function plusAlone(subs: readonly RcSubscription[] | null, now: Date): boolean {
  const live = (subs ?? []).filter((s) => s.gives_access && storeOf(s.store) !== null);
  return paysForPro(subs, null, now) === "no" && live.some((s) => planOf(s) === "plus") && !live.some((s) => planOf(s) === "pro");
}

/**
 * On RevenueCat's word, nothing they bought will charge them again. A renewal is off only when the store calls it off: a
 * plan about to change, or paused, or one it does not speak of, may charge yet, and no letter then says that it will not.
 */
export function nothingCharges(subs: readonly RcSubscription[] | null): boolean {
  const bought = (subs ?? []).filter((s) => (storeOf(s.store) !== null || s.store === "stripe") && s.status !== "expired");
  return bought.length > 0 && !bought.some((s) => willCharge(s) || s.auto_renewal_status !== "will_not_renew");
}

export function giftLetter(row: GiftPlanRow, gift: GiftToSend, now: Date = new Date(), known: { plusAlone?: boolean; turnedOff?: boolean; turnedAway?: boolean } = {}): GiftLetter {
  const forLife = isLifetimeUntil(row?.plus_until);
  if (forLife && gift.tier === "plus") return { email: null, why: "for-life" };
  const beside = gift.tier === "pro" && known.plusAlone && !forLife;
  if (pays(row, now) && !(beside && known.turnedOff)) return { email: null, why: beside ? "pays-plus" : "pays" };
  if (known.turnedAway) return { email: null, why: "turned-away" };
  const grant = computeGiftGrant(row, gift.tier, gift.days, now);
  const endsAt = new Date((gift.tier === "pro" ? grant.proUntil : null) ?? grant.plusUntil);
  return { email: giftGivenEmail({ ...gift, endsAt }), why: null };
}

/** The same, read from the reader's own row. Throws when it cannot be read: a day that is guessed is not said. */
export async function readGiftLetter(admin: SupabaseClient, reader: { id: string; email: string }, gift: GiftToSend, now: Date = new Date()): Promise<GiftLetter> {
  const { data, error } = await admin.from("entitlements").select("plus_until, pro_until, plus_source, auto_renew").eq("user_id", reader.id).maybeSingle();
  if (error) throw new Error("Their plan could not be read, so nothing was sent. Try again.");
  const row = data as GiftPlanRow;
  let known: { plusAlone?: boolean; turnedOff?: boolean } = {};
  let first = giftLetter(row, gift, now);
  if (first.why === "pays" && gift.tier === "pro") {
    const subs = await listSubscriptions(reader.id);
    known = { plusAlone: plusAlone(subs, now), turnedOff: nothingCharges(subs) };
    first = giftLetter(row, gift, now, known);
  }
  if (!first.email) return first;
  // Closed to a list's email and open to a receipt: they called one of ours spam.
  const turnedAway = (await suppressedAmong([reader.email], true, admin)).length > 0 && (await suppressedAmong([reader.email], false, admin)).length === 0;
  return turnedAway ? giftLetter(row, gift, now, { ...known, turnedAway }) : first;
}
