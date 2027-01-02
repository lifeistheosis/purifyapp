import { MobileTopBar } from "@/components/nav/MobileTopBar";
import { FirstLiturgyGuide } from "@/components/start/liturgy/FirstLiturgyGuide";
import { WalkOpening } from "@/components/start/walk/WalkOpening";
import { TEST_BUILD } from "@/lib/build/testBuild";

export const metadata = {
  title: "Your first Liturgy",
  description: TEST_BUILD
    ? "Going to your first Divine Liturgy? What it is, ten short answers before you go, and a walk through the church and the service on a plan, one part at a time."
    : "Going to your first Divine Liturgy? A short guide, one card at a time: before you go, what you will see, and the customs of the parish you are visiting.",
};

// Your first Liturgy (1.7, the owner's note 27 of 2026-10-16; made new in 2.1, N27): a guide for somebody going to a first
// Divine Liturgy. The new one (components/start/walk/) waits for the priest, so it stands in a test build alone; until then a
// reader has the guide of 1.7. Everything either knows about the reader is on the device (lib/start/liturgyPlan.ts), and every
// word is read through the catalogs there, so the page prerenders as it stands for the website and the apps' static export.
export default function FirstLiturgyPage() {
  return (
    <>
      <MobileTopBar titleKey="start.liturgy.title" back backFallback="/start" />
      {TEST_BUILD ? <WalkOpening /> : <FirstLiturgyGuide />}
    </>
  );
}
