"use client";

// The Plus paywall as the owner locked it (1.8): round 10 merged, "kept by
// those it helps, then the features working, then the plans", refined and
// locked as R2 on 2026-10-27 (boards/purify-master/variants/10b-paywall.png):
// the features in depth as you scroll, the plans and the button held at the
// bottom, and the billed price the big number with what it comes to a month
// small beside it, which is what App Review looks for.
//
// Four parts, shared by the three places the paywall stands: the upgrade
// sheet a lock opens (components/billing/UpgradeModal.tsx), the apps' full
// screen at /pricing (components/billing/PlusPaywall.tsx) and the website's
// /pricing (components/billing/WebPaywall.tsx).
//
//   KeptHero         our own picture of the library (public/art/plus.v2.webp;
//                    the scribe of St Prochorus's icon stood here until
//                    2.1), and why Plus exists:
//                    "Purify is kept by those it helps", with the app's own
//                    line under it (plus.footer).
//   PlusFeatureRows  every Plus feature, each with a small working picture,
//                    in the app's own words (lib/premium/plusRows.ts), and
//                    since r3-07 A each ending in Try it: the feature's own
//                    screen for a moment (components/billing/PlusTry.tsx).
//   PlusReviews      two or three of the stores' own reviews, word for word,
//                    after the features and before the plans (the owner's
//                    second round, 2026-10-28; lib/premium/paywallReviews.ts).
//   PlansDock        the plans, the price, the trial, the button and the
//                    small print, held at the bottom while the rows scroll.
//
// Every figure in the dock is the store's (lib/billing/offers.ts): the price
// it bills, the month a year comes to, the trial it grants this reader, and
// so the button's own words, "Start 7 days free" only where the store gives
// this reader seven days. None is written here. "Kept by those it helps" is
// the headline and its line, as the design draws it; the reviews are real
// ones, quoted as written, and there are no reader counts.
//
// Black, white and grey (the owner, 2026-10-28: "that yellow is vibe
// coded"): where something must stand out, the chosen plan and the feature a
// reader came for, it is white with a soft white glow.

import { ART } from "@/lib/art/art";
import Link from "next/link";
import { useId, type CSSProperties, type ReactNode } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { STORE_NAME, Stars } from "@/components/marketing/storeBits";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { FeatureMark, PREMIUM_CTA, SoonPill } from "@/components/premium/PremiumUI";
import { offeredPlans, savingsPct, type Plan, type PlusOffers, type TrialPeriod } from "@/lib/billing/offers";
import { cn } from "@/lib/cn";
import { dateLocale } from "@/lib/i18n/deviceDates";
import type { LocaleCode } from "@/lib/i18n/locales";
import { paywallReviews } from "@/lib/premium/paywallReviews";
import { UPGRADE_CREDIT_CENTS, dollars, type LifetimeQuote } from "@/lib/premium/lifetime";
import { plusRowsLedBy, rowLeads, rowsHere } from "@/lib/premium/plusRows";
import { useDesktopApp } from "@/lib/desktop/useDesktopApp";
import { LegalLink } from "@/components/legal/LegalLink";

/* ── The library, and why ────────────────────────────────────────────────── */

/**
 * The library at night and one reader walking in it, falling into the page
 * (2.1, at his yes of 2026-12-27). Carried in the apps (public/art), so it is
 * there the moment the screen is. `crop` says where the picture stands in its
 * box, so that the walker is clear of the words.
 */
export function LibraryPicture({ className, crop = "inset-0 h-full object-bottom", children }: { className?: string; crop?: string; children?: ReactNode }) {
  return (
    <div aria-hidden className={cn("relative overflow-hidden", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element -- carried in the apps, served as it is. */}
      <img
        src={ART.plus.webp}
        alt=""
        width={ART.plus.width}
        height={ART.plus.height}
        decoding="async"
        fetchPriority="high"
        className={cn("paywall-glow-in absolute w-full object-cover", crop)}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(75% 60% at 50% 0%, rgba(255,255,255,0.14), rgba(255,255,255,0) 72%), linear-gradient(to bottom, rgb(16 16 19 / 0.4) 0%, rgb(16 16 19 / 0) 26%, rgb(16 16 19 / 0) 34%, var(--color-night) 92%)",
        }}
      />
      <div
        className="absolute inset-0 hidden sm:block"
        style={{ background: "linear-gradient(to right, var(--color-night), transparent 16%, transparent 84%, var(--color-night))" }}
      />
      {children}
    </div>
  );
}

