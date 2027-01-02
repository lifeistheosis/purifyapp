"use client";

// Native-only Purify premium paywall: a fully custom UI driving RevenueCat
// (Play Billing and StoreKit). Returns null on the web. Inside the apps the
// pricing route renders this full-screen. The website's /pricing draws the
// same screen from the pieces exported below, driven by its own web billing
// (components/billing/WebPaywall.tsx).
//
// Two tiers, one screen: a Plus / Pro switcher under the hero swaps the
// features, the live store prices, and the action. Plus sells from the
// default RevenueCat offering, Pro from the `pro` offering; both bind to the
// Supabase account (the webhook writes entitlements by uid), so a signed-out
// user signs in first.
//
// RevenueCat is the billing engine only: prices come live from the store
// (package.product.priceString, and pricePerMonthString for what a year comes
// to a month), so changing a price in the store consoles flows through with
// no code change, and so does a free trial: the screen says "7 days free"
// only when the store says this reader may have it (lib/billing/revenuecat.ts,
// freeTrialPeriod).
//
// DRAWN anew for the update notes' N72 (his words, 2026-12-31: "a revamped
// purify plus paywall page"). The page's name and the choice of Plus or Pro,
// then what a reader gets, every part of it a tile that shows it and opens
// (components/billing/PlusParts.tsx), then why Plus exists in his own words
// under our picture of the library, what readers say in the stores, and the
// plans and the button held at the bottom the whole time
// (components/billing/KeptPaywall.tsx, shared with the upgrade sheet). The
// order he locked as R2 on 2026-10-27 had the library first. The same page
// stands in every state since then: while the store is being asked, signed
// out, where the store cannot sell, and for a member, whose tiles open what
// they have. Before, a member and a reader whose store did not answer met the
// library and a line, and nothing of Plus at all. No gold, no star: the
// screen is dark on every palette (a dark island), as the paywall always was.
//
// The owner's second round (2026-10-28, "add every single thing we left
// out"): every line on this screen in the reader's language, the states
// around the ready one too (signed out, unavailable, subscribed) and the Pro
// rows with the EIKON Box's terms (lib/premium/plusRows.ts, PRO_ROWS); the
// stores' own reviews between the features and the plans; and the renewal
// said plainly wherever the screen sells.

import { countPricingBought, markAccountFrom } from "@/lib/analytics/moreCount";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import { isAuthRetryableFetchError } from "@supabase/supabase-js";
import {
  initBilling,
  getPlusPackages,
  getProPackages,
  isPlusActive,
  plusEndsOn,
  isProActive,
  purchase,
  restore,
  billingAvailable,
  manageSubscriptionUrl,
  freeTrialPeriod,
  nativeOffer,
  type PlusPackages,
} from "@/lib/billing/revenuecat";
import { presentCustomerCenter } from "@/lib/billing/revenuecatUi";
import { createClient } from "@/lib/supabase/client";
import { nativePlatform, useIsNative } from "@/lib/platform/native";
import { NO_OFFERS, firstPlan, type Plan, type PlusOffers } from "@/lib/billing/offers";
import { PRO_SOLD_ROWS } from "@/lib/premium/plusRows";
import { readLocalSessionUser } from "@/lib/supabase/localSession";
import { useLargeLetters } from "@/lib/ui/largeLetters";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { dayInSentence } from "@/lib/i18n/deviceDates";
import {
  DockNote,
  KeptCard,
  PaywallScreen,
  PlansDock,
  PlansWaiting,
  PlusHead,
  PlusReviews,
  ProRows,
  KEEP_IN_DOCK,
  KEEP_IN_LIST,
  StaysFree,
  type BuyPlace,
  type LifeDock,
} from "@/components/billing/KeptPaywall";
import { GiftDoor } from "@/components/billing/GiftDoor";
import { PlusParts } from "@/components/billing/PlusParts";
import { PlusTryHead, PlusTryPage, usePlusTry, type PlusTry } from "@/components/billing/PlusTry";
import { useAsNewReader } from "@/components/billing/useAsNewReader";
import { PREMIUM_CTA, PREMIUM_GHOST } from "@/components/premium/PremiumUI";
import { cn } from "@/lib/cn";
import { useAndroidBack } from "@/lib/platform/useAndroidBack";
import { LegalLink } from "@/components/legal/LegalLink";

