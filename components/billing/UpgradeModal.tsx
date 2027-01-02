"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { DockNote, KEEP_IN_DOCK, KEEP_IN_LIST, KeptCard, PlansDock, PlusReviews, StaysFree } from "@/components/billing/KeptPaywall";
import { PlusParts } from "@/components/billing/PlusParts";
import { PlusTryHead, PlusTryPage, TRY_PREVIEW_IDS, moveFromTry, moveToTry, readTryScreen, useTryRows, type PlusTry } from "@/components/billing/PlusTry";
import { PREMIUM_CTA } from "@/components/premium/PremiumUI";
import { Check } from "@/components/ui/icons/Check";
import { useDesktopApp } from "@/lib/desktop/useDesktopApp";
import { PLUS_PLACES } from "@/lib/premium/plusPlaces";
import { PLUS_ROWS, rowsHere } from "@/lib/premium/plusRows";
import { useSheetParts } from "@/lib/premium/sheetParts";
import { beginTry, endTrySound } from "@/lib/premium/plusTrySound";
import { countBought, countLock } from "@/lib/analytics/lockCount";
import { countPlusStep } from "@/lib/analytics/moreCount";
import { armHere, exposed, reached } from "@/lib/ab/device";
import { PLUS_SHEET_ORDER } from "@/lib/ab/tests";
import { Sheet } from "@/components/ui/Sheet";
import { cn } from "@/lib/cn";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { readLocalSessionUser } from "@/lib/supabase/localSession";
import { emitEntitlementsChanged } from "@/lib/entitlements/refresh";
import { useIsNative } from "@/lib/platform/native";
import { HOLD_MS } from "@/lib/ui/inPageMove";
import { useLargeLetters } from "@/lib/ui/largeLetters";
import { firstPlan, type Plan, type PlusOffers } from "@/lib/billing/offers";
import {
  billingAvailable,
  freeTrialPeriod,
  getPlusPackages,
  initBilling,
  nativeOffer,
  purchase,
  restore,
} from "@/lib/billing/revenuecat";
import {
  getWebPlusPackages,
  purchaseWebPlus,
  webBillingAvailable,
  webOffer,
} from "@/lib/billing/revenuecatWeb";

/**
 * The one upgrade surface that comes to the reader, rather than waiting to be
 * found.
 *
 * WHY IT EXISTS. Every Plus ask in the app before this was a place you had to
 * already be going: /pricing, /premium, or an inline card standing where a
 * feature would have been. A reader who tapped a locked palette was pushed out
 * of the reader and onto a pricing page, losing their place, and the page then
 * sold them the whole tier rather than the one thing they had just reached for.
 *
 * WHAT IT IS NOT. It is not an interruption. It opens only when a reader taps
 * something locked, or the Premium button, or immediately after a purchase
 * completes. Nothing here fires on a timer, on a page load, or on a scroll
 * depth, and there is no countdown, no scarcity, and no subscriber count. Those
 * would each need a fact the product does not have, and inventing one is a lie
 * told to somebody about to pay.
 *
 * WHY IT DOES NOT REIMPLEMENT CHECKOUT. /pricing carries a five-phase state
 * machine: signed out, unavailable, already subscribed, ready, and the Pro
 * cross-sell, plus restore and the manage-subscription link. Copying that here
 * would be a second source of truth for money, and this repo already has the
 * scar: PlusPaywall.tsx:526 imports PREMIUM_PLAN_EN directly and so bypasses
 * both the locale switch and the withdrawn-feature filter, which is how
 * /pricing advertised a 404ing feature in production on 2026-08-26.
 *
 * So this modal buys ONLY the happy path it can see for itself: signed in,
 * billing available, a package loaded, one product (Plus, in the plan the
 * reader picks). Every other state hands off to /pricing through the
 * secondary link, which is the real route and stays the real route
 * (lib/platform/useAndroidBack.ts:13 depends on that). Restoring a purchase
 * is the one thing it adds (1.8): the store's own answer, lit here.
 *
 * PRICE. Read from the store at open time, never from a literal. lib/premium/
 * plans.ts, the Terms of Service, the Play listing and the patch notes
 * currently disagree about what Plus costs, and docs/brand/voice.md:15 says
 * that when sources disagree you write no price at all. A store-supplied price
 * cannot disagree with the store.
 *
 * DRAWN anew for the update notes' N72 (his words, 2026-12-31: "a revamped
 * purify plus paywall page"), from the pieces the page at /pricing is made
 * of (components/billing/KeptPaywall.tsx): every part of Plus a tile that
 * shows it, the one the lock was for first and wide, in the words this sheet
 * always had for it (its headline, its body, what stays free), then why Plus
 * exists under our picture of the library, what readers say, and the plans
 * held at the bottom: Yearly and Monthly side by side, each with the price it
 * bills, the trial when the store grants it, the button, the small print,
 * Restore purchases (the apps), Terms and Privacy. The plan a reader picks is
 * the one bought. The order he locked as R2 on 2026-10-27 had the library
 * first and the features as rows under it. The sheet's own close, a tap
 * outside it, a pull down and Back all still close it.
 *
 * The owner's second round (2026-10-28, "add every single thing we left
 * out"): the button says "Start 7 days free" when the store grants this
 * reader a trial, in the trial's own length, and "Join Plus" when it does
 * not; the small print says the plan renews automatically until cancelled;
 * and two or three of the stores' own reviews, word for word, stand between
 * the features and the plans.
 *
 * Try each feature (r3-07, his pick A, 2026-10-30): a tap on a tile grows it
 * into that feature's own screen for a moment (components/billing/PlusTry.tsx),
 * the sheet's title bar the way back, Next on to the following feature, the
 * plans still held at the foot. A preview shows and never grants:
 * entitlements are the server's alone.
 */

