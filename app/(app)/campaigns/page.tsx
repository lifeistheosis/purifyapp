import { notFound } from "next/navigation";

import { CampaignsGate } from "@/components/campaigns/CampaignsGate";
import { PrayBoard } from "@/components/community/pray/PrayBoard";
import { MobileTopBar } from "@/components/nav/MobileTopBar";
import { campaignsInBuild } from "@/lib/campaigns/flags";

export const metadata = {
  title: "Pray Together",
  description: "Pray with the faithful for a person, a need, or a soul at rest.",
  // For the people of Community, not for a search engine (docs/1.9-build/notes/campaigns-fable.md, 4.2).
  robots: { index: false, follow: false },
};

export default function PrayTogetherPage() {
  // WITHDRAWN while the switch is closed, so this is a 404 and not a page.
  // It once drew a FeatureShell, a marketing page for a feature that was not
  // there: anyone who guessed the address was invited to come back, and
  // search engines were handed something to index. "Not visible" has to mean
  // absent, not politely deferred (lib/campaigns/flags.ts).
  //
  // In a build that has it, the page cannot ask who is reading it (AGENTS.md:
  // a page shown in the apps reads no session on the server), so the gate
  // asks on the device, and says so to everyone it is not open for.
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
