"use client";

import Link from "next/link";
import { cn } from "@/lib/cn";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { usePremiumTier } from "@/lib/entitlements/usePremiumTier";
import { useUpgradeModal } from "@/components/billing/UpgradeModal";

/**
 * The Plus pill in the phone tab bar (MobileHeader), on all five tabs and
 * always in the same place: on the right, just before search and the bell.
 *
 * One name for the subscription since 1.8 (note 71, refinement 3, which the
 * owner accepted with his pick A of r3-25): selling, the pill says Plus
 * (nav.premium), where it said Premium beside the Plus and Pro of everything
 * else; held, the plan's own name. It is the subscription's one door on the
 * You tab, where a "Purify Premium" row went to the same place.
 *
 * The word alone, at one size. It carried a gold star before the word until
 * 1.7; the owner called the star a vibe-coded symbol (2026-10-16), and the
 * pill sat on the left on Today and on the right everywhere else. Selling,
 * it is silver since 1.8, the owner's pick of 2026-10-27 (round 6, B,
 * "Silver", no gold): the word in the page's ink inside a cool metal edge,
 * with a soft sheen, and a still white glow from his word of 2026-10-28,
 * "just use a glowly white" (.premium-pill in globals.css). It was the word
 * in gold inside a gold hairline, with a breathing gold halo. Once the
 * reader holds Plus or Pro it is that plan's name alone ("Plus", "Pro") in
 * a quiet graphite pill that opens their plan; the longer "Plus Activated"
 * is what it says to a screen reader, and stays the label of the computer's
 * header button (PremiumNavCta).
 *
 * The pill paints 36px tall inside a 44px button, so the touch target meets
 * the 44px floor without a taller pill, and needs no .hit-44.
 *
 * Selling, a tap opens the upgrade sheet, so a reader is never taken out of
 * what they were reading. The link stays for a reader who already holds a
 * plan (their plan, not a pitch) and for a mount with no UpgradeModalProvider
 * above it: /pricing, the one Plus page, the store's paywall in the apps and
 * the website's own (2.1, his yes of 2026-12-14 to the minimalist batch, 7;
 * the website's led to the older /premium showcase until then).
 */
/**
 * `quiet` on the tabs for reading and prayer, the Bible and Prayers (2.1, the
 * fifty, 42, his yes of 2026-12-14): the selling pill there is the held one's
 * graphite, with no silver and no glow, in the same place, so the bar is the
 * same on every tab and the page under it is the thing lit. Today, Discover
 * and You keep the silver.
 */
export function MobilePremiumButton({ quiet = false }: { quiet?: boolean } = {}) {
  const { t } = useTranslate();
  const tier = usePremiumTier();
  const upgrade = useUpgradeModal();
  const activated = tier === "plus" || tier === "pro";
  const word = tier === "pro" ? t("nav.proPill") : tier === "plus" ? t("nav.plusPill") : t("nav.premium");
  const said = tier === "pro" ? t("nav.proActivated") : tier === "plus" ? t("nav.plusActivated") : t("nav.premium");

  const box = "group inline-flex h-11 shrink-0 items-center";
  // A size larger since 1.7.2 (the owner, 2026-10-19), and its word a size
  // larger only from 380px: on a 360px phone the larger word left the tab's
  // name too little room (the Filipino "Mga Panalangin" then; since
  // 2026-11-10 the longest is Arabic's Bible, "الكتاب المقدس", which the
  // export walk holds whole).
  const pill = (
    <span
      // The graphite, held or quiet, stands on a plate over a page's picture
      // as search and the bell do (app/globals.css, "the bar over the
      // picture"). The quiet one stood bare there until Gate 2.1-1's finding
      // 2: its word read 3.56:1 on Candlelight over the Pantocrator.
      data-pill-plate={activated || quiet ? "" : undefined}
      className={cn(
        "inline-flex h-9 items-center whitespace-nowrap rounded-pill px-3 font-sans text-caption font-semibold min-[380px]:px-3.5 min-[380px]:text-ui transition-[background,border-color,color] duration-150 motion-reduce:transition-none",
        activated || quiet
          ? "border border-paper/15 bg-paper/[0.05] text-paper/90 group-hover:border-paper/30 group-hover:bg-paper/10"
          : "premium-pill",
      )}
    >
      {word}
    </span>
  );

  if (!activated && upgrade.available) {
    return (
      <button type="button" onClick={() => upgrade.open("general")} aria-label={said} className={box}>
        {pill}
      </button>
    );
  }

  return (
    <Link href={activated ? "/plan" : "/pricing"} aria-label={said} className={box}>
      {pill}
    </Link>
  );
}
