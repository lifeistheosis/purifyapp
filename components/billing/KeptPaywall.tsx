"use client";

// The pieces the page of Purify Plus is made of, wherever it stands: the upgrade sheet a lock opens
// (components/billing/UpgradeModal.tsx), the apps' full screen at /pricing (components/billing/PlusPaywall.tsx), the
// website's /pricing (components/billing/WebPaywall.tsx) and a member's own plan (components/premium/PlanScreen.tsx).
//
//   PaywallScreen  the screen's ground, dark in every look.
//   PlusHead       the page's name and one quiet line, with the choice of Plus or Pro at its end.
//   PlusParts      what a reader gets, each part a tile that shows it (its own file, ./PlusParts.tsx).
//   ProRows        what Pro adds, as rows, with the terms of the EIKON Box.
//   KeptCard       why Plus exists, in his words of 1.8, "Purify is kept by those it helps", under our own picture of the
//                  library (public/art/plus.v2.webp).
//   PlusReviews    two or three of the stores' own reviews, word for word, after the parts and before the plans
//                  (lib/premium/paywallReviews.ts).
//   PlansDock      the plans, the price, the trial, the button and the small print, held at the bottom while the rest
//                  scrolls.
//
// Drawn anew for the update notes' N72 (his words, December 31: "a revamped purify plus paywall page"). Since 1.8 the page
// opened on the library with words laid over it, and the parts of Plus stood under it as a long grey list. What changed in the
// order: the parts come first, each shown, because the note asks for what a reader gets; the library and his words follow them,
// whole, with nothing written over the picture. What did not change: every word he locked, every legal line, and how a plan is
// chosen, priced and bought.
//
// Every figure in the dock is the store's (lib/billing/offers.ts): the price it bills, the month a year comes to, the trial it
// grants this reader, and so the button's own words, "Start 7 days free" only where the store gives this reader seven days.
// None is written here. The reviews are real ones, quoted as written, and there are no reader counts.
//
// Flat, in the one design's own colors: no light behind a thing, no shade over a picture, no gold.

import { ART } from "@/lib/art/art";
import Link from "next/link";
import { useEffect, useRef, type CSSProperties, type ReactNode, type RefObject } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { LegalLink } from "@/components/legal/LegalLink";
import { STORE_NAME, Stars } from "@/components/marketing/storeBits";
import { FeatureMark, PREMIUM_CTA, SoonPill } from "@/components/premium/PremiumUI";
import { Check } from "@/components/ui/icons/Check";
import { offeredPlans, savingsPct, type Plan, type PlusOffers, type TrialPeriod } from "@/lib/billing/offers";
import { cn } from "@/lib/cn";
import { dateLocale } from "@/lib/i18n/deviceDates";
import type { LocaleCode } from "@/lib/i18n/locales";
import { isNativeClient } from "@/lib/platform/native";
import { paywallReviews } from "@/lib/premium/paywallReviews";
import { PRO_TERMS, SOON_LABEL, type ProRow } from "@/lib/premium/plusRows";
import { UPGRADE_CREDIT_CENTS, dollars, type LifetimeQuote } from "@/lib/premium/lifetime";
import { useLargeLetters } from "@/lib/ui/largeLetters";
import { END_PX, stepAway, type Away } from "@/lib/ui/scrollAway";

/* ── The screen and its head ─────────────────────────────────────────────── */

/** The whole screen, wherever it stands: dark on every palette. */
export function PaywallScreen({ children }: { children: ReactNode }) {
  // No safe-pt here: the app layout's <main> already pads past the status bar, and stacking a second inset opened a dead band
  // above the name (owner report, 2026-07-12 screenshot).
  //
  // As tall as the room between the bars, and no taller: in the apps app/globals.css says what that room is for a page that is
  // dark in every look ("A short page in the apps does not scroll"). A full screen's height inside the frame's own padding put
  // the buy button under the fold on every phone; `min-h-full`, which stood here until the update notes' N72, was no height at
  // all, and a part of Plus opened by a member in a light look ended over a strip of the light page.
  //
  // A dark island: the screen is black on every palette, Parchment's too. And no look draws its picture at the foot here
  // (data-no-room, app/globals.css): it lay over the terms and Restore, which have to be read beside the button.
  return <div data-no-room="" className="dark-island flex min-h-[calc(100dvh-72px)] flex-col bg-page text-ink">{children}</div>;
}