type Phase = "loading" | "signed-out" | "no-signal" | "unavailable" | "ready" | "subscribed";
export type Tier = "plus" | "pro";

/** A message in the dock, said in the reader's language. ("test": AsNewReader.tsx, where nothing can be bought.) */
export type Note = "failed" | "restoreNone" | "restoreError" | "test";

const NO_PACKAGES: PlusPackages = { monthly: null, yearly: null };

/** A tier's two plans as the store offers them to this reader: its prices, the month a year comes to, its trials. */
async function offersFor(pkgs: PlusPackages): Promise<PlusOffers> {
  // The store's own word on each trial, for this reader. Never throws.
  const [yearlyTrial, monthlyTrial] = await Promise.all([
    freeTrialPeriod(pkgs.yearly),
    freeTrialPeriod(pkgs.monthly),
  ]);
  return {
    yearly: nativeOffer(pkgs.yearly, yearlyTrial, true),
    monthly: nativeOffer(pkgs.monthly, monthlyTrial, false),
  };
}

/** Is the App Store the one billing this reader? Otherwise it is Google Play. */
function onAppStore(): boolean {
  return nativePlatform() === "ios";
}

/**
 * Where the held plans stop: on the tab bar, and on the player when one is
 * up, never under either (app/globals.css, --tab-bar-h and --now-playing-h).
 */
const DOCK_BOTTOM: CSSProperties = {
  bottom: "calc(var(--inset-bottom, 0px) + var(--tab-bar-h, 0px) + var(--now-playing-h, 0px))",
};

/**
 * What is held at the foot while the page scrolls. Not where it would take half the room or more: a phone on its side, or
 * letters a quarter larger and up. There it stands at the page's end. on-tab-bar: down to the foot as the apps' tab bar
 * goes, and up with it (app/globals.css).
 */
const HELD = "sticky z-10 mt-8 on-tab-bar [@media(max-height:600px)]:static";

/** The foot's classes, where it stands: held, or in the side card of a wide screen. */
function useHeld(): string {
  const side = useSideCard();
  const large = useLargeLetters();
  return cn(HELD, large && "static", side && SIDE_CARD);
}

