"use client";

// The /plan screen: a signed-in subscriber's full plan detail, reached by
// tapping the "Plus/Pro Activated" pill. Reads the real entitlement
// (getClientPlan), explains the tier + its features + when it renews/ends,
// and animates in (reveal-rise, reduced-motion safe). Free/signed-out users
// are sent on to the Plus page (noPlan below: /pricing in the apps).
//
// Redrawn 2026-10-19 (1.7.2, the owner's pick B of three paywall directions;
// the gold "Your plan" he sent was where it began): the paywall's picture, in
// black and white, with the plan's name on it; the plan in three quiet
// tiles; what it opens as the paywall's posters. No gold, and none of it in
// DM Serif Display, which the owner asked to keep out. Dark on every palette.

import { ART } from "@/lib/art/art";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { forgetHold, useSignedHold } from "@/lib/auth/signedHold";
import { cn } from "@/lib/cn";
import { getClientPlan, type ClientPlan } from "@/lib/entitlements/client";
import { givenPlusEnds } from "@/lib/entitlements/keepPlus";
import { cachedPremiumTier } from "@/lib/entitlements/usePremiumTier";
import { PLUS_ROWS, PRO_ROWS, SOON_LABEL, rowsHere } from "@/lib/premium/plusRows";
import { useDesktopApp } from "@/lib/desktop/useDesktopApp";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { FeatureShowcase, type ShowcaseItem } from "@/components/premium/FeatureShowcase";
import { PREMIUM_CTA, PREMIUM_GHOST } from "@/components/premium/PremiumUI";
import { deviceDateLocale } from "@/lib/i18n/deviceDates";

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

  if (!plan || plan.tier === "free") {
    return (
      <div className="dark-island flex min-h-[70dvh] items-center justify-center bg-night px-6">
        <p className="animate-pulse font-sans text-ui text-paper/50">
          {t("ui.loadingYourPlan")}
        </p>
      </div>
    );
  }

  return <PlanView plan={plan} />;
}

/** The plan, drawn. Apart from the loading so it can be rendered from a
 *  known plan (a subscriber's, once read; a sample, in a design check). */