/** The page's name and its line, with the choice of Plus or Pro (`children`) at the end of the name's own line, or under the two with large letters. */
export function PlusHead({ name, line, children, className }: { name: string; line: ReactNode; children?: ReactNode; className?: string }) {
  const large = useLargeLetters();
  return (
    <header className={className} data-plus-head="">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        {/* Purify Plus and Purify Pro: names, in English in every language. */}
        <h1 lang="en" dir="ltr" className="text-[28px] leading-[1.15] text-ink">{name}</h1>
        {large ? null : children}
      </div>
      <p className="ui-text mt-1 text-quiet">{line}</p>
      {large && children ? <div className="mt-3">{children}</div> : null}
    </header>
  );
}

/* ── What Pro adds ───────────────────────────────────────────────────────── */

/**
 * What Pro adds, in the reader's language (lib/premium/plusRows.ts,
 * PRO_ROWS: the plan's own rows, held to lib/premium/plans.ts by a test), each
 * with its mark. No picture of a Box: what is in one is never promised. Where
 * Pro is sold the rows are the ones that exist today (PRO_SOLD_ROWS); a
 * member's plan shows what is coming too, marked `soon` with its pill. Every
 * unmarked row is a REAL, live entitlement. The EIKON Box's terms stand under
 * them, as they always have.
 */
export function ProRows({ rows }: { rows: readonly ProRow[] }) {
  const { t } = useTranslate();
  return (
    <>
      <ul className="ui-group" aria-label={t("profile.badge.pro")}>
        {rows.map((row) => (
          <li key={row.id} data-plus-feature={row.id} className="flex gap-4 p-5">
            <span aria-hidden className="ui-plate grid shrink-0 place-items-center bg-fill text-ink">
              <FeatureMark id={row.id} size={24} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="ui-heading block">
                {t(row.name)}
                {row.soon ? <SoonPill label={t(SOON_LABEL)} /> : null}
              </span>
              <span className="ui-line mt-1 block">{t(row.body)}</span>
            </span>
          </li>
        ))}
      </ul>
      <p className="ui-caption mt-4">{t(PRO_TERMS)}</p>
    </>
  );
}

/* ── The library, and why ────────────────────────────────────────────────── */

/**
 * "Purify is kept by those it helps", under the library at night and one reader walking in it (2.1, at his yes of
 * 2026-12-27). The picture is whole, and the words stand under it, never on it. Carried in the apps (public/art). `fills` is
 * the wide sheet on a computer, where the picture takes what the plans under it leave of the column.
 */