export function PlusPaywall() {
  const isNative = useIsNative();
  const { t } = useTranslate();

  const [phase, setPhase] = useState<Phase>("loading");
  const [tier, setTier] = useState<Tier>("plus");
  // What the account already has. `pro` short-circuits to the subscribed
  // screen; `plus` keeps the paywall up so Pro stays one tap away.
  const [active, setActive] = useState<"none" | "plus">("none");
  // The day Plus ends when the member turned renewal off (keep-members step 4).
  const [endsOn, setEndsOn] = useState<string | null>(null);
  const [plusPkgs, setPlusPkgs] = useState<PlusPackages>(NO_PACKAGES);
  const [proPkgs, setProPkgs] = useState<PlusPackages>(NO_PACKAGES);
  const [plusOffers, setPlusOffers] = useState<PlusOffers>(NO_OFFERS);
  const [proOffers, setProOffers] = useState<PlusOffers>(NO_OFFERS);
  const [selected, setSelected] = useState<Plan>("yearly");
  const [busy, setBusy] = useState<"buy" | "restore" | null>(null);
  const [note, setNote] = useState<Note | null>(null);
  const asNew = useAsNewReader();

  const load = useCallback(async () => {
    // Any failure in the RevenueCat/plugin chain must degrade to the calm
    // "unavailable" state, never throw uncaught (an unhandled error here
    // white-screened the WebView: the "Purify Plus crashes" report).
    try {
      if (!billingAvailable()) {
        setPhase("unavailable");
        return;
      }
      const supabase = createClient();
      const {
        data: { user },
        error,
      } = await supabase.auth.getUser();
      if (!user) {
        // Not reached is not signed out: with no signal a reader signed in on this phone was told to sign in (F-80). The
        // website's page asks the session on the device, and never said it (WebPaywall.tsx).
        setPhase(isAuthRetryableFetchError(error) && readLocalSessionUser() ? "no-signal" : "signed-out");
        return;
      }
      if (!(await initBilling(user.id))) {
        setPhase("unavailable");
        return;
      }
      if (await isProActive()) {
        // Pro is the top tier: nothing left to sell.
        setPhase("subscribed");
        return;
      }
      const hasPlus = await isPlusActive();
      setActive(hasPlus ? "plus" : "none");
      if (hasPlus) setEndsOn(await plusEndsOn());
      const [plus, pro] = await Promise.all([
        getPlusPackages(),
        getProPackages(),
      ]);
      setPlusPkgs(plus);
      setProPkgs(pro);
      const [plusO, proO] = await Promise.all([offersFor(plus), offersFor(pro)]);
      setPlusOffers(plusO);
      setProOffers(proO);
      setSelected(plus.yearly || pro.yearly ? "yearly" : "monthly");
      // A Plus subscriber lands on the Pro tab: Plus is already theirs.
      if (hasPlus) setTier("pro");
      const anyPkg = plus.monthly || plus.yearly || pro.monthly || pro.yearly;
      setPhase(anyPkg || hasPlus ? "ready" : "unavailable");
    } catch (e) {
      console.error("[PlusPaywall] load failed:", e);
      setPhase("unavailable");
    }
  }, []);

  useEffect(() => {
    if (!isNative) return;
    // External-system effect (RevenueCat + Supabase); state is set after awaits.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [isNative, load]);

  const again = useCallback(() => {
    setPhase("loading");
    void load();
  }, [load]);
  // With the signal back the store is asked again, by itself.
  useEffect(() => {
    if (phase !== "no-signal") return;
    window.addEventListener("online", again);
    return () => window.removeEventListener("online", again);
  }, [phase, again]);

  const pkgs = tier === "pro" ? proPkgs : plusPkgs;
  const offers = tier === "pro" ? proOffers : plusOffers;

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
    const pkg = selected === "yearly" ? pkgs.yearly : pkgs.monthly;
    if (!pkg || busy) return;
    setBusy("buy");
    setNote(null);
    try {
      const outcome = await purchase(pkg, tier);
      if (outcome === "active") {
        if (tier === "pro") setPhase("subscribed");
        else {
          // The pricing page's own purchases, which the sheet's count does not see (1.9).
          countPricingBought(selected === "yearly" ? "yearly" : "monthly");
          setActive("plus");
        }
      } else if (outcome === "error") {
        setNote("failed");
      }
    } catch (e) {
      console.error("[PlusPaywall] purchase failed:", e);
      setNote("failed");
    } finally {
      setBusy(null);
    }
  }, [selected, pkgs, tier, busy]);

  const onRestore = useCallback(async () => {
    if (busy) return;
    setBusy("restore");
    setNote(null);
    try {
      const ok = await restore();
      if (ok) await load(); // re-derive the tier the restore lit up
      else setNote("restoreNone");
    } catch (e) {
      console.error("[PlusPaywall] restore failed:", e);
      setNote("restoreError");
    } finally {
      setBusy(null);
    }
  }, [busy, load]);

  const onManage = useCallback(async () => {
    try {
      const shown = await presentCustomerCenter();
      if (!shown && typeof window !== "undefined") {
        window.open(manageSubscriptionUrl(), "_blank");
      }
    } catch (e) {
      console.error("[PlusPaywall] manage failed:", e);
      if (typeof window !== "undefined") {
        window.open(manageSubscriptionUrl(), "_blank");
      }
    }
  }, []);

  // Web renders nothing; the website draws its own (WebPaywall.tsx).
  if (!isNative) return null;
  if (asNew.page) return asNew.page;

  let foot: ReactNode;
  if (phase === "signed-out" || (phase === "loading" && !readLocalSessionUser())) {
    // A phone that holds no session has nobody signed in: said at once, before the store is asked.
    foot = <SignedOutFoot place="store" />;
  } else if (phase === "loading") {
    foot = <WaitingFoot place="store" />;
  } else if (phase === "no-signal" || phase === "unavailable") {
    foot = (
      <PaywallFoot>
        <p className="ui-line">{t(phase === "no-signal" ? "auth.noSignal" : "plus.screen.unavailable")}</p>
        {phase === "no-signal" ? (
          <button type="button" onClick={again} className="tap-press ui-quiet mt-4">
            {t("error.tryAgain")}
          </button>
        ) : asNew.open ? (
          <button type="button" onClick={asNew.open} className="tap-press ui-quiet mt-4">
            {t("plusNew.asNew")}
          </button>
        ) : null}
      </PaywallFoot>
    );
  } else if (phase === "subscribed") {
    foot = <ProOwnedFoot onManage={onManage} />;
  } else {
    foot = (
      <ReadyBottom
        place="store"
        tier={tier}
        offers={offers}
        selected={selected}
        onSelect={setSelected}
        plusOwned={active === "plus"}
        plusEndsOn={endsOn}
        busy={busy}
        note={note}
        onSubscribe={onSubscribe}
        onRestore={onRestore}
        onManage={onManage}
      />
    );
  }

  // One page in every state, so nothing on it is drawn again when the store answers.
  return (
    <TierScreen
      tier={tier}
      onTier={onTier}
      place="store"
      owned={phase === "subscribed" ? "pro" : active === "plus" ? "plus" : null}
      word={phase === "unavailable" || phase === "no-signal"}
    >
      {foot}
    </TierScreen>
  );
}