/** Which lock the reader just met. Chooses which feature leads the sheet, lit, and its words; nothing else. */
export type UpgradeFeature =
  | "florilegium"
  | "palettes"
  | "history"
  | "sync"
  | "crossrefs"
  | "wordstudy"
  | "journal"
  | "plans"
  // The Community profile's Plus cosmetics: frames, effects, theme, banner.
  | "profile"
  // Remember a verse (1.7): the saved verses brought back until known.
  | "remember"
  // Ambience under the reading (1.7).
  | "ambience"
  // A book's readings saved on the phone to listen offline (1.8).
  | "offline"
  // Compare, a verse in each Bible the app may show (1.9, rec 85).
  | "compare"
  | "general";

/** `overPlayer`: the lock was met inside Now Playing or a sheet over it (the
 *  ambience sheet, 1.7), so the upgrade sheet stands over the player too. */
type OpenOptions = {
  overPlayer?: boolean;
  /** Open straight on the feature's own Try it (the one card that introduces Plus, lib/onboarding/plusIntro.ts). */
  tryNow?: boolean;
};

type Ctx = { open: (feature: UpgradeFeature, opts?: OpenOptions) => void; available: boolean };

const UpgradeModalContext = createContext<Ctx | null>(null);

/**
 * Open the modal from any gate.
 *
 * Degrades rather than throwing when no provider is above it: the marketing
 * shell (app/page.tsx -> AppNav) renders PremiumNavCta outside the (app) group
 * where the provider is mounted, and a nav button that throws is worse than a
 * nav button that navigates.
 */
export function useUpgradeModal(): Ctx {
  const ctx = useContext(UpgradeModalContext);
  const router = useRouter();
  return useMemo(
    () =>
      ctx ?? {
        available: false,
        // A ROUTER PUSH, never `window.location.href`. The Android export is
        // trailingSlash:true, so the bundled file is /pricing/index.html; a raw
        // assignment to the bare string is unresolvable in the Capacitor shell,
        // which falls back to the root document and dumps the reader on Today.
        // Reported by a member on 2026-07-31.
        open: () => router.push("/pricing"),
      },
    [ctx, router],
  );
}

/**
 * Whether this device's version of the sheet opens on the tapped feature
 * working (lib/ab/tests.ts, PLUS_SHEET_ORDER). The device is said to be shown
 * its version here, as the sheet opens from a lock: the last moment both
 * versions are the same tap. False while the test is shut, which is how it
 * ships; in Testers mode it is the version an admin picked.
 */
function sheetOpensWorking(): boolean {
  const here = armHere("plus");
  exposed("plus");
  return here?.test.id === PLUS_SHEET_ORDER.id && here.arm === "working";
}

/** `notFound`: a restore that found no subscription. Both it and `failed` leave the buttons live. */
type Phase = "pitch" | "buying" | "restoring" | "active" | "failed" | "notFound";

