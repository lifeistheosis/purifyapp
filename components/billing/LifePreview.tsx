"use client";

/**
 * Plus for life on the website's pricing page (app/admin/life-preview): the
 * drawing he says yes or no to, made of the paywall's own pieces (the plans
 * dock, the owned foot) on sample quotes. Nothing is read, bought or stored.
 * docs/plans/v2.0/founding-lifetime.md.
 */

import { useState } from "react";

import { PlansDock } from "@/components/billing/KeptPaywall";
import { LifeOwnedFoot, LifeUpgrade, PaywallScreen, PlusOwnedFoot } from "@/components/billing/PlusPaywall";
import type { Plan, PlusOffers } from "@/lib/billing/offers";
import { quoteFor, type LifetimeQuote } from "@/lib/premium/lifetime";

const OFFERS: PlusOffers = {
  yearly: { price: "$71.99", amount: 71.99, perMonth: "$6.00", trial: { unit: "day", count: 7 } },
  monthly: { price: "$9.99", amount: 9.99, perMonth: null, trial: null },
};

const FOUNDING = quoteFor({ open: true, foundingLeft: 12, credit: null, owned: false, foundingNumber: null });
const AFTER = quoteFor({ open: true, foundingLeft: 0, credit: "plus", owned: false, foundingNumber: null });

function Frame({ id, label, children }: { id: string; label: string; children: React.ReactNode }) {
  return (
    <section data-frame={id} className="mx-auto w-full max-w-[412px]">
      <p className="px-5 pb-2 pt-8 font-sans text-[12px] font-semibold text-paper/65">{label}</p>
      <PaywallScreen>{children}</PaywallScreen>
    </section>
  );
}

function Dock({ quote, start }: { quote: LifetimeQuote; start: boolean }) {
  const [plan, setPlan] = useState<Plan>("yearly");
  const [on, setOn] = useState(start);
  return (
    <PlansDock
      className="mt-6 pb-2"
      offers={OFFERS}
      plan={plan}
      onPlan={setPlan}
      place="web"
      busy={null}
      onBuy={() => undefined}
      life={{ quote, on, onPick: setOn, onBuy: () => undefined }}
    />
  );
}

export function LifePreview() {
  return (
    <div className="dark-island min-h-dvh bg-night pb-16">
      <Frame id="founding" label="1. For life, while founding places are left">
        <Dock quote={FOUNDING} start />
      </Frame>
      <Frame id="after" label="2. After the twentieth, with a Plus member's credit">
        <Dock quote={AFTER} start />
      </Frame>
      <Frame id="yearly" label="3. Yearly chosen: the plans as they are, a third choice beside them">
        <Dock quote={FOUNDING} start={false} />
      </Frame>
      <Frame id="member" label="4. A Plus member on the website">
        <PlusOwnedFoot
          onManage={() => undefined}
          busy={null}
          life={<LifeUpgrade youPay="$289" credit="$10" founding={false} busy={false} onBuy={() => undefined} />}
        />
      </Frame>
      <Frame id="owned" label="5. Bought: a Founding Member">
        <LifeOwnedFoot foundingNumber={7} />
      </Frame>
    </div>
  );
}