/**
 * The screen with Plus and Pro: the page's name and the switch, the tier's
 * parts (with the supporters' promise under Plus on the website, where
 * /pricing has always carried it), why Plus exists, and what readers say.
 * `children` stands at the bottom: the plans, or the way to sign in. Where
 * nothing is sold on this tab, because the reader has it (`owned`) or the
 * store cannot sell (`word`), it is a word, and stands first, under the name.
 * The apps' screen and the website's /pricing draw it in every state.
 */
export function TierScreen({
  tier,
  onTier,
  place,
  owned = null,
  word = false,
  children,
}: {
  tier: Tier;
  onTier: (t: Tier) => void;
  place: BuyPlace;
  /** What the reader has: its parts open as theirs, with no lock and no minute, and with the way to the real thing. */
  owned?: Tier | null;
  /** Nothing can be sold here now: `children` is a word, not an action. */
  word?: boolean;
  children: ReactNode;
}) {
  const { t } = useTranslate();
  const list = useRef<HTMLElement>(null);
  const tryer = usePlusTry(null, list, owned !== null);
  useAndroidBack(tryer.row !== null, tryer.back);
  const wordFirst = word || owned === "pro" || (owned === "plus" && tier === "plus");

  // Keyed: with the list or with a part open it is the one dock. Drawn anew, its picture faded out while the tile grew, and the
  // tiles beside it were seen over the plans and the button for a tenth of a second.
  const foot = <Foot key="foot">{children}</Foot>;
  // A part being tried (r3-07 A): its screen in place of the list, the plans still held at the foot.
  if (tier === "plus" && tryer.row) {
    return (
      <PaywallScreen>
        <Beside trying>
          <div className={cn(MAIN, "grow")}>
            <TryingOnScreen tryer={tryer} owned={owned !== null} />
          </div>
          {foot}
        </Beside>
      </PaywallScreen>
    );
  }

  return (
    <PaywallScreen>
      <Beside>
        <div className={MAIN}>
          <PlusHead
            className="px-5 pt-5"
            name={t(tier === "pro" ? "profile.badge.pro" : "plus.sheet.title")}
            line={t(tier === "pro" ? "premium.proLede" : "premium.plusLede")}
          >
            <TierSwitch tier={tier} onSwitch={onTier} />
          </PlusHead>
          {/* The gift of Plus, in its Christmas season, on the website alone (./GiftDoor.tsx says why). */}
          {place === "web" && tier === "plus" ? <GiftDoor className="mt-5 px-5" /> : null}
        </div>

        {wordFirst ? foot : null}

        {/* Each part of Plus, shown (components/billing/PlusParts.tsx): the whole tile the way to try it. Pro keeps its
            rows, with the terms of the EIKON Box under them. Then why Plus exists, and what readers say, before the plans. */}
        <section ref={list} className={cn(MAIN, "grow px-5 pt-5")}>
          {tier === "pro" ? <ProRows rows={PRO_SOLD_ROWS} /> : <PlusParts onTry={tryer.start} />}
          {tier === "plus" && place === "web" ? <p className="ui-caption mt-4">{t("plus.promise.supporters")}</p> : null}
          <KeptCard className="mt-8" />
          <PlusReviews className="mt-8" />
        </section>

        {wordFirst ? null : foot}
      </Beside>
    </PaywallScreen>
  );
}

