"use client";

// The /plan screen: a member's own plan, reached from the Plus button in the top bar, Settings and the account's menu. It reads
// the real entitlement (getClientPlan): what they have, how it came, when it renews or ends, and everything it opens.
// Free and signed-out readers are sent on to the Plus page (noPlan below: /pricing).
//
// Drawn anew for the update notes' N72 (his words: "a revamped purify plus paywall page"), from the pieces the page that sells
// Plus is made of (components/billing/KeptPaywall.tsx), because the two show one thing: what Plus is. Here each tile opens as
// the reader's own, with no lock and no minute, and under it stands the way to the real thing (lib/premium/plusPlaces.ts).
//
//   First   the plan's name, and its facts as quiet rows, with the way to manage it among them: what a member comes here for.
//   Then    everything it opens, as the tiles of the Plus page; Pro's own rows before them for a member of Pro.
//   Last    the library, and his words on why Plus exists: the picture stood at the head of this screen since 1.7.2 (his pick B
//           of three, 2026-10-19), dark, with the name written over it.
//
// Until then what it opens was a row of fourteen small black posters with a mark on each, one of them in sight at a time, and
// each opened in a sheet (build 89 note 12).

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import { KeptCard, PaywallScreen, PlusHead, ProRows } from "@/components/billing/KeptPaywall";
import { PlusParts } from "@/components/billing/PlusParts";
import { PlusTryHead, PlusTryPage, usePlusTry } from "@/components/billing/PlusTry";
import { useAsNewReader } from "@/components/billing/useAsNewReader";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { PREMIUM_CTA } from "@/components/premium/PremiumUI";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { forgetHold, useSignedHold } from "@/lib/auth/signedHold";
import { cn } from "@/lib/cn";
import { getClientPlan, type ClientPlan } from "@/lib/entitlements/client";
import { givenPlusEnds } from "@/lib/entitlements/keepPlus";
import { cachedPremiumTier } from "@/lib/entitlements/usePremiumTier";
import { deviceDateLocale } from "@/lib/i18n/deviceDates";
import { useAndroidBack } from "@/lib/platform/useAndroidBack";
import { PRO_ROWS } from "@/lib/premium/plusRows";
import { useMounted } from "@/lib/useMounted";

// How the plan came, and when it renews, in the reader's language (the Plus
// page and Your plan in all twenty-one languages, 2026-11-10). The stores keep
// their own names.
const SOURCE_LABEL: Record<string, string> = {
  google: "Google Play",
  apple: "App Store",
};
const SOURCE_KEY: Record<string, string> = {
  stripe: "yourPlan.source.web",
  comp: "yourPlan.source.comp",
  gift: "yourPlan.source.gift",
  test: "yourPlan.source.test",
};

