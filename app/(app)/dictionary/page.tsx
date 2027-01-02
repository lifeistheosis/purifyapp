import { Dictionary } from "@/components/dictionary/Dictionary";
import { MobileTopBar } from "@/components/nav/MobileTopBar";

export const metadata = {
  title: "Orthodox dictionary",
  description:
    "The words you will meet in an Orthodox church and in Purify, each said plainly in a sentence or two: Theotokos, Kathisma, Theosis, Antidoron and the rest.",
};

// The Orthodox dictionary (1.7). It reads no cookie and no session, so it
// prerenders as it stands for the website and for the apps' static export.
export default function DictionaryPage() {
  return (
    <>
      {/* A word opened from the search stands thousands of pixels down the page: there the bar names the page, and finds another. */}
      <MobileTopBar titleKey="dictionary.title" back backFallback="/discover" revealTitleOn="dictionary-title" searchPlace="dictionary" searchLate />
      <Dictionary />
    </>
  );
}
