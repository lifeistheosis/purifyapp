import { MobileTopBar } from "@/components/nav/MobileTopBar";
import { Diptychs } from "@/components/prayers/Diptychs";

export const metadata = {
  title: "Those you pray for",
  description: "The names you carry, the living and the departed, kept on your own list and remembered by name in the prayers you choose.",
};

// Those you pray for: a page of its own since 2.1 (N25). It stood under Your rule (/prayers/personal#names), which goes on to
// this address. Everything on it is the reader's own, so the body is a client component and the page prerenders as it
// stands, for the website and the apps' static export.
export default function NamesPage() {
  return (
    <>
      <MobileTopBar titleKey="prayers.mine.namesHeading" back backFallback="/prayers" revealTitleOn="names-title" />
      <Diptychs />
    </>
  );
}
