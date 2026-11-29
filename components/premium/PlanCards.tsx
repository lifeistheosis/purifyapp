"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { T } from "@/components/i18n/T";
import { PlanUpgradeCta } from "@/components/premium/PlanStatus";
import { PlusTrialLine } from "@/components/premium/PlanWords";
import { FeatureTile, PREMIUM_CHIP, PlusCheck, premiumCardBg } from "@/components/premium/PremiumUI";
import { CARD, CARD_BG } from "@/components/ui/Graphite";
import { SegmentedSwitch } from "@/components/ui/SegmentedSwitch";
import { cn } from "@/lib/cn";
import { PLAN_PRICE_CENTS } from "@/lib/premium/plans";
import { PLUS_ITEM_KEYS, freeKeys, planPrice } from "@/lib/premium/planWords";
import { PRO_SOLD_ROWS } from "@/lib/premium/plusRows";

/**
 * The three plans, redrawn for 2.0 (his calls of 2026-11-29: "Short cards +
 * compare"; docs/plans/v2.0/pricing-revamp.md). A Monthly or Yearly switch
 * above them, so each card says one price; then three cards of one build:
 * the name, its line, the price and what it is billed, the button under the
 * price, and its first reasons. On a computer the cards' parts stand level
 * across the three (a subgrid), so the prices and the buttons line up. The
 * every feature of its plan: Plus, the plan most readers take, stands wider
 * in the middle with its thirteen in two columns, so the three come out
 * close in height (his word, 2026-11-29: "ensure the plus shows all of its
 * features", then his pick "Plus wider, 2 columns").
 */

type Period = "monthly" | "yearly";

export function PlanCards() {
  const { t, locale } = useTranslate();
  const [period, setPeriod] = useState<Period>("monthly");
  const yearly = period === "yearly";
  const price = (monthly: number, year: number) => planPrice(yearly ? year : monthly, locale);
  const billed = t(yearly ? "plus.plan.billedYearly" : "plus.plan.billedMonthly");

  return (
    <>
      <div className="mx-auto mb-8 w-full max-w-[300px] md:mb-10">
        <SegmentedSwitch<Period>
          label={t("premium.plansHeading")}
          idBase="plan-period"
          selected={period}
          onSelect={setPeriod}
          items={[
            { id: "monthly", label: t("plus.plan.monthly") },
            { id: "yearly", label: t("plus.plan.yearly") },
          ]}
        />
      </div>

      <div
        role="tabpanel"
        id={`plan-period-panel-${period}`}
        aria-labelledby={`plan-period-tab-${period}`}
        data-plan-cards=""
        className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)_minmax(0,1fr)] lg:gap-y-0"
      >
        {/* Standard */}
        <PlanCard tone="plain">
          <PlanHead name={<T k="premium.standardName" />} />
          <PlanLine>
            <T k="premium.standardTagline" />
          </PlanLine>
          <PriceBlock amount={<T k="premium.standardPrice" />} sub={<T k="premium.standardPriceSub" />} />
          <div className="flex flex-col">
            <Link
              href="/prayers/today"
              className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-pill border border-paper/20 px-6 font-sans text-ui font-semibold text-paper/85 transition-colors hover:border-paper/40 hover:text-paper"
            >
              <T k="premium.standardCta" />
              <ArrowRight />
            </Link>
            <div className="mt-6">
              <CheckList keys={freeKeys()} />
            </div>
            {/* At the card's foot, and never closer than 24px to the last line above it. */}
            <div className="pt-6 lg:mt-auto">
              <p className="border-t border-paper/8 pt-4 font-sans text-caption text-paper/62">
                <T k="premium.freeFoot" />
              </p>
            </div>
          </div>
        </PlanCard>

        {/* Plus */}
        <PlanCard tone="plus" id="plus">
          <PlanHead name={<T k="plus.badge" />} badge={<T k="premium.plusBadge" />} />
          <PlanLine>
            <T k="premium.plusLede" />
          </PlanLine>
          <PriceBlock amount={price(PLAN_PRICE_CENTS.plusMonthly, PLAN_PRICE_CENTS.plusYearly)} sub={billed} />
          <div>
            <div className="[&>*]:w-full">
              <PlanUpgradeCta tier="plus" href="/pricing" label={<T k="premium.plusCta" />} />
            </div>
            {/* The yearly saving and the free days, said once, beside the way to take them: under the
                price they left the other cards' prices standing over an empty row on a computer. */}
            <p className="mt-3 text-center font-sans text-caption leading-relaxed text-paper/65">
              <PlusTrialLine />
            </p>
            <TileList columns={2} items={PLUS_ITEM_KEYS.map((k) => ({ id: k.id, title: k.title }))} />
          </div>
        </PlanCard>

        {/* Pro: its chip beside its name, as Plus's is. In the card's corner it kept the name from
            room it needed, and "Purify Pro" broke over two lines in the narrower card. */}
        <PlanCard tone="pro" id="pro">
          <PlanHead name={<T k="profile.badge.pro" />} badge={<T k="premium.proRibbon" />} />
          <PlanLine>
            <T k="premium.proLede" />
          </PlanLine>
          <PriceBlock amount={price(PLAN_PRICE_CENTS.proMonthly, PLAN_PRICE_CENTS.proYearly)} sub={billed} />
          <div>
            <div className="[&>*]:w-full">
              {/* Pro routes to the pricing page, where the Pro web checkout (or the Play fallback) lives. */}
              <PlanUpgradeCta tier="pro" href="/pricing" label={<T k="premium.proCta" />} />
            </div>
            <TileList items={PRO_SOLD_ROWS.map((r) => ({ id: r.id, title: r.name, sub: r.body }))} />
          </div>
        </PlanCard>
      </div>
    </>
  );
}