/** The page's own column: a phone's width on a phone, and the left of the two on a wide screen. Its last part takes what room is left (`grow`), so the dock is at the screen's foot over a short page too. */
const MAIN = "mx-auto w-full max-w-[600px] lg:col-start-1 lg:max-w-none";

/**
 * On a wide screen the plans stand beside the features (2.0; his word of
 * 2026-11-30 on /pricing at 1680px: "the bottom takes up a lot of space and
 * you cant really see what's going on in the middle of the screen. ensure pc
 * has a optimized design for this one specifically"). From lg up the screen is
 * two columns: the name, the parts and what readers say on one side, and the
 * screen's last part (the plans, or a word where nothing is sold) on the
 * other, a card held under the bar while the parts scroll, so nothing stands
 * over them. Below lg both wrappers are `contents` and the screen is the
 * phone's: the plans held at the bottom. On the website since 2.0, and on a
 * tablet in the apps since the update notes' N72, as their sheet of Plus is:
 * there the page was one column with the phone's plans over its middle.
 */
const SideCard = createContext(false);

/** Whether this part stands in the side card of a wide screen (lg and up): PlansDock and PaywallFoot take its frame. */
const useSideCard = () => useContext(SideCard);

/** The side card's frame: the dock's own ground, round on every corner, nothing held to the bottom. */
const SIDE_CARD = "lg:static lg:mx-0 lg:mt-0 lg:rounded-[22px] lg:border-0 lg:bg-card lg:px-6 lg:pb-3 lg:pt-6";

/** The two columns of a wide screen, and nothing at all on a phone. `trying`: a part is open, so the plans step back (KeptPaywall, DockFrame). */
function Beside({ trying = false, children }: { trying?: boolean; children: ReactNode }) {
  return (
    <div
      data-paywall-beside=""
      data-plus-trying={trying ? "" : undefined}
      className="contents lg:grid lg:grid-cols-[minmax(0,600px)_380px] lg:items-start lg:justify-center lg:gap-x-12 lg:px-8 lg:pb-16"
    >
      {children}
    </div>
  );
}

/** The screen's last part: on a wide screen the right column, under the bar (72px) by its own gap from the first frame, so the card does not move when the page starts to scroll. */
function Foot({ children }: { children: ReactNode }) {
  return (
    <div data-paywall-side="" className="contents lg:sticky lg:top-24 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-6 lg:block">
      <SideCard.Provider value>{children}</SideCard.Provider>
    </div>
  );
}

/** A part open on the full screen: its name and its close, then its screen. */
function TryingOnScreen({ tryer, owned }: { tryer: PlusTry; owned: boolean }) {
  const { t } = useTranslate();
  if (!tryer.row) return null;
  return (
    <div className="px-5 pt-5">
      <PlusTryPage
        row={tryer.row}
        next={tryer.next}
        onNext={tryer.start}
        onGone={tryer.back}
        owned={owned}
        head={<PlusTryHead name={t(tryer.row.name)} onBack={tryer.back} owned={owned} />}
      />
    </div>
  );
}

type ReadyProps = {
  /** Who bills: the app's store, or the website's checkout (no restore there). */
  place?: BuyPlace;
  tier: Tier;
  /** The tier's plans, as the store offers them to this reader. */
  offers: PlusOffers;
  selected: Plan;
  onSelect: (p: Plan) => void;
  plusOwned: boolean;
  /** The day Plus ends when renewal is off (keep-members step 4); null while it renews. */
  plusEndsOn?: string | null;
  /** The day given Plus ends (the free week, 2026-12-25): said in one line over the button that keeps it. */
  givenEndsOn?: string | null;
  busy: "buy" | "restore" | null;
  note: Note | null;
  onSubscribe: () => void;
  /** Restore purchases, where the store can (the apps). */
  onRestore?: () => void;
  onManage: () => void;
  /** Plus for life, on the website's Plus tab (2.0): a third choice in the dock. */
  life?: LifeDock;
};

/**
 * The ready screen, drawn from what the store answered. Apart from the
 * loading so it can be drawn from known offers too (a design check), as
 * components/premium/PlanScreen.tsx's PlanView is.
 */