function fmtDate(iso: string): string {
  return new Date(iso).toLocaleDateString(deviceDateLocale(), {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

/** Plus that was given, by us with thanks or as a gift: the day here is the day it ends, never one it renews on. */
const wasGiven = (plan: ClientPlan): boolean => plan.source === "comp" || plan.source === "gift";

function billing(plan: ClientPlan, t: (key: string, replacements?: Record<string, string | number>) => string): { label: string; value: string } {
  const until = plan.tier === "pro" ? plan.proUntil : plan.plusUntil;
  if (plan.supporter && !until) return { label: t("yourPlan.access"), value: t("yourPlan.lifetime") };
  if (!until) return { label: t("yourPlan.renews"), value: t("yourPlan.notRecorded") };
  const farFuture = new Date(until).getFullYear() >= 2090;
  if (wasGiven(plan)) {
    return {
      label: sourceLabel(plan.source, t),
      value: farFuture ? t("yourPlan.noExpiry") : t("yourPlan.until", { date: fmtDate(until) }),
    };
  }
  return { label: t("yourPlan.renewsOn"), value: fmtDate(until) };
}

/** How the plan came: a store by its own name, anything else in the reader's language. */
function sourceLabel(source: string | null, t: (key: string) => string): string {
  const s = source ?? "unknown";
  if (SOURCE_LABEL[s]) return SOURCE_LABEL[s];
  if (SOURCE_KEY[s]) return t(SOURCE_KEY[s]);
  // A source this screen has no word for: said as it was recorded, or not at all.
  return source ?? t("yourPlan.notRecorded");
}

const FREE: ClientPlan = {
  tier: "free",
  plusUntil: null,
  proUntil: null,
  source: null,
  supporter: false,
};

/**
 * Where a reader without Plus is sent from this screen: the page their Plus
 * button opens (components/nav/MobilePremiumButton.tsx), /pricing, the one
 * Plus page. The apps have opened it alone since round 3 of the fifteen
 * screens; the website's Plus links led to /premium, the older table of plans
 * with its list of ticks, until 2.1 (his yes of 2026-12-14 to the minimalist
 * batch, 7: "point all Plus links to one page").
 */
function noPlan(): string {
  return "/pricing";
}

export function PlanScreen() {
  const { t } = useTranslate();
  const router = useRouter();
  const NO_PLAN = noPlan();
  // A reader who is not signed in has no plan to show: the switch holds the
  // page they are leaving while the session is read and goes straight on to
  // the offer, never through the waiting line below (lib/auth/signedHold.ts;
  // Gate 3c group 2, 22 frames of it). Signed in, it reads the plan as before.
  useSignedHold("/plan", NO_PLAN, () => true);
  useEffect(() => forgetHold("/plan"), []);
  const [plan, setPlan] = useState<ClientPlan | null>(null);
  // What this device last knew. A member's page then comes whole at the tap, and only its two facts wait for the account;
  // until the update notes' N72 the whole page was one waiting line.
  const mounted = useMounted();
  const had = mounted ? cachedPremiumTier() : null;
  const asNew = useAsNewReader();

  useEffect(() => {
    let alive = true;
    (async () => {
      // Retry a couple of times if the read times out ("unknown") before
      // giving up and treating it as free. A phone that last knew a plan is
      // never sent to the offer on a guess (no signal): it waits and goes on asking.
      const holds = (cachedPremiumTier() ?? "free") !== "free";
      let known = false;
      const take = (p: ClientPlan) => {
        known = true;
        if (alive) setPlan(p);
      };
      for (let i = 0; i < 3 || holds; i++) {
        const p = await getClientPlan(take);
        if (!alive || known) return;
        if (p !== "unknown") return take(p);
        await new Promise((r) => setTimeout(r, i < 3 ? 600 : 5_000));
        if (known) return;
      }
      if (alive) setPlan(FREE);
    })();
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (plan && plan.tier === "free") router.replace(NO_PLAN);
  }, [plan, router, NO_PLAN]);

  if (plan ? plan.tier === "free" : had !== "plus" && had !== "pro") {
    return (
      <PaywallScreen>
        <p className="ui-line grid min-h-[70dvh] place-items-center px-6">{t("ui.loadingYourPlan")}</p>
      </PaywallScreen>
    );
  }

  return asNew.page ?? <PlanView plan={plan} tier={had === "pro" ? "pro" : "plus"} onAsNew={asNew.open} />;
}

/** The page's column: a phone's width and a little more, the tiles two to a line at every width. */
const COLUMN = "mx-auto w-full max-w-[680px] px-5 md:px-8";

/**
 * The plan, drawn. Apart from the loading so it can be drawn from a known plan (a member's, once read; a sample, in a design
 * check). With none yet (`plan` null), the tier this device last knew, and the facts' own room until they come.
 */
export function PlanView({ plan, tier: lastKnown = "plus", onAsNew = null }: { plan: ClientPlan | null; tier?: "plus" | "pro"; onAsNew?: (() => void) | null }) {
  const { t } = useTranslate();
  const isPro = (plan?.tier ?? lastKnown) === "pro";
  const list = useRef<HTMLElement>(null);
  const tryer = usePlusTry(null, list, true);
  useAndroidBack(tryer.row !== null, tryer.back);

  // A part opened: its own screen, live, as the reader's own, in place of the page (build 89 note 12, his word: "I want each one
  // visualized, explained").
  if (tryer.row) {
    return (
      <PaywallScreen>
        <div className={cn(COLUMN, "pb-8 pt-5")} data-plan-preview={tryer.row.id}>
          <PlusTryPage
            owned
            row={tryer.row}
            next={tryer.next}
            onNext={tryer.start}
            onGone={tryer.back}
            head={<PlusTryHead owned name={t(tryer.row.name)} onBack={tryer.back} />}
          />
        </div>
      </PaywallScreen>
    );
  }

  return (
    <PaywallScreen>
      <div className={cn(COLUMN, "pb-10 pt-5 md:pb-16")}>
        <PlusHead name={t(isPro ? "profile.badge.pro" : "plus.badge")} line={t(isPro ? "premium.proLede" : "premium.plusLede")} />

        {plan ? <PlanFacts plan={plan} onAsNew={onAsNew} /> : <FactsWaiting />}

        {/* Everything it opens: the paywall's own rows and words, in all twenty-one languages (build 89 note 12). */}
        <section ref={list} className="mt-8">
          <h2 className="ui-heading mb-3">{t("ui.whatSIncluded")}</h2>
          {isPro ? <ProRows rows={PRO_ROWS} /> : null}
          <PlusParts onTry={tryer.start} className={isPro ? "mt-5" : undefined} />
        </section>

        <KeptCard className="mt-8" />
      </div>
    </PaywallScreen>
  );
}

/** One fact of the plan: what it is, and what it says. */
function Fact({ label, children }: { label: string; children: string }) {
  return (
    <div className="ui-row">
      <span className="ui-words">{label}</span>
      <span className="max-w-[62%] py-2 text-end text-quiet tabular-nums">{children}</span>
    </div>
  );
}

/**
 * How the plan came and when it renews, and the way to manage it.
 *
 * Given Plus says so once, over its end: "Complimentary" stood in two places. Given Plus with an end can be kept (his word,
 * 2026-12-25); anything billed is managed. A gift keeps the way to manage: a member who pays reads "gift" here too, from the day
 * they open one to their next renewal.
 */
function PlanFacts({ plan, onAsNew }: { plan: ClientPlan; onAsNew: (() => void) | null }) {
  const { t } = useTranslate();
  const bill = billing(plan, t);
  return (
    <>
      <div className="ui-group mt-5" data-plan-facts="">
        {wasGiven(plan) ? null : <Fact label={t("ui.accessVia")}>{sourceLabel(plan.source, t)}</Fact>}
        <Fact label={bill.label}>{bill.value}</Fact>
        {!givenPlusEnds(plan) && plan.source !== "comp" ? (
          <Link href="/pricing" className="ui-row">
            <span className="ui-words">{t("ui.manageSubscription")}</span>
            <ChevronRight size={16} className="rtl:-scale-x-100" />
          </Link>
        ) : null}
        {/* A build for Ven's own phone alone (components/billing/AsNewReader.tsx). */}
        {onAsNew ? (
          <button type="button" onClick={onAsNew} className="ui-row">
            <span className="ui-words">{t("plusNew.asNew")}</span>
            <ChevronRight size={16} className="rtl:-scale-x-100" />
          </button>
        ) : null}
      </div>
      {givenPlusEnds(plan) ? (
        <Link href="/pricing" className={cn(PREMIUM_CTA, "mt-3 w-full")}>
          {t("plus.screen.keepIt")}
        </Link>
      ) : null}
      {plan.source === "comp" ? <p className="ui-caption mt-3">{t("ui.complimentaryAccessWithOurThanks")}</p> : null}
    </>
  );
}

/** The facts' own room while the account is asked, so nothing under them moves when they come. */
function FactsWaiting() {
  const { t } = useTranslate();
  const quiet = "block h-3.5 rounded-full bg-fill";
  return (
    <div className="ui-group mt-5" data-plan-facts="" aria-busy="true" aria-label={t("ui.loadingYourPlan")} role="status">
      {["w-20", "w-24", "w-40"].map((width, i) => (
        <div key={width} className="ui-row">
          <span className="ui-words">
            <span className={cn(quiet, width)} />
          </span>
          {i < 2 ? <span className={cn(quiet, "w-28")} /> : null}
        </div>
      ))}
    </div>
  );
}
