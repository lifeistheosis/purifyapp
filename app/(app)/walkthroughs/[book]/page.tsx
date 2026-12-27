import { notFound } from "next/navigation";

import { MobileTopBar } from "@/components/nav/MobileTopBar";
import { BookWalkClient } from "@/components/walkthrough/BookWalkClient";
import { WalkSoon } from "@/components/walkthrough/WalkSoon";
import { WALKTHROUGHS, getWalkthrough } from "@/lib/walkthroughs";
import { bookMeta, onlyWalk } from "@/lib/walkthroughs/bookPage";
import { walkthroughsEnabled } from "@/lib/walkthroughs/flags";

type Params = Promise<{ book: string }>;

// Every walked book is prerendered; anything else is a 404, which the
// Android static export requires.
export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(WALKTHROUGHS).map((book) => ({ book }));
}

export async function generateMetadata({ params }: { params: Params }) {
  const { book } = await params;
  const w = getWalkthrough(book);
  return {
    title: w ? w.title : "Walkthroughs",
    description: w ? `${w.intro} ${w.how}` : undefined,
    robots: walkthroughsEnabled() ? undefined : { index: false },
  };
}

// A walked book's page: how far the reader has walked, the way on, and the
// story. Its own bar names it once the heading has scrolled away; back leads
// to the walkthroughs when there is nothing behind, and to Discover while the
// walkthroughs are this one.
export default async function BookWalkPage({ params }: { params: Params }) {
  const { book } = await params;
  const w = getWalkthrough(book);
  if (!w) notFound();
  return (
    <>
      <MobileTopBar title={w.title} back backFallback={onlyWalk() ? "/discover" : "/walkthroughs"} revealTitleOn="walk-book-title" />
      {walkthroughsEnabled() ? (
        <BookWalkClient meta={bookMeta(w)} />
      ) : (
        <WalkSoon id="walk-book-title" title={w.title} />
      )}
    </>
  );
}
