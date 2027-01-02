import { notFound } from "next/navigation";

import { CampaignsGate } from "@/components/campaigns/CampaignsGate";
import { PrayBoard } from "@/components/community/pray/PrayBoard";
import { MobileTopBar } from "@/components/nav/MobileTopBar";
import { campaignsInBuild } from "@/lib/campaigns/flags";

export const metadata = {
  title: "Pray Together",
  description: "Pray with the faithful for a person, a need, or a soul at rest.",
  robots: { index: false, follow: false },
};

/**
 * The address of the reader's own, until 2.1 a list on a page of its own. The one list begins with them now (note 46), so the
 * notices and links that were sent out before open that list.
 */
export default function OwnPrayersPage() {
  if (!campaignsInBuild()) notFound();
  return (
    <CampaignsGate bar={<MobileTopBar titleKey="community.prayTogether" back backFallback="/community#pray" />}>
      <MobileTopBar titleKey="community.prayTogether" back backFallback="/community#pray" />
      <section className="bg-page px-5 pb-10 pt-4 md:px-8 md:pt-10">
        <div className="mx-auto w-full max-w-[1060px]">
          <PrayBoard page />
        </div>
      </section>
    </CampaignsGate>
  );
}
