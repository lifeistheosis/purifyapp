import { MobileTopBar } from "@/components/nav/MobileTopBar";
import { MyRuleBuilder } from "@/components/prayers/mine/MyRuleBuilder";

export const metadata = {
  title: "Your rule",
  description: "A morning and an evening rule of your own: prayers chosen from the prayer book, in your order, prayed as one.",
};

// Your rule (1.7, the owner's note 17). Everything on it is the reader's own and kept on the device, so the body is a client
// component (components/prayers/mine/MyRuleBuilder.tsx) and the page prerenders as it stands for the website and the apps'
// static export. The address stays /prayers/personal: Prayers, search and the walk all lead here. Those the reader prays
// for have had a page of their own since 2.1: /prayers/names.
export default function PersonalPrayersPage() {
  return (
    <>
      <MobileTopBar titleKey="prayers.mine.title" back backFallback="/prayers" revealTitleOn="mine-title" />
      <MyRuleBuilder />
    </>
  );
}
