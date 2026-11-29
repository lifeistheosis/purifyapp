import Link from "next/link";
import { T } from "@/components/i18n/T";
import { PRO_TERMS } from "@/lib/premium/plusRows";
import { CurrentPlanBanner } from "@/components/premium/PlanStatus";
import { PlanCards } from "@/components/premium/PlanCards";
import { PlanMore } from "@/components/premium/PlanMore";
import { PREMIUM_CTA, PREMIUM_GHOST, premiumCardBg } from "@/components/premium/PremiumUI";
import { GlideLink } from "@/components/ui/GlideLink";
import { cn } from "@/lib/cn";

export const metadata = {
  title: "Purify Plus",
  description:
    "The whole spiritual treasury of Purify is free, and it stays free. Plus is the reading and study tools; Pro adds the EIKON Box and member benefits. See everything each plan includes.",
};

// Every word on this page is a catalog key (lib/premium/planWords.ts), in all
// twenty-one languages, and follows the app's language in the apps: the page's
// words and the plans' (his yes of 2026-11-10; build 90 note 4 found them in
// English and German only, and in English alone in the apps). The English and
// German are lib/premium/plans.ts's and the page's own, letter for letter.
export default function PremiumPage() {
  return <PremiumView />;
}

/*
 * Redrawn 2026-09-28 with the premium redesign, in the language of the
 * paywall beside it (/pricing): graphite cards warmed with the owner's antique
 * gold, every paid feature with its own mark, prices in DM Sans, and no DM
 * Serif Display anywhere, at the owner's request.
 */
function PremiumView() {
  return (
    <div className="bg-night">
      {/* Recognizes a signed-in subscriber; renders nothing for free users. */}
      <CurrentPlanBanner />
      {/* Hero */}
      <section className="relative overflow-hidden px-5 pb-10 pt-16 md:px-8 md:pb-14 md:pt-24">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background: "radial-gradient(120% 70% at 50% 0%, rgba(255,255,255,0.08) 0%, transparent 55%)",
          }}
        />
        <div className="relative mx-auto max-w-[820px] text-center">
          <p className="mb-4 inline-flex items-center gap-2 font-sans text-detail font-semibold text-paper/55">
            <T k="plus.badge" />
          </p>
          <h1 className="text-display-sm font-bold leading-[1.05] tracking-[-0.02em] text-paper md:text-display">
            <T k="premium.h1" />
          </h1>
          <p className="mx-auto mt-6 max-w-[620px] font-sans text-body leading-relaxed text-paper/75 md:text-lede">
            <T k="premium.lede" />
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            {/* Each glides to its plan (components/ui/GlideLink.tsx): a plain
                link jumped there at once (Gate 2.0). */}
            <GlideLink href="#plus" className={PREMIUM_CTA}>
              <T k="premium.seePlus" />
              <ArrowDown />
            </GlideLink>
            <GlideLink href="#pro" className={PREMIUM_GHOST}>
              <T k="premium.seePro" />
              <ArrowDown />
            </GlideLink>
          </div>
        </div>
      </section>

      {/* The plans */}
      <section className="px-5 pb-6 md:px-8">
        <div className="mx-auto max-w-[1120px]">
          <div className="mb-8 text-center md:mb-10">
            <h2 className="text-title font-bold tracking-[-0.01em] text-paper"><T k="premium.plansHeading" /></h2>
            <p className="mx-auto mt-3 max-w-[520px] font-sans text-ui text-paper/60"><T k="premium.plansSub" /></p>
          </div>

          <PlanCards />

          <p className="mt-6 text-center font-sans text-caption leading-[1.6] text-paper/45"><T k={PRO_TERMS} /></p>
        </div>
      </section>

      {/* Everything else in each plan: each feature once (his calls of 2026-11-29). It
          took the place of "Free, and always", the free list's second copy. */}
      <PlanMore />

      {/* Plus promise + support */}
      <section className="px-5 pb-20 md:px-8 md:pb-28">
        <div className="mx-auto max-w-[820px]">
          <p className="mx-auto max-w-[640px] text-center font-sans text-caption leading-[1.7] text-paper/45">
            <T k="plus.promise.supporters" />
          </p>

          <div
            className="dark-island mt-10 rounded-[28px] p-7 text-center ring-1 ring-inset ring-paper/10 md:p-9"
            style={premiumCardBg("soft")}
          >
            <div className="flex justify-center">
              <LampMark />
            </div>
            <p className="mt-4 font-heading text-title font-bold text-paper"><T k="premium.supportKicker" /></p>
            <p className="mx-auto mt-3 max-w-[460px] font-sans text-ui leading-relaxed text-paper/65">
              <T k="premium.supportLine" />
            </p>
            <Link href="/support" className={cn(PREMIUM_GHOST, "mt-6")}>
              <T k="premium.supportCta" />
              <ArrowRight />
            </Link>
            <p className="mt-4 font-sans text-caption text-paper/42"><T k="premium.supportFoot" /></p>
          </div>
        </div>
      </section>
    </div>
  );
}

/* ── Marks ─────────────────────────────────────────────────────────── */

function LampMark() {
  return (
    <svg width={30} height={30} viewBox="0 0 24 24" aria-hidden>
      <path d="M12 3c2.5 3 4 5 4 7.5a4 4 0 1 1-8 0C8 8.5 9.5 6 12 3z" fill="#eaeaec" fillOpacity="0.9" />
      <path d="M12 8.5c1 1.1 1.5 2 1.5 3a1.5 1.5 0 1 1-3 0c0-1 0.5-1.9 1.5-3z" fill="#131315" fillOpacity="0.6" />
    </svg>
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

function ArrowDown() {
  return (
    <svg
      width={15}
      height={15}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M12 5v14" />
      <path d="m5 12 7 7 7-7" />
    </svg>
  );
}