export function KeptCard({ fills = false, className }: { fills?: boolean; className?: string }) {
  const { t } = useTranslate();
  return (
    <section data-plus-kept="" className={cn("ui-card overflow-hidden p-0", fills && "flex min-h-0 flex-col", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element -- carried in the apps, served as it is. */}
      <img
        src={ART.plus.webp}
        alt=""
        width={ART.plus.width}
        height={ART.plus.height}
        loading="lazy"
        decoding="async"
        className={cn("block w-full bg-fill object-cover", fills ? "min-h-0 flex-1 object-[50%_70%]" : "h-auto")}
      />
      <div className="p-5">
        <h2 className="ui-heading text-balance">{t("plus.kept.title")}</h2>
        <p className="ui-line mt-1">{t("plus.footer")}</p>
      </div>
    </section>
  );
}

/* ── What readers say ────────────────────────────────────────────────────── */

/**
 * Two or three of the stores' own reviews (lib/premium/paywallReviews.ts),
 * after the parts and before the plans: each with the stars its reviewer
 * gave, the name as the store shows it, and the store. The words are the
 * reviewer's, as written, and they are a quotation in English: marked as
 * English, and set left to right on every page, Arabic and Urdu too, so the
 * marks stay where the reviewer put them. Only the stars' label is the
 * reader's language. No title and no month, to keep them quiet.
 */
export function PlusReviews({ className }: { className?: string }) {
  const { t } = useTranslate();
  const reviews = paywallReviews();
  if (reviews.length === 0) return null;
  return (
    <section className={className} data-plus-reviews="">
      <h2 className="ui-heading">{t("home.reviews.title")}</h2>
      <ul aria-label={t("home.reviews.region")} className="ui-group mt-3 divide-y divide-line">
        {reviews.map((r) => (
          <li key={r.id} data-plus-review={r.id} className="p-5">
            <figure dir="ltr">
              <Stars label={t("home.apps.outOfFive", { rating: r.stars.toFixed(1) })} count={r.stars} outOf={5} size={13} tone="ink" />
              <blockquote lang="en" dir="ltr" className="mt-2 font-serif text-[16px] leading-[1.5] text-ink">
                {`“${r.quote}”`}
              </blockquote>
              <figcaption lang="en" dir="ltr" className="ui-caption mt-2">
                <span className="font-semibold text-ink">{r.name}</span>
                {" · "}
                {STORE_NAME[r.store]}
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </section>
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

/** A plan's own frame: the chosen one is ringed in the accent and carries the check. */
const planFrame = (on: boolean) =>
  cn(
    "paywall-choice flex min-h-11 min-w-0 flex-col items-stretch rounded-[14px] bg-fill px-3.5 pb-3 pt-2.5 text-start",
    on ? "shadow-[inset_0_0_0_2px_var(--accent)]" : "shadow-[inset_0_0_0_1px_var(--line)]",
  );

/**
 * One plan: its name, what it bills as the big number (a size less where its card is narrow, or it broke over two lines), and
 * what a year comes to a month and what it saves. `third`: one of three, where only the chosen one carries its mark, since a
 * third of a phone has no room for the name and an empty ring.
 */
function PlanFace({ name, price, small, save, on, alone = false, third = false }: { name: string; price: string | null; small?: string | null; save?: string | null; on: boolean; alone?: boolean; third?: boolean }) {
  return (
    <>
      <span className="flex min-h-[22px] items-center justify-between gap-2">
        <span className="min-w-0 font-sans text-[15px] font-semibold leading-[1.3] text-ink">{name}</span>
        {alone || (third && !on) ? null : (
          <span aria-hidden className="ui-check size-[22px] shrink-0" data-on={on ? "" : undefined}>
            <Check size={14} strokeWidth={2.8} />
          </span>
        )}
      </span>
      <span className={cn("mt-1 block", third && "lg:flex lg:flex-wrap lg:items-baseline lg:gap-x-3")}>
        {price ? (
          <span
            className={cn(
              "block text-balance font-sans text-[17px] font-bold leading-[1.2] tracking-[-0.01em] text-ink tabular-nums lg:text-[18px]",
              !third && "min-[390px]:text-[20px] min-[390px]:leading-[1.15]",
            )}
          >
            {price}
          </span>
        ) : null}
        {small || save ? (
          <span className={cn("ui-caption mt-1 flex flex-wrap gap-x-2 tabular-nums", third && "lg:mt-0")}>
            {small ? <span>{small}</span> : null}
            {save ? <span className="font-semibold text-ink">{save}</span> : null}
          </span>
        ) : null}
      </span>
    </>
  );
}

/**
 * The plans side by side, each with its own price in sight (Plus for life a third on the website). Until the update notes'
 * N72 the two names stood in a switch and only the chosen one's price was shown, so a reader had to tap to compare. One under
 * another where a phone's letters are a quarter larger or more, and where the three stand in a computer's card.
 */
function PlanChoice({
  offers,
  plans,
  plan,
  onPlan,
  save,
  life,
}: {
  offers: PlusOffers;
  plans: Plan[];
  plan: Plan;
  onPlan: (p: Plan) => void;
  save: string | null;
  life?: Pick<LifeDock, "on" | "onPick" | "quote">;
}) {
  const { t } = useTranslate();
  const large = useLargeLetters();
  const faces = plans.map((p) => {
    const offer = offers[p];
    return {
      p,
      name: t(p === "yearly" ? "plus.plan.yearly" : "plus.plan.monthly"),
      price: offer ? t(p === "yearly" ? "plus.perYear" : "plus.perMonth", { price: offer.price }) : null,
      small: p === "yearly" && offer?.perMonth ? t("plus.perMonth", { price: offer.perMonth }) : null,
      save: p === "yearly" && save ? t("plus.plan.save", { pct: save }) : null,
    };
  });
  // One plan alone is no choice: its price, said.
  if (faces.length === 1 && !life) {
    return (
      <div data-plan={faces[0].p} className={planFrame(false)}>
        <PlanFace {...faces[0]} on alone />
      </div>
    );
  }
  return (
    <div data-plan-choice="" className={cn("grid gap-2.5", large ? "grid-cols-1" : life ? "grid-cols-3 gap-2 lg:grid-cols-1" : "grid-cols-2")}>
      {faces.map(({ p, ...face }) => {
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
            data-plan={p}
            className={cn(planFrame(on), life && "px-3")}
          >
            <PlanFace {...face} on={on} third={!!life} />
          </button>
        );
      })}
      {life ? (
        <button type="button" onClick={() => life.onPick(true)} aria-pressed={life.on} data-plan="life" className={cn(planFrame(life.on), "px-3")}>
          <PlanFace
            name={t("plus.plan.life")}
            price={t("plus.life.once", { price: dollars(life.quote.youPay) })}
            small={life.quote.foundingLeft > 0 ? t("plus.life.left", { left: life.quote.foundingLeft, places: life.quote.foundingPlaces }) : null}
            on={life.on}
            third
          />
        </button>
      ) : null}
    </div>
  );
}

/** Plus for life, chosen: the founders' places or the credit, and what it is. Its price stands in its own card. */
function LifePlan({ quote }: { quote: LifetimeQuote }) {
  const { t } = useTranslate();
  const founding = quote.foundingLeft > 0;
  return (
    <p data-life-plan="" className="ui-caption mt-3 text-center">
      {founding
        ? t("plus.life.foundingLine", { price: dollars(quote.cents) })
        : quote.credit
          ? t("plus.life.creditLine", { credit: dollars(UPGRADE_CREDIT_CENTS[quote.credit]) })
          : t("plus.life.line")}
    </p>
  );
}

/** Where a subscription is bought: an app store in the apps, the web checkout on the website. */
export type BuyPlace = "store" | "web";

/**
 * What stays free, said once where Plus is sold (2.1, the fifty, 44, his word "do recommended"): the
 * line that stood faint at the foot of the list, in its own words, just above the button. On a short
 * phone the dock would leave the parts less room than it takes itself, so there the line stands at the
 * end of the list (KEEP_IN_DOCK, KEEP_IN_LIST), as on the website's phone page since 2.1.
 */
export function StaysFree({ className }: { className?: string }) {
  const { t } = useTranslate();
  return (
    <p data-dock-keep="" className={cn("ui-caption text-balance text-center", className)}>
      {t("plus.general.keep")}
    </p>
  );
}

/** Where the line of what stays free stands on a short phone: not in the dock, but at the end of the list. One of the two, always. */
export const KEEP_IN_DOCK = "max-lg:[@media(max-height:820px)]:hidden";
export const KEEP_IN_LIST = "hidden max-lg:[@media(max-height:820px)]:block";

/**
 * The dock's frame, in two parts on one ground, flat, with a fine line along its top and nothing seen through it: the plans
 * (`plans`) over the button, its small print and its links (`pay`). On a phone the plans step back behind the button while
 * the reader goes down through the parts, and while one is being tried, so what a reader gets has the screen; they are back
 * at the first scroll up, at the end and at the top. On a page of the apps they go with the tab bar, under the same finger
 * (app/globals.css, [data-dock-plans]); in a sheet and on the website, where no bar moves, by the same rule (useDockAway).
 * What the stores ask to see is in `pay` and never leaves: the price with its period, that it renews, Restore, the terms and
 * the privacy page. `said` is a word the reader has to see over the button: then the plans stay.
 *
 * Wherever the frame is held, the parts pass under it, so the two have a ground of their own at every width. `aside` says that
 * from a computer's width it stands in a column of its own, over nothing: there, and only there, the column is their ground.
 */
function DockFrame({ plans, pay, said = false, waiting = false, aside = false, className, style }: { plans: ReactNode; pay: ReactNode; said?: boolean; waiting?: boolean; aside?: boolean; className?: string; style?: CSSProperties }) {
  const large = useLargeLetters();
  const frame = useDockAway();
  return (
    <div ref={frame} className={className} style={style} data-plans-dock="" data-dock-aside={aside ? "" : undefined} data-dock-held={large ? undefined : ""} data-plans-waiting={waiting ? "" : undefined} aria-busy={waiting || undefined}>
      <div
        data-dock-plans=""
        data-said={said ? "" : undefined}
        onFocus={(e) => e.currentTarget.toggleAttribute("data-dock-keys", byKeyboard(e.target))}
        onBlur={(e) => e.currentTarget.removeAttribute("data-dock-keys")}
        className={cn("rounded-t-[22px] border-t border-line bg-card px-5 pb-3 pt-4", aside && "lg:rounded-none lg:border-0 lg:bg-transparent lg:px-0 lg:pt-0")}
      >
        <div className="mx-auto w-full max-w-[520px]">{plans}</div>
      </div>
      {/* It lies a hair over the plans' foot, so the page never shows between the two at a fraction of a point. */}
      <div data-dock-pay="" className={cn("relative -mt-0.5 bg-card px-5 pb-2 pt-0.5", aside && "lg:mt-0 lg:bg-transparent lg:px-0 lg:pb-0 lg:pt-0")}>
        <div className="mx-auto w-full max-w-[520px]">{pay}</div>
      </div>
    </div>
  );
}

/**
 * Whether a keyboard brought the focus here: the plans come back into sight for it. Asked as it happens and written as an
 * attribute, not as `:has(:focus-visible)` in the stylesheet, which makes a browser weigh every element of the page at each
 * small change of one (lib/ui/__tests__/cheapHas.test.ts), and which an iPhone before iOS 15.4 does not know.
 */
function byKeyboard(el: Element): boolean {
  try {
    return el.matches(":focus-visible");
  } catch {
    return false;
  }
}

/**
 * Whether the plans have stepped back where no tab bar leads them: in a sheet from the sheet's own scroll, and on the website
 * from the page's. The rule is the app's one (lib/ui/scrollAway.ts, stepAway). Nothing is drawn again: the answer is an
 * attribute, written as it changes.
 */
function useDockAway(): RefObject<HTMLDivElement | null> {
  const frame = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const dock = frame.current;
    if (!dock) return;
    let room: HTMLElement | null = null;
    if (dock.closest(".ui-sheet")) {
      room = dock.parentElement;
      while (room && !/auto|scroll/.test(getComputedStyle(room).overflowY)) room = room.parentElement;
      if (!room) return;
    } else if (isNativeClient()) {
      return; // The page in the apps: with the tab bar, under the finger (app/globals.css).
    }
    const page = room ?? document.scrollingElement ?? document.documentElement;
    const moved: HTMLElement | Window = room ?? window;
    const held = Number.parseFloat(getComputedStyle(dock).bottom) || 0;
    let at: Away = { away: false, run: 0, y: page.scrollTop };
    const onScroll = () => {
      at = stepAway(at, page.scrollTop, true);
      // At the end of what scrolls, or once the dock has come to its own place above the website's foot, the plans stand there.
      const foot = (room ? room.getBoundingClientRect().bottom : window.innerHeight) - held;
      const atEnd = page.scrollTop >= page.scrollHeight - page.clientHeight - END_PX || dock.getBoundingClientRect().bottom < foot - 2;
      dock.toggleAttribute("data-dock-away", at.away && !atEnd);
    };
    moved.addEventListener("scroll", onScroll, { passive: true });
    return () => moved.removeEventListener("scroll", onScroll);
  }, []);
  return frame;
}

/**
 * The plans, the price, the trial, the action and the small print, held at
 * the bottom while the features scroll (the caller makes it sticky).
 *
 * The billed price is the big number and what a year comes to a month the
 * small one, both as the store formats them. The trial is said only when the
 * store grants it to this reader, in the action and in the small print: "Start
 * 7 days free", the owner's pick B on sheet 3 of his second round (2026-10-28),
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
  aside,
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
  /** From a computer's width it stands in a column of its own (DockFrame). */
  aside?: boolean;
}) {
  const { t, tn, locale } = useTranslate();
  const lifeOn = life?.on === true;
  const plans = offers ? offeredPlans(offers) : [];
  const chosen = offers ? (offers[plan] ?? null) : null;
  const pct = offers ? savingsPct(offers) : null;
  const save = pct != null ? percentWords(pct, locale) : null;
  const yearly = plan === "yearly";
  const trial = chosen?.trial ? trialWords(chosen.trial, tn, locale) : null;
  // The store's own trial, when it grants this reader one, in the button too.
  const join = trial ? t("plus.cta.trial", { trial }) : t(tier === "pro" ? "plus.cta.joinPro" : "plus.cta.join");
  const action = cn(PREMIUM_CTA, "w-full");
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
  const links = "inline-flex min-h-11 min-w-11 items-center justify-center transition-colors hover:text-ink motion-reduce:transition-none";
  const shown = offers !== null && (plans.length > 0 || life !== undefined);

  return (
    <DockFrame
      className={className}
      style={style}
      aside={aside}
      said={Boolean(note)}
      plans={
        <>
          {offers && shown ? <PlanChoice offers={offers} plans={plans} plan={plan} onPlan={onPlan} save={save} life={life} /> : null}
          {life && lifeOn ? <LifePlan quote={life.quote} /> : null}
          {note}
          <StaysFree className={cn((shown || note) && "mt-3", keepClassName)} />
        </>
      }
      pay={
        <>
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

          {lifeOn ? (
            // One payment: nothing renews, so no renewal line; what it is, and who bills it.
            <p className="ui-caption mt-2.5 text-balance text-center">{t("plus.life.fine")}</p>
          ) : terms || cancel ? (
            <p className="ui-caption mt-2.5 text-balance text-center">{[terms, renews, cancel].filter(Boolean).join(" ")}</p>
          ) : null}

          <div className="ui-caption flex flex-wrap items-center justify-center gap-x-2 font-semibold min-[390px]:gap-x-4">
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
        </>
      }
    />
  );
}

/**
 * The dock while the store is being asked: its own room, with what is already known in it (what stays free, that a plan
 * renews and can be cancelled, the terms), and a quiet place where each plan and the button will stand. So the page comes
 * whole and nothing in it moves when the prices come. Before, the apps drew nothing at all until the store had answered.
 */
export function PlansWaiting({ place, className, style, keepClassName, aside }: { place: BuyPlace; className?: string; style?: CSSProperties; keepClassName?: string; aside?: boolean }) {
  const { t } = useTranslate();
  const large = useLargeLetters();
  const quiet = "animate-pulse rounded-[14px] bg-fill motion-reduce:animate-none";
  const links = "inline-flex min-h-11 min-w-11 items-center justify-center";
  return (
    <DockFrame
      waiting
      className={className}
      style={style}
      aside={aside}
      plans={
        <>
          <div aria-hidden className={cn("grid gap-2.5", large ? "grid-cols-1" : "grid-cols-2")}>
            <span className={cn(quiet, "h-[92px]")} />
            <span className={cn(quiet, "h-[92px]")} />
          </div>
          <StaysFree className={cn("mt-3", keepClassName)} />
        </>
      }
      pay={
        <>
          <div aria-hidden className={cn(quiet, "h-[52px]")} />
          <p className="ui-caption mt-2.5 text-balance text-center">{`${t("plus.fine.renews")} ${t(place === "store" ? "plus.billedThroughStore" : "plus.billedOnWeb")}`}</p>
          <div className="ui-caption flex flex-wrap items-center justify-center gap-x-2 font-semibold min-[390px]:gap-x-4">
            <LegalLink doc="terms" className={links}>
              {t("shop.terms")}
            </LegalLink>
            <LegalLink doc="privacy" className={links}>
              {t("footer.privacy")}
            </LegalLink>
          </div>
        </>
      }
    />
  );
}

/** A message in the dock: a failure, or a restore that found nothing. */
export function DockNote({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="mt-3 text-center font-sans text-[15px] leading-[1.4] text-red">
      {children}
    </p>
  );
}
