import { notFound } from "next/navigation";

import { MobileTopBar } from "@/components/nav/MobileTopBar";
import { ComePage } from "@/components/parishes/come/ComePage";
import { COME_OPEN } from "@/lib/parishes/comeSwitch";

export const metadata = {
  title: "Come with me on Sunday",
  description: "An invitation from a friend to the Divine Liturgy: the day, the hour, the church, and what happens there.",
  // Each one is for one friend, and closes the day after.
  robots: { index: false, follow: false },
};

/**
 * The page a friend opens (N28). Everything it says stands in the link after the #, so this page is the same for everyone and
 * its server learns nothing. Until his priest has read its words it is in a test build alone (lib/parishes/comeSwitch.ts).
 */
export default function InvitedPage() {
  if (!COME_OPEN) notFound();
  return (
    <>
      <MobileTopBar titleKey="invite.sheet" back backFallback="/" revealTitleOn="come-title" solidFrom="come-first" overlay />
      <ComePage />
    </>
  );
}