/* ── A card's parts ────────────────────────────────────────────────── */

type Tone = "plain" | "plus" | "pro";

/**
 * Four parts, in this order: the name, its line, the price, and the button
 * with the reasons under it. On a computer each card is a subgrid of the row
 * of three, so the names, the lines, the prices and the buttons stand level;
 * each card's reasons follow its own button, with no gap kept for another's.
 */
function PlanCard({ tone, id, children }: { tone: Tone; id?: string; children: ReactNode }) {
  const level = "lg:row-span-4 lg:grid lg:grid-rows-subgrid lg:gap-y-0";
  if (tone === "plain") {
    return (
      <div id={id} data-plan-card="free" className={cn(CARD, level, "scroll-mt-24 hover:translate-y-0 md:p-7")} style={CARD_BG}>
        {children}
      </div>
    );
  }
  return (
    <div
      id={id}
      data-plan-card={tone}
      className={cn(
        "premium-plan-card dark-island relative flex scroll-mt-24 flex-col overflow-hidden rounded-[28px] p-6 ring-1 ring-inset shadow-[0_24px_60px_-24px_rgba(0,0,0,0.6)] md:p-7",
        level,
        tone === "pro" ? "ring-paper/25" : "ring-paper/[0.12]",
      )}
      style={premiumCardBg(tone === "pro" ? "full" : "soft")}
    >
      {children}
    </div>
  );
}

function PlanHead({ name, badge }: { name: ReactNode; badge?: ReactNode }) {
  return (
    <div className="flex flex-wrap content-start items-center gap-x-3 gap-y-2">
      <h3 className="text-title font-bold leading-tight text-paper">{name}</h3>
      {badge && <span className={PREMIUM_CHIP}>{badge}</span>}
    </div>
  );
}

function PlanLine({ children }: { children: ReactNode }) {
  return <p className="mt-2 font-sans text-ui leading-relaxed text-paper/70">{children}</p>;
}

function PriceBlock({ amount, sub }: { amount: ReactNode; sub: ReactNode }) {
  return (
    <p className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1" data-plan-price="">
      <span className="font-sans text-heading font-bold tracking-[-0.02em] tabular-nums text-paper">{amount}</span>
      <span className="font-sans text-ui text-paper/65">{sub}</span>
    </p>
  );
}

/** The free plan's reasons, a plain line each with a check. */
function CheckList({ keys }: { keys: string[] }) {
  return (
    <ul className="grid gap-3.5">
      {keys.map((key) => (
        <li key={key} className="flex gap-3">
          <PlusCheck size={15} className="mt-[3px]" />
          <span className="font-sans text-ui leading-snug text-paper/90">
            <T k={key} />
          </span>
        </li>
      ))}
    </ul>
  );
}

/**
 * A paid plan's features: each one's own mark and its name, and its line where
 * the plan has few (Pro's three). Plus's thirteen stand in two columns on a
 * computer, one on a phone.
 */
function TileList({ items, columns = 1 }: { items: { id: string; title: string; sub?: string }[]; columns?: 1 | 2 }) {
  return (
    <ul className={cn("mt-6 grid content-start gap-3", columns === 2 && "lg:grid-cols-2 lg:gap-x-5")} data-plan-features="">
      {items.map((item) => (
        <li key={item.id} className={cn("flex gap-3.5", item.sub ? "items-start" : "items-center")}>
          <FeatureTile id={item.id} />
          <span className="min-w-0">
            <span className="block font-sans text-ui font-semibold leading-snug text-paper">
              <T k={item.title} />
            </span>
            {item.sub ? (
              <span className="mt-0.5 block font-sans text-caption leading-[1.5] text-paper/65">
                <T k={item.sub} />
              </span>
            ) : null}
          </span>
        </li>
      ))}
    </ul>
  );
}

function ArrowRight() {
  return (
    <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </svg>
  );
}