export function UpgradeModalProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [feature, setFeature] = useState<UpgradeFeature | null>(null);
  const [overPlayer, setOverPlayer] = useState(false);
  const [phase, setPhase] = useState<Phase>("pitch");
  // What the store offers this reader, as it answered on open. Null until it
  // has, and while it is null no price is shown at all.
  const [offers, setOffers] = useState<PlusOffers | null>(null);
  const [plan, setPlan] = useState<Plan>("yearly");
  const [canBuyHere, setCanBuyHere] = useState(false);
  // The apps' store can look for a subscription bought before (a new phone, a
  // reinstall) once RevenueCat knows who is asking.
  const [canRestore, setCanRestore] = useState(false);
  // Which open the store's answer belongs to, so a slow answer to a sheet
  // already closed and opened again cannot land in the new one.
  const openSeq = useRef(0);
  const isNative = useIsNative();
  // The feature being tried in the sheet (r3-07 A, components/billing/
  // PlusTry.tsx), by its row's id, or null for the list.
  const [trying, setTrying] = useState<string | null>(null);

  const close = useCallback(() => {
    setFeature(null);
    // A preview's sound goes with the sheet; the preview itself is left
    // until the next open, so the sheet does not change as it slides away.
    endTrySound();
    // Left until the next open so the exit animation does not show the pitch
    // flashing back in behind a fading confirmation.
    setPhase("pitch");
  }, []);

  const tryFeature = useCallback(
    (id: string, from?: HTMLElement | null) => {
      // A feature's Try it opened, with the lock the sheet opened on (1.9, lib/analytics/moreCounting.ts).
      countPlusStep(feature ?? "general", "tried");
      // In the tap itself, so a sound may start; its screen is read before the tile grows into it (HOLD_MS at the most).
      beginTry(id);
      void Promise.race([readTryScreen(id), new Promise((resolve) => setTimeout(resolve, HOLD_MS))]).then(() => moveToTry(from, () => setTrying(id)));
    },
    [feature],
  );

  const leaveTry = useCallback(() => {
    endTrySound();
    setTrying(null);
  }, []);

  const open = useCallback((next: UpgradeFeature, opts?: OpenOptions) => {
    const seq = ++openSeq.current;
    // Which lock was met, kept to the day with no reader in it (1.9,
    // lib/analytics/lockCounting.ts).
    countLock(next);
    setFeature(next);
    setOverPlayer(Boolean(opts?.overPlayer));
    setPhase("pitch");
    endTrySound();
    // The lock's own feature, where it has one that can be shown working.
    const row = PLUS_ROWS.find((r) => r.feature === next);
    const own = row && TRY_PREVIEW_IDS.includes(row.id) ? row : null;
    if (own && opts?.tryNow) {
      // Straight to the feature's own screen where the reader asked to try
      // it; the list and the plans are one tap back, as from any Try it.
      countPlusStep(next, "tried");
      beginTry(own.id);
      setTrying(own.id);
    } else if (own && sheetOpensWorking()) {
      // The sheet's order under test (lib/ab/tests.ts, PLUS_SHEET_ORDER): this
      // device's version opens on the tapped feature working. Not counted as
      // a Try it opened, which is a reader's own tap.
      beginTry(own.id);
      setTrying(own.id);
    } else setTrying(null);
    setOffers(null);
    setPlan("yearly");
    setCanBuyHere(false);
    setCanRestore(false);

    // Prices and purchasability are resolved lazily, on open. Doing it at
    // mount would initialise RevenueCat on every page in the app for the large
    // majority of readers who never tap any of this.
    void (async () => {
      try {
        const user = readLocalSessionUser();
        if (!user) return;
        if (billingAvailable()) {
          if (!(await initBilling(user.id))) return;
          if (seq !== openSeq.current) return;
          setCanRestore(true);
          const pkgs = await getPlusPackages();
          // The store's own word on each trial, for this reader. Never throws.
          const [yearlyTrial, monthlyTrial] = await Promise.all([
            freeTrialPeriod(pkgs.yearly),
            freeTrialPeriod(pkgs.monthly),
          ]);
          const found: PlusOffers = {
            yearly: nativeOffer(pkgs.yearly, yearlyTrial, true),
            monthly: nativeOffer(pkgs.monthly, monthlyTrial, false),
          };
          const first = firstPlan(found);
          if (!first || seq !== openSeq.current) return;
          setOffers(found);
          setPlan(first);
          setCanBuyHere(true);
          return;
        }
        if (webBillingAvailable()) {
          // getWebPlusPackages configures the SDK and binds it to the uid.
          const pkgs = await getWebPlusPackages(user.id);
          const found: PlusOffers = {
            yearly: webOffer(pkgs.yearly, true),
            monthly: webOffer(pkgs.monthly, false),
          };
          const first = firstPlan(found);
          if (!first || seq !== openSeq.current) return;
          setOffers(found);
          setPlan(first);
          setCanBuyHere(true);
        }
      } catch (e) {
        // Silent: the modal still sells, it just sends them to /pricing.
        console.warn("[UpgradeModal] price lookup failed", e);
      }
    })();
  }, []);

  const ctx = useMemo<Ctx>(() => ({ open, available: true }), [open]);

  // The provider lives in the layout, so the sheet outlives a client-side route
  // change: open it, tap a tab bar item, and it rides along on top of a page it
  // has nothing to do with. Closing on pathname change is the whole fix.
  const pathname = usePathname();
  const firstPath = useRef(pathname);
  useEffect(() => {
    if (pathname === firstPath.current) return;
    firstPath.current = pathname;
    setFeature(null);
    endTrySound();
  }, [pathname]);

  const buy = useCallback(async () => {
    // The button to subscribe, tapped: the step before a purchase (1.9).
    countPlusStep(feature ?? "general", "pay");
    reached("plus_pay");
    setPhase("buying");
    try {
      const user = readLocalSessionUser();
      if (!user) {
        setPhase("failed");
        return;
      }
      if (billingAvailable()) {
        const pkgs = await getPlusPackages();
        // The plan the reader chose in the dock, and only that one.
        const pkg = plan === "yearly" ? pkgs.yearly : pkgs.monthly;
        if (!pkg) {
          setPhase("failed");
          return;
        }
        const outcome = await purchase(pkg, "plus");
        // Every consumer resolved its entitlement once, on mount, and would
        // otherwise still be showing a lock behind this sheet.
        if (outcome === "active") {
          emitEntitlementsChanged();
          // The lock this sheet opened on led to a purchase (lib/analytics/lockCounting.ts).
          countBought(feature ?? "general", plan);
        }
        // "cancelled" is the reader changing their mind, not an error. Putting
        // them back on the pitch is the honest response to it.
        setPhase(
          outcome === "active"
            ? "active"
            : outcome === "cancelled"
              ? "pitch"
              : "failed",
        );
        return;
      }
      const pkgs = await getWebPlusPackages(user.id);
      const pkg = plan === "yearly" ? pkgs.yearly : pkgs.monthly;
      if (!pkg) {
        setPhase("failed");
        return;
      }
      const outcome = await purchaseWebPlus(user.id, pkg);
      if (outcome === "active") {
        emitEntitlementsChanged();
        countBought(feature ?? "general", plan);
      }
      setPhase(
        outcome === "active"
          ? "active"
          : outcome === "cancelled"
            ? "pitch"
            : "failed",
      );
    } catch (e) {
      console.error("[UpgradeModal] purchase failed", e);
      setPhase("failed");
    }
  }, [plan, feature]);

  // Restore purchases (the apps): a subscription bought before, on another
  // phone or before a reinstall, found by the store and lit here. What it
  // finds is the store's answer, so a restore is never a purchase.
  const restorePurchases = useCallback(async () => {
    setPhase("restoring");
    try {
      if (await restore()) {
        emitEntitlementsChanged();
        setPhase("active");
      } else {
        setPhase("notFound");
      }
    } catch (e) {
      console.error("[UpgradeModal] restore failed", e);
      setPhase("notFound");
    }
  }, []);

  return (
    <UpgradeModalContext.Provider value={ctx}>
      {children}
      <UpgradeSheet
        feature={feature}
        overPlayer={overPlayer}
        phase={phase}
        offers={offers}
        plan={plan}
        onPlan={setPlan}
        canBuyHere={canBuyHere}
        canRestore={isNative && canRestore}
        isNative={isNative}
        onBuy={buy}
        onRestore={restorePurchases}
        onClose={close}
        trying={trying}
        onTry={tryFeature}
        onLeaveTry={leaveTry}
      />
    </UpgradeModalContext.Provider>
  );
}

