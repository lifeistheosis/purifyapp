import { notFound } from "next/navigation";

import { MobileTopBar } from "@/components/nav/MobileTopBar";
import { InviteMaker } from "@/components/parishes/come/InviteMaker";
import { COME_OPEN } from "@/lib/parishes/comeSwitch";

export const metadata = {
  title: "Invite a friend to the Liturgy",
  description: "Fill in the day, the hour and your church, and send a friend a page that says what a first Liturgy is like.",
  robots: { index: false, follow: false },
};

/** Where the invitation is made (N28). What is filled in stays on the phone and goes to the friend alone. */
export default function InvitePage() {
  if (!COME_OPEN) notFound();
  return (
    <>
      <MobileTopBar titleKey="invite.sheet" back backFallback="/parishes" revealTitleOn="come-title" overlay />
      <InviteMaker />
    </>
  );
}
