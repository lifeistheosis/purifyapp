import { notFound } from "next/navigation";

import { NinePage } from "@/components/community/pray/NinePage";
import { MobileTopBar } from "@/components/nav/MobileTopBar";
import morning from "@/data/prayers/rules/morning.json";
import { campaignsInBuild } from "@/lib/campaigns/flags";
import { NINE_HERE, NINE_PRAYER } from "@/lib/campaigns/nine";
import type { Rule } from "@/lib/prayers/types";

export const metadata = {
  title: "Tonight at nine",
  description: "One short prayer, the same for everyone.",
  robots: { index: false, follow: false },
};

/**
 * Tonight's prayer (2.1, N46). In a test build alone until a priest has read it (lib/campaigns/nine.ts). No gate stands before
 * it, as one stands before the pages of whoever is asked for: it is a prayer of the prayer book and names nobody, and so it
 * comes whole, its words in the page.
 */
export default function TonightPage() {
  if (!NINE_HERE || !campaignsInBuild()) notFound();
  const rule = { ...morning, prayers: morning.prayers.filter((p) => p.id === NINE_PRAYER.id) } as Rule;
  return (
    <>
      <MobileTopBar titleKey="prayers.rope.nameTrisagion" back backFallback="/community#pray" revealTitleOn="pray-name" />
      <section className="prayer-page bg-page">
        <NinePage rule={rule} />
      </section>
    </>
  );
}