export function PaywallReadyView({ onTier, ...ready }: ReadyProps & { onTier: (t: Tier) => void }) {
  return (
    <TierScreen tier={ready.tier} onTier={onTier} place={ready.place ?? "store"} owned={ready.plusOwned ? "plus" : null}>
      <ReadyBottom {...ready} />
    </TierScreen>
  );
}

/**
 * What stands at the bottom once the store has answered: the plans, the
 * action and the small print, held there while the features scroll; or, on
 * a tab with nothing to sell, a word and the way on.
 */
export function ReadyBottom({
  place = "store",
  tier,
  offers,
  selected,
  onSelect,
  plusOwned,
  plusEndsOn = null,
  givenEndsOn = null,
  busy,
  note,
  onSubscribe,
  onRestore,
  onManage,
  life,
}: ReadyProps) {
  const { t, locale } = useTranslate();
  const held = useHeld();
  const aside = useSideCard();
  const tierName = t(tier === "pro" ? "profile.badge.pro" : "plus.sheet.title");
  const tierAvailable = Boolean(offers.monthly || offers.yearly);
  const sellingThisTier = tierAvailable && !(tier === "plus" && plusOwned);
  const message =
    note === "failed"
      ? t("plus.failed")
      : note === "restoreNone"
        ? t("plus.restoreNone")
        : note === "restoreError"
          ? t("plus.screen.restoreError")
          : note === "test"
            ? t("plusNew.asNewNote")
            : null;
  // Where Plus is cancelled, so a reader who takes Pro is not billed twice.
  const both = t(
    place === "web" ? "plus.screen.bothWeb" : onAppStore() ? "plus.screen.bothApple" : "plus.screen.bothGoogle",
  );

  if (tier === "plus" && plusOwned) {
    // Already on Plus: nothing to sell on this tab, manage instead.
    return <PlusOwnedFoot onManage={onManage} onRestore={onRestore} busy={busy} message={message} endsOn={plusEndsOn} />;
  }

  if (!sellingThisTier) {
    // This tier's packages aren't live (offering dark / store hiccup).
    return (
      <PaywallFoot>
        <p className="ui-line">{t("plus.screen.tierUnavailable", { tier: tierName })}</p>
        {message ? <DockNote>{message}</DockNote> : null}
        <FooterRow onRestore={onRestore} busy={busy} />
      </PaywallFoot>
    );
  }

  // The plans, the action and the small print, held at the bottom the whole
  // time the features scroll.
  const dock = (
    <PlansDock
      className={held}
      style={DOCK_BOTTOM}
      aside={aside}
      keepClassName={place === "web" ? "max-lg:hidden" : KEEP_IN_DOCK}
      offers={offers}
      plan={selected}
      onPlan={onSelect}
      tier={tier}
      place={place}
      busy={busy}
      // Nothing to say is no note at all: the plans step back behind the button only where no word stands over it.
      note={
        message || (tier === "pro" && plusOwned) || (tier === "plus" && givenEndsOn) ? (
          <>
            {tier === "pro" && plusOwned ? <p className="ui-caption mt-3 text-balance text-center">{both}</p> : null}
            {tier === "plus" && givenEndsOn ? (
              <p data-given-ends="" className="ui-line mt-3 text-balance text-center">
                {t("plus.screen.endsOn", { day: dayInSentence(givenEndsOn, locale) })}
              </p>
            ) : null}
            {message ? <DockNote>{message}</DockNote> : null}
          </>
        ) : null
      }
      onBuy={onSubscribe}
      onRestore={onRestore}
      life={tier === "plus" && place === "web" ? life : undefined}
    />
  );
  if (place !== "web") {
    return (
      <>
        <StaysFree className={cn("mx-auto mt-8 max-w-[520px] px-5", KEEP_IN_LIST)} />
        {dock}
      </>
    );
  }
  // On the website's page below a computer's width, the line of what stays
  // free stands at the end of the list, just over the dock, and not in it:
  // with a browser's own bars on the screen, the dock covered more than half
  // of a phone's page, the title included (2.1's website, 2026-12-26).
  return (
    <>
      <StaysFree className="mx-auto mt-8 max-w-[520px] px-5 lg:hidden" />
      {dock}
    </>
  );
}

/* ── layout pieces ───────────────────────────────────────────────────────── */

