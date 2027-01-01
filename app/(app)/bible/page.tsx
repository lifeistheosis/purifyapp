import { BibleQueryJump } from "@/components/bible/BibleQueryJump";
import { BibleFront } from "@/components/bible/front/BibleFront";
import { MobileHeader } from "@/components/mobile/MobileHeader";

export const metadata = {
  title: "The Orthodox Bible",
  description:
    "Read the Orthodox canon. Brenton's Septuagint and the King James Version with cross-references.",
};

/** The Bible's front page (components/bible/front/BibleFront.tsx): one page for a phone, a computer and the apps. */
export default function BiblePage() {
  return (
    <>
      {/* An old "/bible?q=John 15:26" link goes on to the verse. */}
      <BibleQueryJump />
      <div className="pf bf bg-night" data-sans-headings="">
        <MobileHeader titleKey="nav.bible" info="bible" quietPlus />
        <BibleFront />
        <span aria-hidden className="page-end" />
      </div>
    </>
  );
}
