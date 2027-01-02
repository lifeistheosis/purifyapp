"use client";

// The website's /pricing, redrawn as the owner's R2 (his second round of 1.8,
// 2026-10-28: "add every single thing we left out"). Until then the website
// kept its own page, three plans side by side with the prices written into
// lib/premium/plans.ts, while the apps and the upgrade sheet had the paywall
// he locked on 2026-10-27 (boards/purify-master/variants/10b-paywall.png).
//
// Now it is the same screen as the apps' (components/billing/PlusPaywall.tsx,
// whose pieces it draws), drawn anew for the update notes' N72: Plus and Pro,
// what a reader gets, each part a tile that shows it, "Purify is kept by
// those it helps" under the library, what readers say in the stores, and the
// plans held at the bottom. What differs is who bills: RevenueCat Web
// Billing, backed by Stripe (lib/billing/revenuecatWeb.ts), so every figure
// is the website's own Stripe price as RevenueCat formats it (webOffer), the
// trial is the one its offering carries, and none is written in code.
//
// What the page always had, it keeps: Pro and the EIKON Box's terms under
// Pro (the switch, PRO_ROWS); the promise to the supporters before launch;
// Terms and Privacy; the way to manage a subscription, which the Terms name
// as the way to cancel one bought here; and, where the website cannot sell,
// the way to Google Play. Whatever the entitlement row says a reader already
// holds is never sold to them again, however it was bought (a legacy grant,
// Google Play, a gift), as /pricing's TierPurchaseOrStatus did.
//
// The name, the switch, the tiles and the reviews are drawn on the server, so
// the page reads whole before any script runs; only the bottom waits on the
// reader's account, in the room the plans will take.

import { countPricingBought } from "@/lib/analytics/moreCount";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import {
  FooterRow,
  LifeOwnedFoot,
  LifeUpgrade,
  PaywallFoot,
  PlusOwnedFoot,
  ProOwnedFoot,
  ReadyBottom,
  SignedOutFoot,
  TierScreen,
  WaitingFoot,
  type Note,
  type Tier,
} from "@/components/billing/PlusPaywall";
import { PREMIUM_CTA } from "@/components/premium/PremiumUI";
import { NO_OFFERS, firstPlan, type Plan, type PlusOffers } from "@/lib/billing/offers";
import {
  getWebPlusPackages,
  getWebProPackages,
  getWebVisitorPackages,
  isWebPlusActive,
  isWebProActive,
  purchaseWebPlus,
  webBillingAvailable,
  webManagementURL,
  webOffer,
  type WebPlusPackages,
} from "@/lib/billing/revenuecatWeb";
import { markAccountFrom } from "@/lib/analytics/moreCount";
import { cn } from "@/lib/cn";
import { emitEntitlementsChanged } from "@/lib/entitlements/refresh";
import { useGivenPlus } from "@/lib/entitlements/useGivenPlus";
import { usePremiumTier } from "@/lib/entitlements/usePremiumTier";
import { PLAY_STORE_URL } from "@/lib/site";
import { readLocalSessionUser } from "@/lib/supabase/localSession";
import { UPGRADE_CREDIT_CENTS, dollars, type LifetimeQuote } from "@/lib/premium/lifetime";

type Phase = "loading" | "signed-out" | "unavailable" | "ready" | "subscribed";

const NO_PACKAGES: WebPlusPackages = { monthly: null, yearly: null, offering: null };

/** A tier's two plans as the website's checkout offers them to this reader. */
function offersOf(pkgs: WebPlusPackages): PlusOffers {
  return { yearly: webOffer(pkgs.yearly, true), monthly: webOffer(pkgs.monthly, false) };
}