/** The dock while the store is asked, where the plans will stand. */
export function WaitingFoot({ place }: { place: BuyPlace }) {
  const held = useHeld();
  return <PlansWaiting place={place} className={held} style={DOCK_BOTTOM} aside={useSideCard()} keepClassName={place === "web" ? "max-lg:hidden" : KEEP_IN_DOCK} />;
}

/**
 * The screen's last part where there are no plans: a word and the way to manage, as a card of the page; or, `held`, the one
 * action there is (sign in, get the app), at the foot where the plans would stand.
 */
export function PaywallFoot({ held = false, children }: { held?: boolean; children: ReactNode }) {
  const side = useSideCard();
  const foot = useHeld();
  if (held) {
    return (
      <div className={cn("rounded-t-[22px] border-t border-line bg-card px-5 pb-2 pt-5", foot, side && "lg:pb-6")} style={DOCK_BOTTOM} data-plans-dock="" data-dock-aside={side ? "" : undefined}>
        <div className="mx-auto w-full max-w-[520px]">{children}</div>
      </div>
    );
  }
  return <div className={cn("ui-card mx-auto mt-5 w-[calc(100%-var(--spacing)*10)] max-w-[560px]", side && SIDE_CARD, side && "lg:w-auto lg:max-w-none lg:pb-6")}>{children}</div>;
}

/**
 * The small print where nothing is priced yet: that it renews until
 * cancelled, then who bills it and that it can be cancelled any time, in the
 * words this place has always used (the store by name in the apps).
 */
export function BilledLine({ place }: { place: BuyPlace }) {
  const { t } = useTranslate();
  const billed =
    place === "web"
      ? t("plus.billedOnWeb")
      : t(onAppStore() ? "plus.screen.billedApple" : "plus.screen.billedGoogle");
  return <p className="ui-caption mt-2.5 text-balance text-center">{`${t("plus.fine.renews")} ${billed}`}</p>;
}

/** Signed out: Plus and Pro follow the account, so the way on is to sign in. */
export function SignedOutFoot({ place }: { place: BuyPlace }) {
  const { t } = useTranslate();
  return (
    <PaywallFoot held>
      <p className="ui-line text-balance text-center">{t("plus.screen.signedOut")}</p>
      <Link href="/signin?next=/pricing" onClick={() => markAccountFrom("plus")} className={cn(PREMIUM_CTA, "mt-3 w-full")}>
        {t("plus.screen.signIn")}
      </Link>
      <BilledLine place={place} />
      <FooterRow busy={null} />
    </PaywallFoot>
  );
}

/** Plus is already theirs: nothing to sell on the Plus tab, the way to manage it instead. */
export function PlusOwnedFoot({
  onManage,
  onRestore,
  busy,
  message,
  endsOn = null,
  life,
}: {
  onManage: () => void;
  onRestore?: () => void;
  busy: "buy" | "restore" | null;
  message?: string | null;
  /** Plus for life offered to a member who pays for Plus, with their credit (the website, 2.0). */
  life?: ReactNode;
  /**
   * The day Plus ends when the member turned renewal off (keep-members step 4,
   * 2026-11-25): one quiet line saying so, and the button keeps Plus by opening
   * the store's own page. No pop-up, no countdown, nothing in the way of
   * leaving. Null while it renews: the screen is as it was.
   */
  endsOn?: string | null;
}) {
  const { t, locale } = useTranslate();
  const day = endsOn ? dayInSentence(endsOn, locale) : null;
  return (
    <PaywallFoot>
      <h2 className="ui-heading">{t("plus.screen.plusTitle")}</h2>
      <p className="ui-line mt-1">{day ? t("plus.screen.endsOn", { day }) : t("plus.screen.plusBody")}</p>
      <button type="button" onClick={onManage} className={cn(PREMIUM_GHOST, "mt-4 w-full")}>
        {day ? t("plus.screen.keepIt") : t("ui.manageSubscription")}
      </button>
      {life}
      {message ? <DockNote>{message}</DockNote> : null}
      <FooterRow onRestore={onRestore} busy={busy} />
    </PaywallFoot>
  );
}

/**
 * Plus for life, held (2.0): nothing to sell or manage, the founder's number
 * when they are one, and the one thing to do if a store still bills them.
 * `waiting` is the moment after the checkout, before the payment has landed.
 */
