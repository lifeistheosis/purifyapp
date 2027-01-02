"use client";

// The page that sells Plus as a reader without it meets it, in a build for Ven's own phone alone (lib/build/testBuild.ts).
//
// His own account has Plus, so its button always leads him to Your plan (components/premium/PlanScreen.tsx), and such a build does
// not come from a store, whose plans may then not answer. This is the real page (PlusPaywall.tsx, PaywallReadyView) drawn from the
// approved prices (lib/premium/plans.ts). No store is asked and nothing can be bought here: the button says so.

import { useState } from "react";

import { PaywallReadyView, type Note, type Tier } from "@/components/billing/PlusPaywall";
import type { Plan, PlusOffers } from "@/lib/billing/offers";
import { PLAN_PRICE_CENTS, PLUS_TRIAL_DAYS } from "@/lib/premium/plans";

const dollars = (cents: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);

const offers = (monthly: number, yearly: number, freeDays: number): PlusOffers => ({
  yearly: { price: dollars(yearly), amount: yearly / 100, perMonth: dollars(yearly / 12), trial: freeDays ? { unit: "day", count: freeDays } : null },
  monthly: { price: dollars(monthly), amount: monthly / 100, perMonth: null, trial: null },
});

const OFFERS: Record<Tier, PlusOffers> = {
  plus: offers(PLAN_PRICE_CENTS.plusMonthly, PLAN_PRICE_CENTS.plusYearly, PLUS_TRIAL_DAYS),
  pro: offers(PLAN_PRICE_CENTS.proMonthly, PLAN_PRICE_CENTS.proYearly, 0),
};

export function AsNewReader() {
  const [tier, setTier] = useState<Tier>("plus");
  const [plan, setPlan] = useState<Plan>("yearly");
  const [note, setNote] = useState<Note | null>(null);
  const say = () => setNote("test");
  const turn = (next: Tier) => {
    setTier(next);
    setNote(null);
  };
  return (
    <PaywallReadyView tier={tier} onTier={turn} offers={OFFERS[tier]} selected={plan} onSelect={setPlan} plusOwned={false} busy={null} note={note} onSubscribe={say} onRestore={say} onManage={say} />
  );
}
