import { MobileTopBar } from "@/components/nav/MobileTopBar";
import { PrayerRope } from "@/components/prayers/PrayerRope";

// The prayer rope (2.1). At /prayers/prayer-rope, not /prayers/rope: the website has sent /prayers/rope to /prayers
// with a permanent redirect since the old rope came down (1.6), and browsers keep a permanent redirect, so a reader
// who met it would never reach the rope there. next.config.ts now sends /prayers/rope here.
export const metadata = {
  title: "Prayer rope",
  description: "Pray the Jesus Prayer on a prayer rope: a tap for each knot, the count kept for you.",
};

export default function PrayerRopePage() {
  return (
    <>
      <MobileTopBar titleKey="prayers.rope.title" back backFallback="/prayers" />
      <PrayerRope />
    </>
  );
}
