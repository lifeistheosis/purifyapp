"use client";

// Current-plan recognition for the /premium surface (and, until the owner's
// second round of 1.8 redrew /pricing as R2, for /pricing too: what a reader
// holds is now read there by components/billing/WebPaywall.tsx). Reads the
// signed-in user's REAL entitlement tier (getClientPremiumTier, straight off
// the entitlements row — not the enforcement-gated getClientEntitlements, so a
// comped or paid subscriber is recognized even pre-launch). Renders nothing
// for free / signed-out users, so the marketing pages are unchanged for them.

import Link from "next/link";
import { usePremiumTier } from "@/lib/entitlements/usePremiumTier";
import { coversTier, ownedLabel } from "@/lib/premium/coverage";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { PlusCheck, PREMIUM_CTA } from "@/components/premium/PremiumUI";
import { cn } from "@/lib/cn";

/** "You're on Purify Pro/Plus", first on the page of the three plans, with the way to manage it. */
export function CurrentPlanBanner() {
  const { t } = useTranslate();
  const tier = usePremiumTier();
  if (tier !== "plus" && tier !== "pro") return null;
  const name = tier === "pro" ? "Purify Pro" : "Purify Plus";
  return (
    <div className="px-5 pt-5 md:px-8">
      <div className="ui-card mx-auto flex max-w-[1120px] flex-wrap items-center justify-between gap-3">
        <span className="ui-text flex items-center gap-2.5 font-semibold">
          <PlusCheck />
          {t("ui.youReOn")} {name}
        </span>
        <Link
          href="/account"
          className="ui-quiet"
        >
          {t("ui.manageX")}
        </Link>
      </div>
    </div>
  );
}

/**
 * A tier CTA that flips to an "active" state when the signed-in user already
 * holds that tier (or Pro, which covers Plus). Server pages pass the upsell
 * target + label; the active label reads the real entitlement.
 */
export function PlanUpgradeCta({
  tier,
  href,
  label,
}: {
  tier: "plus" | "pro";
  href: string;
  /** Its words: a catalog island on the Plus page (<T>). */
  label: React.ReactNode;
}) {
  const { t } = useTranslate();
  const userTier = usePremiumTier();
  const covered = coversTier(userTier, tier);

  if (covered) {
    const activeLabel = t(ownedLabel(userTier, tier));
    return (
      <span className="ui-quiet mt-6 min-h-[52px]">
        <PlusCheck />
        {activeLabel}
      </span>
    );
  }

  // Each plan card has one action, and it is the gold one.
  return (
    <Link href={href} className={cn(PREMIUM_CTA, "mt-6")}>
      {label}
      <ArrowRight />
    </Link>
  );
}

function ArrowRight() {
  return (
    <svg
      width={16}
      height={16}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </svg>
  );
}