export function LifeOwnedFoot({ foundingNumber, waiting = false }: { foundingNumber: number | null; waiting?: boolean }) {
  const { t } = useTranslate();
  return (
    <PaywallFoot>
      <div data-life-owned="" aria-live="polite">
        <h2 className="ui-heading">{waiting ? t("plus.life.thanksTitle") : t("plus.life.ownedTitle")}</h2>
        {foundingNumber && !waiting ? <p className="ui-line mt-1 font-semibold text-ink tabular-nums">{t("plus.life.founder", { n: foundingNumber })}</p> : null}
        <p className="ui-line mt-1">{waiting ? t("plus.life.waiting") : t("plus.life.ownedBody")}</p>
      </div>
      <FooterRow busy={null} />
    </PaywallFoot>
  );
}

/** Plus for life offered under "You have Purify Plus": the price with the member's credit, and its action. */
export function LifeUpgrade({ youPay, credit, founding, busy, onBuy }: { youPay: string; credit: string | null; founding: boolean; busy: boolean; onBuy: () => void }) {
  const { t } = useTranslate();
  return (
    <div data-life-upgrade="" className="mt-5 border-t border-line pt-5">
      <p className="ui-line">
        {founding
          ? t("plus.life.upgradeFounding", { price: youPay })
          : credit
            ? t("plus.life.upgradeCredit", { price: youPay, credit })
            : t("plus.life.upgrade", { price: youPay })}
      </p>
      <button type="button" onClick={onBuy} disabled={busy} className={cn(PREMIUM_CTA, "mt-3 w-full")}>
        {busy ? t("plus.opening") : t(founding ? "plus.life.ctaFounding" : "plus.life.cta")}
      </button>
    </div>
  );
}

/** Pro is the top tier: nothing left to sell, only thanks and the way to manage it. */
export function ProOwnedFoot({ onManage }: { onManage: () => void }) {
  const { t } = useTranslate();
  return (
    <PaywallFoot>
      <h2 className="ui-heading">{t("plus.screen.proTitle")}</h2>
      <p className="ui-line mt-1">{t("plus.screen.proBody")}</p>
      <button type="button" onClick={onManage} className={cn(PREMIUM_GHOST, "mt-4 w-full")}>
        {t("ui.manageSubscription")}
      </button>
    </PaywallFoot>
  );
}

/** Plus and Pro, at the end of the page's name; the page's whole width where a phone's letters are larger. */
function TierSwitch({
  tier,
  onSwitch,
}: {
  tier: Tier;
  onSwitch: (t: Tier) => void;
}) {
  const { t } = useTranslate();
  const large = useLargeLetters();
  return (
    <div className={cn("ui-choice", large ? "w-full" : "w-[152px]")}>
      {(["plus", "pro"] as const).map((x) => {
        const on = tier === x;
        return (
          <button
            key={x}
            type="button"
            lang="en"
            dir="ltr"
            onClick={() => onSwitch(x)}
            aria-pressed={on}
            className="paywall-choice"
          >
            {x === "pro" ? t("nav.proPill") : t("nav.plusPill")}
          </button>
        );
      })}
    </div>
  );
}

/** Restore purchases (where the store can) | Terms | Privacy, where nothing is sold on the tab. */
export function FooterRow({
  onRestore,
  busy,
}: {
  onRestore?: () => void;
  busy: "buy" | "restore" | null;
}) {
  const { t } = useTranslate();
  return (
    <div className="ui-caption mt-1 flex flex-wrap items-center justify-center gap-x-6 font-semibold">
      {onRestore ? (
        <button
          type="button"
          onClick={onRestore}
          disabled={busy !== null}
          className="min-h-11 hover:text-ink disabled:opacity-50"
        >
          {busy === "restore" ? t("plus.restoring") : t("plus.restore")}
        </button>
      ) : null}
      <LegalLink doc="terms" className="inline-flex min-h-11 min-w-11 items-center justify-center hover:text-ink">
        {t("shop.terms")}
      </LegalLink>
      <LegalLink doc="privacy" className="inline-flex min-h-11 min-w-11 items-center justify-center hover:text-ink">
        {t("footer.privacy")}
      </LegalLink>
    </div>
  );
}
