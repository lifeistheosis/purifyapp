import { ChantsHome } from "@/components/chants/ChantsHome";
import { SectionInfo } from "@/components/faq/SectionInfo";
import { MobileTopBar } from "@/components/nav/MobileTopBar";
import { chantsHomeIndex } from "@/lib/chants/registry.server";

export const metadata = {
  title: "Chants",
  description:
    "Hymns of the Orthodox Church, sung, with the words as they are sung: their history, when the Church sings them, and each version to play.",
};

// Chants (1.7), where the Kitchen was. The server hands the home the index
// (every chant with the first of its words, and no more of them), and the home picks what to offer on the
// reader's own day, on the device: a server's "today" would be the build's in
// the apps. No word here is looked up on the server
// (lib/i18n/__tests__/serverWords.test.ts): the home draws them itself.
//
// Its bar is the one Orthodox History and every section beside it wear: the page's name comes into it once the heading
// has gone up under it (2.2; until then Chants had a chevron with no name).
export default function ChantsPage() {
  return (
    <>
      <MobileTopBar titleKey="chants.title" back backFallback="/discover" revealTitleOn="chants-title" trailing={<SectionInfo section="chants" />} />
      <ChantsHome index={chantsHomeIndex()} />
    </>
  );
}