export function WebPaywall() {
  const { t } = useTranslate();
  const router = useRouter();
  // The entitlement row: what the reader holds however it was bought.
  const held = usePremiumTier();
  // Plus that was given and has an end (the free week): theirs for now, and the plans still to be had.
  const given = useGivenPlus(held === "plus");

  // Without the Web Billing key the website cannot sell, and says where to.
  const [phase, setPhase] = useState<Phase>(() => (webBillingAvailable() ? "loading" : "unavailable"));
  const [tier, setTier] = useState<Tier>("plus");
  const [userId, setUserId] = useState<string | null>(null);
  const [active, setActive] = useState<"none" | "plus">("none");
  const [plusPkgs, setPlusPkgs] = useState<WebPlusPackages>(NO_PACKAGES);
  const [proPkgs, setProPkgs] = useState<WebPlusPackages>(NO_PACKAGES);
  const [plusOffers, setPlusOffers] = useState<PlusOffers>(NO_OFFERS);
  const [proOffers, setProOffers] = useState<PlusOffers>(NO_OFFERS);
  const [selected, setSelected] = useState<Plan>("yearly");
  const [busy, setBusy] = useState<"buy" | null>(null);
  const [note, setNote] = useState<Note | null>(null);
  const [manageUrl, setManageUrl] = useState<string | null>(null);
  // Plus for life (2.0): the server's quote for this reader, the choice, and
  // the return from its checkout (/pricing?life=thanks).
  const [life, setLife] = useState<LifetimeQuote | null>(null);
  const [lifeOn, setLifeOn] = useState(false);
  const [thanks, setThanks] = useState(false);

  const load = useCallback(async () => {
    if (!webBillingAvailable()) {
      setPhase("unavailable");
      return;
    }
    try {
      // F-13: the signed-in reader from the local session, never a network
      // getUser(), which can hang on a jammed auth lock and strand the page.
      const user = readLocalSessionUser();
      if (!user) {
        // The price first, before any sign-in (2.1, the fifty, 41): the plans as the checkout offers
        // them, read for a visitor; signing in is asked when the reader chooses to join.
        const visitor = await getWebVisitorPackages();
        const plusV = offersOf(visitor.plus);
        const proV = offersOf(visitor.pro);
        setPlusOffers(plusV);
        setProOffers(proV);
        setSelected(firstPlan(plusV) ?? firstPlan(proV) ?? "yearly");
        setPhase("signed-out");
        return;
      }
      setUserId(user.id);
      if (await isWebProActive(user.id)) {
        setManageUrl(await webManagementURL(user.id));
        setPhase("subscribed");
        return;
      }
      const hasPlus = await isWebPlusActive(user.id);
      if (hasPlus) setManageUrl(await webManagementURL(user.id));
      setActive(hasPlus ? "plus" : "none");
      const [plus, pro] = await Promise.all([getWebPlusPackages(user.id), getWebProPackages(user.id)]);
      const plusO = offersOf(plus);
      const proO = offersOf(pro);
      setPlusPkgs(plus);
      setProPkgs(pro);
      setPlusOffers(plusO);
      setProOffers(proO);
      setSelected(firstPlan(plusO) ?? firstPlan(proO) ?? "yearly");
      // A Plus subscriber lands on the Pro tab: Plus is already theirs.
      if (hasPlus) setTier("pro");
      setPhase(firstPlan(plusO) || firstPlan(proO) || hasPlus ? "ready" : "unavailable");
    } catch (e) {
      // Any failure falls back to the way to the app, never a stuck screen.
      console.warn("[WebPaywall] load failed", e);
      setPhase("unavailable");
    }
  }, []);

  useEffect(() => {
    // Client-only billing bootstrap; state is set after awaits.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  // The quote, again for each reader who signs in. Just back from the
  // checkout, asked a few times more until the payment has landed.
  useEffect(() => {
    let alive = true;
    let tries = 0;
    let timer: number | undefined;
    const back = new URLSearchParams(window.location.search).get("life") === "thanks";
    const ask = async () => {
      try {
        const res = await fetch("/api/plus-life", { credentials: "same-origin", cache: "no-store" });
        const q = res.ok ? ((await res.json()) as LifetimeQuote) : null;
        if (!alive) return;
        setLife(q);
        setThanks(back);
        if (q?.owned) emitEntitlementsChanged();
        else if (back && tries < 6) {
          tries += 1;
          timer = window.setTimeout(ask, 2500);
        }
      } catch {
        // No quote: the choice is not shown, and nothing else changes.
      }
    };
    void ask();
    return () => {
      alive = false;
      if (timer) window.clearTimeout(timer);
    };
  }, [userId]);

  const onBuyLife = useCallback(async () => {
    if (busy) return;
    setBusy("buy");
    setNote(null);
    try {
      const res = await fetch("/api/plus-life/checkout", { method: "POST", credentials: "same-origin" });
      const body = (await res.json().catch(() => ({}))) as { url?: string };
      if (res.ok && body.url) {
        window.location.assign(body.url);
        return;
      }
      setNote("failed");
    } catch {
      setNote("failed");
    }
    setBusy(null);
  }, [busy]);

  // If the bootstrap hangs (a slow or unreachable web offering), the reader
  // is not left on the waiting bar: after a grace period, the way to the app.
  // A visitor not signed in still has the website's own way, the sign-in, as
  // the page gave before it read them the prices (2.1).
  useEffect(() => {
    if (phase !== "loading") return;
    const timer = window.setTimeout(() => {
      setPhase((p) => (p !== "loading" ? p : readLocalSessionUser() ? "unavailable" : "signed-out"));
    }, 8000);
    return () => window.clearTimeout(timer);
  }, [phase]);

  // The entitlement row is given a moment to answer before any plan is
  // shown, so a subscriber's first visit never offers what they hold (the
  // tier is remembered after it). Only a moment: a read that hangs never
  // holds the plans back for good.
  const [heldGrace, setHeldGrace] = useState(true);
  useEffect(() => {
    const timer = window.setTimeout(() => setHeldGrace(false), 3000);
    return () => window.clearTimeout(timer);
  }, []);

  const onTier = useCallback(
    (next: Tier) => {
      setTier(next);
      setNote(null);
      // Stay on the same plan across the switch when the other tier has it.
      const theirs = next === "pro" ? proOffers : plusOffers;
      if (!theirs[selected]) setSelected(firstPlan(theirs) ?? selected);
    },
    [proOffers, plusOffers, selected],
  );

  const onSubscribe = useCallback(async () => {
    const pkgs = tier === "pro" ? proPkgs : plusPkgs;
    // The plan the reader chose, and only that one.
    const pkg = selected === "yearly" ? pkgs.yearly : pkgs.monthly;
    if (!pkg || !userId || busy) return;
    setBusy("buy");
    setNote(null);
    try {
      const outcome = await purchaseWebPlus(userId, pkg);
      if (outcome === "active") {
        emitEntitlementsChanged();
        setManageUrl(await webManagementURL(userId));
        // Pro is proved by Pro itself, not by the Plus it includes.
        if (tier === "pro" && (await isWebProActive(userId))) setPhase("subscribed");
        else {
          // The pricing page's own purchases, which the sheet's count does not see (1.9).
          if (tier !== "pro") countPricingBought(selected === "yearly" ? "yearly" : "monthly");
          setActive("plus");
        }
      } else if (outcome === "error") {
        setNote("failed");
      }
      // "cancelled" is the reader changing their mind: the plans stay.
    } catch (e) {
      console.error("[WebPaywall] purchase failed", e);
      setNote("failed");
    } finally {
      setBusy(null);
    }
  }, [tier, proPkgs, plusPkgs, selected, userId, busy]);

  // The way to cancel a subscription bought here, as the Terms name it: the
  // checkout's own management page; anything bought elsewhere is managed from
  // the account.
  const onManage = useCallback(() => {
    if (manageUrl) window.open(manageUrl, "_blank", "noopener,noreferrer");
    else router.push("/account");
  }, [manageUrl, router]);

  const ownsPro = phase === "subscribed" || held === "pro";
  const ownsPlus = ownsPro || active === "plus" || (held === "plus" && !given);
  // Held, but not yet known whether it was given: neither "You have Plus" nor the plans, for a moment.
  const askingGiven = held === "plus" && given === undefined && active !== "plus";

  const lifeSold = life?.open && !life.owned ? life : null;
  const lifeDock = lifeSold ? { quote: lifeSold, on: lifeOn, onPick: setLifeOn, onBuy: () => void onBuyLife() } : undefined;

  let bottom: ReactNode;
  if (tier === "plus" && (life?.owned || thanks)) {
    bottom = <LifeOwnedFoot foundingNumber={life?.foundingNumber ?? null} waiting={!life?.owned} />;
  } else if (ownsPro) {
    bottom = <ProOwnedFoot onManage={onManage} />;
  } else if (tier === "plus" && ownsPlus && !askingGiven) {
    bottom = (
      <PlusOwnedFoot
        onManage={onManage}
        busy={busy}
        life={
          lifeSold ? (
            <LifeUpgrade
              youPay={dollars(lifeSold.youPay)}
              credit={lifeSold.credit ? dollars(UPGRADE_CREDIT_CENTS[lifeSold.credit]) : null}
              founding={lifeSold.foundingLeft > 0}
              busy={busy === "buy"}
              onBuy={() => void onBuyLife()}
            />
          ) : undefined
        }
      />
    );
  } else if (phase === "loading" || askingGiven || (phase === "ready" && held === "loading" && heldGrace)) {
    bottom = <WaitingFoot place="web" />;
  } else if (phase === "signed-out" && firstPlan(tier === "pro" ? proOffers : plusOffers)) {
    // The plans and their prices, and the button asks for the sign-in at the moment of buying.
    bottom = (
      <ReadyBottom
        place="web"
        tier={tier}
        offers={tier === "pro" ? proOffers : plusOffers}
        selected={selected}
        onSelect={setSelected}
        plusOwned={false}
        busy={busy}
        note={note}
        onSubscribe={() => {
          markAccountFrom("plus");
          router.push("/signin?next=/pricing");
        }}
        onManage={onManage}
      />
    );
  } else if (phase === "signed-out") {
    bottom = <SignedOutFoot place="web" />;
  } else if (phase === "unavailable") {
    // The website cannot sell here: Plus and Pro are bought in the app.
    bottom = (
      <PaywallFoot held>
        <a
          href={PLAY_STORE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(PREMIUM_CTA, "w-full")}
        >
          {t("plus.web.getOnPlay", { tier: t(tier === "pro" ? "profile.badge.pro" : "plus.sheet.title") })}
        </a>
        <FooterRow busy={busy} />
      </PaywallFoot>
    );
  } else {
    bottom = (
      <ReadyBottom
        place="web"
        tier={tier}
        offers={tier === "pro" ? proOffers : plusOffers}
        selected={selected}
        onSelect={setSelected}
        // On the Pro tab: Plus bought somewhere and billed, so the reader is
        // told to cancel it once Pro starts. A grant is never billed.
        plusOwned={active === "plus"}
        givenEndsOn={given}
        busy={busy}
        note={note}
        onSubscribe={onSubscribe}
        onManage={onManage}
        life={lifeDock}
      />
    );
  }

  // What the reader has opens as theirs: no lock, no minute, and the way to the real thing under it.
  const owned = ownsPro ? "pro" : (ownsPlus && !askingGiven) || life?.owned || thanks ? "plus" : null;
  return (
    <TierScreen tier={tier} onTier={onTier} place="web" owned={owned}>
      {bottom}
    </TierScreen>
  );
}