/**
 * The sheet's strip is low and its words stand on the lower half, so on a phone
 * the picture is drawn larger than the strip, from its foot: the walker above
 * the words in every language, and beside the aisle's middle, away from where a
 * line begins (from the other side in Arabic and Urdu). On a computer the
 * strip is tall enough for the whole aisle.
 */
const SHEET_CROP = "inset-x-0 -top-[40%] h-[140%] object-[8%_50%] rtl:object-[92%_50%] lg:inset-0 lg:h-full lg:object-[50%_60%] lg:rtl:object-[50%_60%]";

/**
 * On the light palettes the sheet is paper and its words are ink, which the dark
 * library under them would hide: there the page rises over the picture's foot
 * before the words begin.
 */
const PAPER_RISES = "linear-gradient(to top, var(--color-night) 24px, color-mix(in srgb, var(--color-night) 68%, transparent) 92px, transparent 160px)";

/**
 * "Purify is kept by those it helps", over the library. In the sheet it runs
 * from edge to edge of the sheet; on the apps' screen it is held to a phone's
 * width. `eyebrow` names the plan above it where nothing else on the screen
 * does (the apps' screen; the sheet's own title bar says Purify Plus).
 */
export function KeptHero({
  place,
  eyebrow,
  heading: Heading = "h2",
  className,
}: {
  place: "sheet" | "screen";
  eyebrow?: string;
  heading?: "h1" | "h2";
  /** Where it stands in its place (2.0: the left of the computer's wide paywall, components/billing/UpgradeModal.tsx). */
  className?: string;
}) {
  const { t } = useTranslate();
  const sheet = place === "sheet";
  return (
    <div className={cn("relative", sheet ? "-mx-5" : "mx-auto w-full max-w-[600px]", className)}>
      {/* On a computer, where the sheet's paywall is wide (2.0), the picture fills what the plans
          leave of the column, so the plans stand whole at any height of screen. */}
      <LibraryPicture className={sheet ? "h-[196px] lg:h-auto lg:min-h-[120px] lg:flex-1" : "h-[min(36svh,288px)]"} crop={sheet ? SHEET_CROP : undefined}>
        {sheet ? <div className="absolute inset-0 hidden [html[data-reading-mode=parchment]_&]:block" style={{ background: PAPER_RISES }} /> : null}
      </LibraryPicture>
      <div className={cn("relative -mt-[88px] px-5", !sheet && "mx-auto max-w-[520px] sm:px-6")}>
        {eyebrow ? (
          // Over the picture's foot: at 70 percent of the ink "Purify Plus" read 4.47:1 on
          // Candlelight there (the gate's final run, 2026-11-12); at 75 it is 4.85:1 at its least
          // on the five palettes and the seventeen looks.
          <p className="paywall-in font-sans text-caption font-semibold text-paper/75 [text-shadow:0_1px_8px_rgba(0,0,0,0.6)]" style={{ animationDelay: "80ms" }}>
            {eyebrow}
          </p>
        ) : null}
        <Heading
          className="paywall-in paywall-title max-w-[340px] text-balance font-heading text-[26px] font-bold leading-[1.12] text-paper"
          style={{ animationDelay: "120ms" }}
        >
          {t("plus.kept.title")}
        </Heading>
        {/* Where the title takes one line (Arabic), this line rises onto the
            picture's foot (the scribe's, then): on paper it read 3.77 to 4.04:1 there, on
            Light and the light looks, at 390, 800 and 1032. On paper it is
            inked at 80 (75 still read 4.20); the dark palettes passed and
            keep 70. */}
        <p
          className="paywall-in mt-2 max-w-[420px] font-sans text-[13.5px] leading-[1.45] text-paper/70 [html[data-reading-mode=parchment]_&]:text-paper/80"
          style={{ animationDelay: "200ms" }}
        >
          {t("plus.footer")}
        </p>
      </div>
    </div>
  );
}

/* ── The features, in depth ──────────────────────────────────────────────── */