export function PlanView({ plan }: { plan: ClientPlan }) {
  const { t } = useTranslate();
  const isPro = plan.tier === "pro";
  const name = t(isPro ? "profile.badge.pro" : "plus.badge");
  const lede = t(isPro ? "premium.proLede" : "premium.plusLede");
  const desktopApp = useDesktopApp();
  // What it opens, in the paywall's own rows and words, in all twenty-one
  // languages (build 89 note 12): lib/premium/plans.ts is written in English
  // and German only, and the apps' export resolved it once, in English. A
  // Plus poster carries its row, so its sheet can show the feature itself.
  const features: ShowcaseItem[] = useMemo(
    () =>
      isPro
        ? PRO_ROWS.map((r) => ({ id: r.id, title: t(r.name), sub: t(r.body), soon: r.soon }))
        : rowsHere(PLUS_ROWS, { desktopApp }).map((r) => ({ id: r.id, title: t(r.name), sub: t(r.body), row: r })),
    [isPro, desktopApp, t],
  );
  const bill = billing(plan, t);
  const source = sourceLabel(plan.source, t);
  const delay = (i: number) => ({ animationDelay: `${i * 90}ms` });

  return (
    <div className="dark-island relative min-h-[calc(100dvh-72px)] overflow-hidden bg-night pb-14 md:pb-20">
      {/* The paywall's library, black and white, falling into the page, with the plan's name on it and the walker beside it. */}
      <div className="relative mx-auto h-[300px] w-full max-w-[680px] overflow-hidden md:h-[340px]">
        {/* eslint-disable-next-line @next/next/no-img-element -- carried in the apps, served as it is. */}
        <img
          src={ART.plus.webp}
          alt=""
          width={ART.plus.width}
          height={ART.plus.height}
          decoding="async"
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover object-[20%_100%] rtl:object-[100%_100%] md:object-bottom md:rtl:object-bottom"
        />
        <div
          aria-hidden
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(75% 55% at 50% 0%, rgba(255,255,255,0.14), rgba(255,255,255,0) 72%), linear-gradient(to bottom, rgb(16 16 19 / 0.5) 0%, rgb(16 16 19 / 0) 30%, rgb(16 16 19 / 0.45) 62%, var(--color-night) 100%)",
          }}
        />
        <div
          aria-hidden
          className="absolute inset-0 hidden sm:block"
          style={{ background: "linear-gradient(to right, var(--color-night), transparent 16%, transparent 84%, var(--color-night))" }}
        />
        <div className="reveal-rise absolute inset-x-0 bottom-2 px-5 md:px-8" style={delay(0)}>
          <p className="font-sans text-caption font-semibold text-paper/70">{t("ui.yourPlan")}</p>
          <h1 className="mt-1 text-[36px] font-semibold leading-[1.1] tracking-[-0.01em] text-paper [text-shadow:0_0_26px_rgba(255,255,255,0.26),0_2px_12px_rgba(0,0,0,0.6)] md:text-display-sm">
            {name}
          </h1>
          <p className="mt-1.5 max-w-[460px] font-sans text-ui leading-relaxed text-paper/75 [text-shadow:0_1px_8px_rgba(0,0,0,0.7)]">{lede}</p>
        </div>
      </div>

      <div className="relative mx-auto w-full max-w-[680px] px-5 md:px-8">
        {/* Status */}
        {/* Given Plus says so once, over its end: "Complimentary" stood in two tiles, and out of one of them on a phone. */}
        <div className={cn("reveal-rise mt-5 grid gap-2", wasGiven(plan) ? "grid-cols-2" : "grid-cols-3")} style={delay(1)}>
          <StatTile label={t("ui.plan")} value={isPro ? "Pro" : "Plus"} />
          {wasGiven(plan) ? null : <StatTile label={t("ui.accessVia")} value={source} />}
          <StatTile label={bill.label} value={bill.value} />
        </div>

        {/* What it opens */}
        <div className="reveal-rise mt-7" style={delay(2)}>
          <p className="font-sans text-caption font-semibold text-paper/55">{t("ui.whatSIncluded")}</p>
          <FeatureShowcase items={features} soonLabel={t(SOON_LABEL)} label={t("ui.whatSIncluded")} owned className="mt-2.5" />
        </div>

        {/* Actions */}
        <div className="reveal-rise mt-8 grid gap-3 sm:grid-cols-2" style={delay(3)}>
          <Link href="/prayers/today" className={PREMIUM_CTA}>
            {t("ui.backToReading")}
          </Link>
          {/* Given Plus with an end can be kept (his word, 2026-12-25); anything billed is managed. A gift keeps the way to
              manage: a member who pays reads "gift" here too, from the day they open one to their next renewal. */}
          {givenPlusEnds(plan) ? (
            <Link href="/pricing" className={PREMIUM_GHOST}>
              {t("plus.screen.keepIt")}
            </Link>
          ) : plan.source !== "comp" ? (
            <Link href="/pricing" className={PREMIUM_GHOST}>
              {t("ui.manageSubscription")}
            </Link>
          ) : null}
        </div>
        {plan.source === "comp" && (
          <p className="reveal-rise mt-4 text-center font-sans text-caption text-paper/45" style={delay(3)}>
            {t("ui.complimentaryAccessWithOurThanks")}
          </p>
        )}
      </div>
    </div>
  );
}

/** One fact of the plan, quiet: what it is, how it came, when it renews. */
function StatTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[14px] bg-paper/[0.05] p-3">
      <p className="font-sans text-caption text-paper/55">{label}</p>
      <p className="mt-1 font-sans text-detail font-semibold leading-snug text-paper">{value}</p>
    </div>
  );
}
