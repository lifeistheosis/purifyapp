import { notFound } from "next/navigation";

import { CampaignMenuButton } from "@/components/campaigns/CampaignMenuButton";
import { CampaignsGate } from "@/components/campaigns/CampaignsGate";
import { PrayerPage } from "@/components/community/pray/PrayerPage";
import { ArrivalBoundary } from "@/components/layout/ArrivalBoundary";
import { MobileTopBar } from "@/components/nav/MobileTopBar";
import { campaignsInBuild } from "@/lib/campaigns/flags";

export const metadata = {
  // What a link to it says before it is opened. It names nobody: who is asked for is read on the device alone.
  title: "Pray with me",
  description: "Someone asks for your prayers.",
  robots: { index: false, follow: false },
};

/** Where each page of Pray together goes back to. */
const HOME = "/community#pray";

export default function PrayerRequestPage() {
  // A 404 while the switch is closed, and the gate for everyone it is not open for: see app/(app)/campaigns/page.tsx.
  if (!campaignsInBuild()) notFound();
  return (
    // Whom it is for is read from the address, on the device.
    <ArrivalBoundary>
      <CampaignsGate bar={<MobileTopBar titleKey="community.prayTogether" back backFallback={HOME} />}>
        <PrayerPage
          bar={<MobileTopBar titleKey="community.prayTogether" back backFallback={HOME} revealTitleOn="pray-name" trailing={<CampaignMenuButton />} />}
          plainBar={<MobileTopBar titleKey="community.prayTogether" back backFallback={HOME} />}
        />
      </CampaignsGate>
    </ArrivalBoundary>
  );
}