/**
 * A feature's small picture: the Greek word itself, a reading page's "Aa",
 * or the feature's mark, every one on the same grey tile. The owner's note
 * 39 of build 80: "the A is black and everything else is gray", the
 * Candlelight row's tile stood on Candlelight's own black. Candlelight
 * itself is now one tap away, in that row's live look.
 */
function FeaturePicture({ id }: { id: string }) {
  const box = "grid h-[66px] w-[66px] shrink-0 place-items-center overflow-hidden rounded-[14px] bg-paper/[0.08] text-paper";
  if (id === "word-study") {
    return (
      <span aria-hidden className={box}>
        <span lang="grc" dir="ltr" className="font-serif text-[19px] font-semibold">
          λόγος
        </span>
      </span>
    );
  }
  if (id === "reading-modes") {
    return (
      <span aria-hidden className={box}>
        <span className="font-serif text-[26px]">Aa</span>
      </span>
    );
  }
  return (
    <span aria-hidden className={cn(box, "text-paper/85")}>
      <FeatureMark id={id} size={26} />
    </span>
  );
}

/**
 * One feature, with its picture. `lit` is the one a reader came for: white,
 * softly glowing. With `onTry` it ends in Try it (r3-07 A): the feature's
 * own screen, for a moment, in the Plus page (components/billing/PlusTry.tsx),
 * and a tap anywhere on the row does the same.
 *
 * The rows no longer rise in one after another. The owner's photo of build
 * 80 (his note 39) shows a tall empty gap where the fifth row stands, Listen
 * offline: the last of the five that rose in turn, each from nothing, and the
 * only one wholly below the sheet's fold when it opens, which is the likeliest
 * reason its entrance was never painted. The list rises as one block now
 * (PlusFeatureRows), so no row's showing waits on an animation of its own.
 */
export function FeatureRow({
  id,
  name,
  body,
  soon,
  keep,
  lit = false,
  onTry,
  children,
}: {
  id: string;
  name: string;
  body: string;
  soon?: string;
  keep?: string | null;
  lit?: boolean;
  /** Try this feature: the row ends in Try it. */
  onTry?: () => void;
  children?: ReactNode;
}) {
  const { t } = useTranslate();
  const nameId = useId();
  return (
    <li
      data-plus-feature={id}
      data-lit={lit ? "" : undefined}
      className={cn(
        "relative flex items-center gap-3.5 rounded-[18px] p-3 ring-1 ring-inset",
        lit ? "bg-paper/[0.07] ring-paper/50 shadow-[0_0_30px_-10px_rgba(255,255,255,0.5)]" : "bg-paper/[0.035] ring-paper/[0.08]",
        onTry && "has-[button:active]:bg-paper/[0.07]",
      )}
    >
      <FeaturePicture id={id} />
      <div className="min-w-0 flex-1">
        <p id={nameId} className="font-sans text-[15px] font-semibold leading-snug text-paper">
          {name}
          {soon ? <SoonPill label={soon} /> : null}
        </p>
        <p className="mt-0.5 font-sans text-[13px] leading-[1.4] text-paper/60">{body}</p>
        {children}
        {keep ? <p className="mt-1.5 font-sans text-caption leading-[1.45] text-paper/45">{keep}</p> : null}
        {onTry ? (
          // The whole row is the button's (its ::after covers the row), and
          // it is named with the feature, so "Try it" is never said alone.
          // The mock checker measures a control by its own box, 20px tall
          // here, and cannot see a reach drawn by ::after: the allowance
          // tells it, with the reason (scripts/mock-check.mjs, "target").
          <button
            type="button"
            onClick={onTry}
            aria-describedby={nameId}
            data-plus-try-open={id}
            data-mock-allow="target"
            data-mock-why="the whole row is this button's: its ::after covers the row, which is taller than 44px"
            className="mt-1.5 inline-flex cursor-pointer items-center gap-0.5 font-sans text-[13px] font-semibold text-paper after:absolute after:inset-0 after:rounded-[18px] after:content-[''] focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-paper/70"
          >
            {t("plus.try.open")}
            <ChevronRight size={14} className="rtl:-scale-x-100" />
          </button>
        ) : null}
      </div>
    </li>
  );
}

/**
 * Every Plus feature, in depth (lib/premium/plusRows.ts). The one a lock
 * opened the sheet on leads, lit, in the words the sheet has always had for
 * that lock: its headline, what it does, and what stays free beside it. With
 * none, the free core is said once under the list, as the sheet always said it.
 *
 * With `onTry`, every row ends in Try it (r3-07 A, the owner's notes 8 and
 * 39: every one of them, in depth). The list rises in as one block.
 */
