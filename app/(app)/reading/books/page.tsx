import { T } from "@/components/i18n/T";
import { MobileTopBar } from "@/components/nav/MobileTopBar";
import { YourBooks } from "@/components/reading/YourBooks";

export const metadata = {
  title: "Your books",
  description: "The books of the Fathers you have begun, each where you left it, and the books you have finished. Kept on this device.",
  // A reader's own list, empty to anyone else: nothing in it for a search engine.
  robots: { index: false, follow: true },
};

/*
 * Your books (2.0): every book of the Fathers a reader has begun, each where it was left, then the books
 * read to their end (components/reading/YourBooks.tsx). A reader's review, relayed by the owner on
 * 2026-12-03: "There must be a 'library' section where I can read from where I left off." Drawn for his
 * yes (docs/plans/v2.0/your-books/) and built at his word on it, "looks all good". Reached from Reading's
 * Continue reading (its See all) and from You (its row), so it has two homes, and the tab bar lights the
 * one the reader came from (components/nav/MobileTabBar.tsx, lib/nav/tabLit.ts). The frame is Your
 * saved's (app/(app)/saved/page.tsx): the phone's bar, whose title arrives once the heading has gone up
 * under it, the title, one line under it, and the list; one centred column on a tablet and a computer.
 */
export default function YourBooksPage() {
  return (
    <>
      <MobileTopBar titleKey="reading.books.title" back backFallback="/reading" revealTitleOn="books-title" />
      <section className="min-h-screen bg-night px-5 pb-32 pt-8 md:px-8 md:pt-14" aria-labelledby="books-title">
        <div className="mx-auto w-full max-w-[760px]">
          <header>
            <h1 id="books-title" className="text-title font-bold leading-[1.12] tracking-[-0.01em] text-paper md:text-heading">
              <T k="reading.books.title" />
            </h1>
            <p className="mt-2 max-w-[60ch] font-sans text-detail leading-[1.6] text-paper/55">
              <T k="reading.books.lead" />
            </p>
          </header>
          <YourBooks />
        </div>
      </section>
    </>
  );
}
