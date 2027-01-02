import { notFound } from "next/navigation";

import { CampaignsGate } from "@/components/campaigns/CampaignsGate";
import { AskPage } from "@/components/community/pray/AskPage";
import { MobileTopBar } from "@/components/nav/MobileTopBar";
import { campaignsInBuild } from "@/lib/campaigns/flags";

export const metadata = {
  title: "Ask for Prayers",
  description: "Ask the people of Purify to pray with you.",
  robots: { index: false, follow: false },
};

export default function AskForPrayersPage() {
  // A 404 while the switch is closed, and the gate for everyone it is not open for: see app/(app)/campaigns/page.tsx.
  if (!campaignsInBuild()) notFound();
  return (
    <CampaignsGate bar={<MobileTopBar titleKey="community.prayTogether" back backFallback="/community#pray" />}>
      <MobileTopBar titleKey="prayNew.ask" back backFallback="/community#pray" revealTitleOn="ask-title" />
      <section className="prayer-page prayer-page-long bg-page">
        <AskPage />
      </section>
    </CampaignsGate>
  );
}