export function PlusFeatureRows({
  lead,
  onTry,
  upTo,
  className,
}: {
  lead?: string | null;
  /** Try a feature (components/billing/PlusTry.tsx): called from the tap itself. */
  onTry?: (id: string) => void;
  /** Draw only the first `upTo` rows (the upgrade sheet as it rises, lib/premium/sheetParts.ts); the line under the list comes with the last. */
  upTo?: number;
  className?: string;
}) {
  const { t } = useTranslate();
  const desktopApp = useDesktopApp();
  const rows = rowsHere(plusRowsLedBy(lead), { desktopApp });
  const ledBy = rowLeads(lead, { desktopApp });
  const all = upTo === undefined || upTo >= rows.length;
  return (
    <div className={className}>
      <ul className="paywall-in flex flex-col gap-2.5" style={{ animationDelay: "280ms" }} aria-label={t("plus.sheet.title")}>
        {(all ? rows : rows.slice(0, upTo)).map((row, i) => {
          const lit = ledBy && i === 0;
          const name = lit && row.title ? t(row.title) : t(row.name);
          return (
            <FeatureRow
              key={row.id}
              id={row.id}
              name={name}
              body={t(row.body)}
              lit={lit}
              keep={lit && row.keep ? t(row.keep) : null}
              onTry={onTry ? () => onTry(row.id) : undefined}
            />
          );
        })}
      </ul>
    </div>
  );
}

/* ── What readers say ────────────────────────────────────────────────────── */

/**
 * Two or three of the stores' own reviews (lib/premium/paywallReviews.ts),
 * quiet, after the features and before the plans: each with the stars its
 * reviewer gave, the name as the store shows it, and the store. The words are
 * the reviewer's, as written, and they are a quotation in English: marked as
 * English, and set left to right on every page, Arabic and Urdu too, so the
 * marks stay where the reviewer put them. Only the stars' label is the
 * reader's language. No title and no month, to keep them quiet.
 */