/**
 * The sheet itself: what a reader gets, each part a tile that shows it, the one this lock was for first; why Plus exists;
 * what readers say in the stores; and the plans and the action held at the bottom of the sheet while the rest scrolls under
 * them (components/billing/KeptPaywall.tsx). The sheet's own title bar names Purify Plus and closes it. No gold, and the
 * only stars are the reviewers'.
 */
function UpgradeSheet({
  feature,
  overPlayer,
  phase,
  offers,
  plan,
  onPlan,
  canBuyHere,
  canRestore,
  isNative,
  onBuy,
  onRestore,
  onClose,
  trying,
  onTry,
  onLeaveTry,
}: {
  feature: UpgradeFeature | null;
  overPlayer: boolean;
  phase: Phase;
  offers: PlusOffers | null;
  plan: Plan;
  onPlan: (p: Plan) => void;
  canBuyHere: boolean;
  canRestore: boolean;
  isNative: boolean;
  onBuy: () => void;
  onRestore: () => void;
  onClose: () => void;
  /** The feature being tried, by its row's id (r3-07 A). */
  trying: string | null;
  onTry: PlusTry["start"];
  onLeaveTry: () => void;
}) {
  const { t } = useTranslate();
  const done = phase === "active";
  const list = useRef<HTMLDivElement>(null);
  const large = useLargeLetters();
  const desktopApp = useDesktopApp();
  // The first screen's parts at the tap, the rest once the sheet has risen
  // (build 103 note 3: the whole sheet drawn in the tap held it still).
  const partsTotal = rowsHere(PLUS_ROWS, { desktopApp }).length;
  const parts = useSheetParts(feature !== null && !done, partsTotal);
  const allParts = parts >= partsTotal;
  const tryer = useTryRows(feature, done ? null : trying, onTry, () => moveFromTry(list, trying, onLeaveTry));

  return (
    <Sheet
      open={feature !== null}
      onClose={onClose}
      title={t("plus.sheet.title")}
      desktop
      openFull
      layer={overPlayer ? "over-player" : undefined}
      // A feature tried: the sheet's title bar becomes the preview's, the way
      // back to the list beside the feature's name, and the sheet may rise to
      // the top of the screen (r3-07 A: "the sheet rises to the top").
      header={tryer.row ? <PlusTryHead name={t(tryer.row.name)} onBack={tryer.back} onClose={onClose} /> : undefined}
      // On a computer (2.0; his word of 2026-11-29: "lets add a custom bigger optimized paywall
      // design for desktop"; docs/plans/v2.0/paywall-desktop.md) the paywall is wide, in two
      // columns: why and the plans held on the left, the features and the reviews on the right,
      // scrolling on their own. Centred in the screen. A phone keeps the sheet as it was.
      panelClassName={cn(
        // What is held at the sheet's foot stands on the same ground down to the glass, under the home bar too. It reaches a
        // point up behind the foot: where the sheet's height is no whole number of the screen's dots, the parts were seen between
        // the two as a hairline. From lg the plans stand in a column of their own, and nothing is held at the foot.
        !large &&
          "before:pointer-events-none before:absolute before:inset-x-0 before:bottom-0 before:h-[calc(env(safe-area-inset-bottom,0px)+1px)] before:bg-card [--sheet-ground:var(--card)] [@media(max-height:600px)]:before:hidden lg:before:hidden",
        // From a tablet's width it is a card with round corners, and what is held at its foot keeps inside them.
        "md:overflow-hidden",
        !done && "lg:max-w-[1000px] lg:h-[min(700px,calc(100%-3rem))] lg:max-h-none lg:bottom-[max(1.5rem,calc(50%-350px))]",
        tryer.row && "max-h-[calc(100dvh-env(safe-area-inset-top,0px)-0.75rem)]",
      )}
      // No padding under the body: the plans stand on its bottom edge.
      bodyClassName={
        done
          ? "px-5 !pb-0 pt-1"
          : "px-5 pt-1 !pb-0 lg:grid lg:grid-cols-[minmax(0,400px)_minmax(0,1fr)] lg:grid-rows-[minmax(0,1fr)_auto] lg:gap-x-8 lg:overflow-hidden lg:px-6 lg:!pb-5"
      }
    >
      {done ? (
        <>
          {/* A finish is a moment of its own (.claude/rules/design.md): the check draws itself, and then everything that was
              just opened stands as the same tiles, each now a door to the real thing, so nobody pays and forgets what for
              (2026-09-30). */}
          <div className="flex flex-col items-center pt-3 text-center">
            <span aria-hidden className="grid size-[72px] place-items-center rounded-full bg-accent text-on">
              <Check size={38} strokeWidth={2.4} className="check-draw finish-draw" />
            </span>
            <h2 className="mt-5 text-balance text-[28px] leading-[1.15] text-ink">{t("plus.active.title")}</h2>
            <p className="ui-text mt-2 text-balance text-quiet">{t("plus.active.body")}</p>
          </div>
          <h3 className="ui-heading mt-8">{t("plus.active.unlocked")}</h3>
          <PlusParts hrefFor={(id) => PLUS_PLACES[id]} onLeave={onClose} className="mt-3" />
          <div className="sticky bottom-0 -mx-5 mt-5 border-t border-line bg-card px-5 pb-4 pt-4">
            <button type="button" onClick={onClose} className={cn(PREMIUM_CTA, "w-full")}>
              {t("plus.active.back")}
            </button>
          </div>
        </>
      ) : (
        // `data-plus-trying`: a part is open, so the plans step back (KeptPaywall, DockFrame).
        <div className="contents" data-plus-trying={tryer.row ? "" : undefined}>
          {/* Why Plus exists, in his words, under our picture of the library. On a computer it holds the left above the
              plans, a feature tried too; on a phone it follows the parts. */}
          <KeptCard fills className="hidden lg:col-start-1 lg:row-start-1 lg:flex" />
          {/* The right on a computer, scrolling on its own; on a phone, the sheet's own flow. */}
          <div className="scrollbar-panel lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:min-h-0 lg:overflow-y-auto lg:overscroll-contain lg:pb-6 lg:pe-2">
            {tryer.row ? (
              // A feature tried: its own screen for a moment, then Next.
              <PlusTryPage row={tryer.row} next={tryer.next} onNext={tryer.start} onGone={tryer.back} />
            ) : (
              <>
                {/* What a reader gets, each part a tile that shows it: the one this lock was for first and wide, in the lock's
                    own words, with what stays free beside it. Until every part stands, the list holds a screen's height, so
                    the sheet rises at the height it keeps. */}
                <div ref={list} className={allParts ? undefined : "min-h-[100dvh]"}>
                  <PlusParts lead={feature} upTo={parts} onTry={tryer.start} className="mt-1" />
                </div>

                {/* Then why Plus exists (on a computer it stands at the left), and what readers say: the stores' own reviews,
                    word for word. */}
                {allParts ? (
                  <>
                    <KeptCard className="mt-8 lg:hidden" />
                    <PlusReviews className="mt-8" />
                    <StaysFree className={cn("mt-8", KEEP_IN_LIST)} />
                  </>
                ) : null}
              </>
            )}
          </div>

          {/* The plans, held at the bottom while the parts scroll, and while
              one is tried; at the sheet's end where a phone's letters or its
              side leave too little room. The price is whatever the store just
              said; when the store did not answer, no price is shown at all
              rather than a remembered one, and the action goes to /pricing.
              The store's small print (plus.billedThroughStore) stands in the
              apps whatever happens, as it always has. */}
          <PlansDock
            className={cn(
              "sticky bottom-0 z-10 -mx-5 mt-5 [@media(max-height:600px)]:static lg:static lg:col-start-1 lg:row-start-2 lg:mx-0 lg:mt-3",
              large && "static",
            )}
            aside
            keepClassName={KEEP_IN_DOCK}
            offers={canBuyHere ? offers : null}
            plan={plan}
            onPlan={onPlan}
            place={isNative ? "store" : "web"}
            busy={phase === "buying" ? "buy" : phase === "restoring" ? "restore" : null}
            note={
              phase === "failed" ? (
                <DockNote>{t("plus.failed")}</DockNote>
              ) : phase === "notFound" ? (
                <DockNote>{t("plus.restoreNone")}</DockNote>
              ) : null
            }
            onBuy={onBuy}
            href={canBuyHere ? undefined : "/pricing"}
            onRestore={canRestore ? onRestore : undefined}
            // The same button where a purchase cannot be made in the sheet:
            // it leads to the plans' own page, and is the same step taken.
            onNavigate={() => {
              reached("plus_pay");
              onClose();
            }}
            more={
              // Pro and the full page, beside a buy button only: without one
              // the action itself already goes to /pricing.
              canBuyHere ? (
                <Link href="/pricing" onClick={onClose} className="inline-flex min-h-11 items-center transition-colors hover:text-ink motion-reduce:transition-none">
                  {t("plus.seeAllPlans")}
                </Link>
              ) : null
            }
          />
        </div>
      )}
    </Sheet>
  );
}
