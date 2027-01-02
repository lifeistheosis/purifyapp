import Link from "next/link";
import { T } from "@/components/i18n/T";
import { PRO_TERMS } from "@/lib/premium/plusRows";
import { CurrentPlanBanner } from "@/components/premium/PlanStatus";
import { PlanCards } from "@/components/premium/PlanCards";
import { PREMIUM_CTA, PREMIUM_GHOST } from "@/components/premium/PremiumUI";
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
 * The three plans side by side, for a visitor who wants to compare them: the page that sells Plus, in the apps and on the
 * website, is /pricing (his yes of 2026-12-14, "point all Plus links to one page"). Its cards are his calls of 2026-11-29
 * (components/premium/PlanCards.tsx). Drawn in the one design with the update notes' N72: the page's name and its line at the
 * start of the page as on every other, flat cards, no light, no pill.
 */
function PremiumView() {
  return (
    <div className="bg-page pb-16 md:pb-24">
      {/* Recognizes a signed-in subscriber; renders nothing for free users. */}
      <CurrentPlanBanner />

      <header className="px-5 pt-5 md:px-8 md:pt-12">
        <div className="mx-auto max-w-[1120px]">
          <p className="ui-caption font-semibold">
            <T k="plus.badge" />
          </p>
          <h1 className="mt-1 max-w-[560px] text-balance font-sans text-[28px] font-semibold leading-[1.15] tracking-[-0.015em] text-ink">
            <T k="premium.h1" />
          </h1>
          <p className="ui-text mt-2 max-w-[620px] text-quiet">
            <T k="premium.lede" />
          </p>
          <div className="mt-5 flex flex-wrap gap-2.5">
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
      </header>

      {/* The plans */}
      <section className="px-5 pt-8 md:px-8 md:pt-12">
        <div className="mx-auto max-w-[1120px]">
          <h2 className="ui-heading"><T k="premium.plansHeading" /></h2>
          <p className="ui-line mb-4 mt-1"><T k="premium.plansSub" /></p>

          <PlanCards />

          <p className="mt-4 font-sans text-caption leading-[1.6] text-quiet"><T k={PRO_TERMS} /></p>
          <p className="ui-caption mt-3"><T k="plus.promise.supporters" /></p>
        </div>
      </section>

      {/* A gift, for a reader who wants neither plan */}
      <section className="px-5 pt-8 md:px-8">
        <div className="ui-card mx-auto max-w-[1120px]">
          <h2 className="ui-heading"><T k="premium.supportKicker" /></h2>
          <p className="ui-line mt-1 max-w-[620px]"><T k="premium.supportLine" /></p>
          <Link href="/support" className={cn(PREMIUM_GHOST, "mt-4")}>
            <T k="premium.supportCta" />
            <ArrowRight />
          </Link>
          <p className="ui-caption mt-3"><T k="premium.supportFoot" /></p>
        </div>
      </section>
    </div>
  );
}

/* ── Marks ─────────────────────────────────────────────────────────── */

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