export function PlusReviews({ className }: { className?: string }) {
  const { t } = useTranslate();
  const reviews = paywallReviews();
  if (reviews.length === 0) return null;
  return (
    <div className={className} data-plus-reviews="">
      <p className="font-sans text-caption font-semibold text-paper/55">{t("home.reviews.title")}</p>
      <ul
        aria-label={t("home.reviews.region")}
        className="mt-2 divide-y divide-paper/[0.07] rounded-[18px] bg-paper/[0.025] px-3.5 ring-1 ring-inset ring-paper/[0.06]"
      >
        {reviews.map((r) => (
          <li key={r.id} data-plus-review={r.id} className="py-3">
            <figure dir="ltr">
              <span className="block opacity-70">
                <Stars label={t("home.apps.outOfFive", { rating: r.stars.toFixed(1) })} count={r.stars} outOf={5} size={11} tone="ink" />
              </span>
              <blockquote lang="en" dir="ltr" className="mt-1.5 font-serif text-[13.5px] leading-[1.5] text-paper/75">
                {`“${r.quote}”`}
              </blockquote>
              <figcaption className="mt-1.5 font-sans text-[13px] leading-snug text-paper/45">
                <span lang="en" dir="ltr" className="font-semibold text-paper/65">
                  {r.name}
                </span>
                {" · "}
                {STORE_NAME[r.store]}
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ── The plans, held at the bottom ───────────────────────────────────────── */

/** A trial's length in the reader's language: days in the app's own count words, a month or a year by the device. */
function trialWords(period: TrialPeriod, tn: (k: string, n: number) => string, locale: LocaleCode): string {
  if (period.unit === "day") return tn("plans.days", period.count);
  try {
    return new Intl.NumberFormat(dateLocale(locale), { style: "unit", unit: period.unit, unitDisplay: "long" }).format(period.count);
  } catch {
    return `${period.count} ${period.unit}${period.count === 1 ? "" : "s"}`;
  }
}

/** A whole percent the way the reader's language writes one: "40%", "40 %", "%40". */
function percentWords(pct: number, locale: LocaleCode): string {
  try {
    return new Intl.NumberFormat(dateLocale(locale), { style: "percent", maximumFractionDigits: 0 }).format(pct / 100);
  } catch {
    return `${pct}%`;
  }
}

/** Yearly and Monthly, the chosen one white and softly lit; the year carries what it saves. */
/**
 * Plus for life on the website's Plus tab (2.0; his words of 2026-11-30,
 * docs/plans/v2.0/founding-lifetime.md): a third choice beside Monthly and
 * Yearly, the price the server quoted this reader (lib/premium/lifetime.ts),
 * and its own action. Never in the apps, whose stores bill digital goods.
 */
export type LifeDock = {
  quote: LifetimeQuote;
  on: boolean;
  onPick: (on: boolean) => void;
  onBuy: () => void;
};

function PlanSwitch({
  plans,
  plan,
  onPlan,
  save,
  life,
}: {
  plans: Plan[];
  plan: Plan;
  onPlan: (p: Plan) => void;
  save: string | null;
  life?: Pick<LifeDock, "on" | "onPick">;
}) {
  const { t } = useTranslate();
  // Three choices share the row with Plus for life: Yearly, which carries its
  // saving, is given the room for its whole name (checkMock's cut rule, 360 wide).
  // With two, the row is halved, and Yearly grows past its half where its
  // whole name needs it: a phone cut it in fourteen of the 21 languages.
  // Monthly keeps its whole name too, and at a phone's larger letters stands
  // under Yearly where the two no longer fit side by side (2.1).
  const choice = (on: boolean, wide = false, whole = false) =>
    cn(
      "paywall-choice flex min-h-11 min-w-0 items-center justify-center gap-1.5 rounded-pill px-2 font-sans text-[14.5px] font-semibold",
      wide ? "flex-[1.8]" : "flex-1",
      whole && "min-w-fit",
      life && "px-1 text-[13.5px]",
      on ? "bg-paper text-night shadow-[0_0_18px_-4px_rgba(255,255,255,0.55)]" : "text-paper/60 hover:text-paper",
    );
  return (
    <div className={cn("flex gap-1 bg-paper/[0.04] p-1 ring-1 ring-inset ring-paper/10", life ? "rounded-pill" : "flex-wrap rounded-[26px]")}>
      {plans.map((p) => {
        const on = p === plan && !life?.on;
        return (
          <button
            key={p}
            type="button"
            onClick={() => {
              life?.onPick(false);
              onPlan(p);
            }}
            aria-pressed={on}
            className={choice(on, !!life && p === "yearly" && !!save, !life && !!save)}
          >
            <span className="truncate">{t(p === "yearly" ? "plus.plan.yearly" : "plus.plan.monthly")}</span>
            {p === "yearly" && save ? (
              <span
                className={cn(
                  "paywall-choice shrink-0 whitespace-nowrap rounded-pill py-0.5 text-[11px] font-bold",
                  life ? "px-1.5" : "px-2",
                  on ? "bg-night text-paper" : "bg-paper text-night",
                )}
              >
                {t("plus.plan.save", { pct: save })}
              </span>
            ) : null}
          </button>
        );
      })}
      {life ? (
        <button type="button" onClick={() => life.onPick(true)} aria-pressed={life.on} className={choice(life.on)}>
          <span className="truncate">{t("plus.plan.life")}</span>
        </button>
      ) : null}
    </div>
  );
}

/** Plus for life, chosen: the price once, the founders' places or the credit, and what it is. */
function LifePlan({ quote }: { quote: LifetimeQuote }) {
  const { t } = useTranslate();
  const founding = quote.foundingLeft > 0;
  return (
    <div data-life-plan="">
      <div className="mt-3 flex items-baseline justify-between gap-3">
        <p className="font-sans text-[20px] font-bold leading-tight tracking-[-0.01em] text-paper tabular-nums">
          {t("plus.life.once", { price: dollars(quote.youPay) })}
        </p>
        {founding ? (
          <p className="shrink-0 font-sans text-[13px] text-paper/65 tabular-nums">
            {t("plus.life.left", { left: quote.foundingLeft, places: quote.foundingPlaces })}
          </p>
        ) : null}
      </div>
      <p className="mt-0.5 font-sans text-[13px] leading-snug text-paper/70">
        {founding
          ? t("plus.life.foundingLine", { price: dollars(quote.cents) })
          : quote.credit
            ? t("plus.life.creditLine", { credit: dollars(UPGRADE_CREDIT_CENTS[quote.credit]) })
            : t("plus.life.line")}
      </p>
    </div>
  );
}

/** Where a subscription is bought: an app store in the apps, the web checkout on the website. */
export type BuyPlace = "store" | "web";

/**
 * What stays free, said once where Plus is sold (2.1, the fifty, 44, his word "do recommended"): the
 * line that stood faint at the foot of the list, in its own words, just above the button.
 */
export function StaysFree({ className }: { className?: string }) {
  const { t } = useTranslate();
  return (
    <p data-dock-keep="" className={cn("text-center font-sans text-[13px] leading-[1.45] text-paper/65", className)}>
      {t("plus.general.keep")}
    </p>
  );
}

/**
 * The plans, the price, the trial, the action and the small print, held at
 * the bottom while the features scroll (the caller makes it sticky).
 *
 * The billed price is the big number and what a year comes to a month the
 * small one, both as the store formats them. The trial is said only when the
 * store grants it to this reader, and then the action says it too: "Start 7
 * days free", the owner's pick B on sheet 3 of his second round (2026-10-28),
 * in the store's length and the reader's language; with no trial it says
 * "Join Plus". With no offers (signed out, no billing, the store did not
 * answer) no price is shown at all, never a remembered one, and the action
 * leads to /pricing (`href`).
 *
 * The small print says what the action commits to in the store's price, that
 * it renews automatically until it is cancelled (App Review looks for that
 * line), then who bills it and that it can be cancelled any time, in the
 * words the paywall has always used.
 *
 * Its fill is solid, with no blur: the features scroll under it, a feature's
 * title showed faintly through the old 90% glass, and the app keeps blur off
 * anything over a moving page (the Bible pill, the saint page).
 */
export function PlansDock({
  offers,
  plan,
  onPlan,
  tier = "plus",
  place,
  busy,
  note,
  onBuy,
  href,
  onRestore,
  onNavigate,
  more,
  className,
  style,
  life,
  keepClassName,
}: {
  offers: PlusOffers | null;
  plan: Plan;
  onPlan: (p: Plan) => void;
  tier?: "plus" | "pro";
  place: BuyPlace;
  /** What is under way: a purchase or a restore. */
  busy: "buy" | "restore" | null;
  /** A message above the action: a failure, a restore that found nothing, a word about two plans. */
  note?: ReactNode;
  onBuy?: () => void;
  /** Instead of buying here, the action goes here. */
  href?: string;
  /** Restore purchases, where the store can (the apps). */
  onRestore?: () => void;
  /** Called as a link leaves (the sheet closes). */
  onNavigate?: () => void;
  /** One more link at the end of the row (See all plans, in the sheet). */
  more?: ReactNode;
  className?: string;
  style?: CSSProperties;
  /** Plus for life, on the website's Plus tab only (2.0). */
  life?: LifeDock;
  /** Where the dock leaves the line of what stays free to the end of the list (ReadyBottom, on the website's page). */
  keepClassName?: string;
}) {
  const { t, tn, locale } = useTranslate();
  const lifeOn = life?.on === true;
  const plans = offers ? offeredPlans(offers) : [];
  const chosen = offers ? (offers[plan] ?? null) : null;
  const pct = offers ? savingsPct(offers) : null;
  const save = pct != null ? percentWords(pct, locale) : null;
  const yearly = plan === "yearly";
  const billed = chosen ? t(yearly ? "plus.perYear" : "plus.perMonth", { price: chosen.price }) : null;
  const trial = chosen?.trial ? trialWords(chosen.trial, tn, locale) : null;
  // The store's own trial, when it grants this reader one, in the button too.
  const join = trial ? t("plus.cta.trial", { trial }) : t(tier === "pro" ? "plus.cta.joinPro" : "plus.cta.join");
  const action = cn(PREMIUM_CTA, "mt-3.5 min-h-[50px] w-full text-[16px]");
  // What the action commits to, in the store's own price, that it renews
  // until cancelled, then how it is billed and that it can be cancelled: the
  // line every selling state of the paywall carries.
  const terms = chosen
    ? trial
      ? t(yearly ? "plus.fine.trialYear" : "plus.fine.trialMonth", { trial, price: chosen.price })
      : t(yearly ? "plus.fine.year" : "plus.fine.month", { price: chosen.price })
    : null;
  const cancel = place === "store" ? t("plus.billedThroughStore") : chosen ? t("plus.billedOnWeb") : null;
  const renews = terms || cancel ? t("plus.fine.renews") : null;
  // 44 by 44 to the touch, however short the word ("Terms" is 34px wide).
  const links = "inline-flex min-h-11 min-w-11 items-center justify-center transition-colors hover:text-paper";

  return (
    <div
      className={cn("rounded-t-[26px] border-t border-paper/10 bg-night-soft px-5 pt-4", className)}
      style={style}
      data-plans-dock=""
    >
      <div className="mx-auto w-full max-w-[520px]">
        {plans.length > 1 || life ? <PlanSwitch plans={plans} plan={plan} onPlan={onPlan} save={save} life={life} /> : null}

        {life && lifeOn ? <LifePlan quote={life.quote} /> : null}

        {!lifeOn && chosen && billed ? (
          <>
            <div className={cn("flex items-baseline justify-between gap-3", plans.length > 1 && "mt-3")}>
              <p className="font-sans text-[20px] font-bold leading-tight tracking-[-0.01em] text-paper tabular-nums">{billed}</p>
              {yearly && chosen.perMonth ? (
                <p className="shrink-0 font-sans text-[13px] text-paper/55 tabular-nums">{t("plus.perMonth", { price: chosen.perMonth })}</p>
              ) : null}
            </div>
            <p className="mt-0.5 font-sans text-[13px] leading-snug text-paper/70">
              {trial
                ? t(yearly ? "plus.plan.trialYearly" : "plus.plan.trialMonthly", { trial })
                : t(yearly ? "plus.plan.billedYearly" : "plus.plan.billedMonthly")}
            </p>
          </>
        ) : null}

        {note}

        <StaysFree className={cn((plans.length > 1 || life || (!lifeOn && chosen && billed) || note) && "mt-3.5", keepClassName)} />

        {href ? (
          <Link href={href} onClick={onNavigate} className={action}>
            {join}
          </Link>
        ) : life && lifeOn ? (
          <button type="button" onClick={life.onBuy} disabled={busy !== null} className={action}>
            {busy === "buy" ? t("plus.opening") : t(life.quote.foundingLeft > 0 ? "plus.life.ctaFounding" : "plus.life.cta")}
          </button>
        ) : (
          <button type="button" onClick={onBuy} disabled={!chosen || busy !== null} className={action}>
            {busy === "buy" ? t("plus.opening") : join}
          </button>
        )}

        {/* The small print stands just under the button's soft white glow,
            which lights the dock's ground under its first line: at 45 (each
            palette's faint floor) "Renews automatically until you cancel"
            read 4.23 to 4.37:1 there on Dark, True black, Candlelight and
            Monastery (build 95, the Discover walk). At 65 it holds 4.5:1 on
            every palette and look, by the pixels; at 62 Candlelight still
            read 4.37. The words are the same. */}
        {lifeOn ? (
          // One payment: nothing renews, so no renewal line; what it is, and who bills it.
          <p className="mt-2 text-center font-sans text-[13px] leading-[1.45] text-paper/65">{t("plus.life.fine")}</p>
        ) : terms || cancel ? (
          <p className="mt-2 text-center font-sans text-[13px] leading-[1.45] text-paper/65">
            {[terms, renews, cancel].filter(Boolean).join(" ")}
          </p>
        ) : null}

        <div className="mt-0.5 flex flex-wrap items-center justify-center gap-x-4 font-sans text-[13px] font-semibold text-paper/55">
          {onRestore ? (
            <button type="button" onClick={onRestore} disabled={busy !== null} className={cn(links, "disabled:opacity-50")}>
              {busy === "restore" ? t("plus.restoring") : t("plus.restore")}
            </button>
          ) : null}
          <LegalLink doc="terms" className={links}>
            {t("shop.terms")}
          </LegalLink>
          <LegalLink doc="privacy" className={links}>
            {t("footer.privacy")}
          </LegalLink>
          {more}
        </div>
      </div>
    </div>
  );
}

/** A message in the dock: a failure, or a restore that found nothing. */
export function DockNote({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="mt-3 text-center font-sans text-caption leading-relaxed text-crimson-soft">
      {children}
    </p>
  );
}
