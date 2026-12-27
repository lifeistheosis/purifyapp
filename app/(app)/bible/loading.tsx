import { MobileHeader } from "@/components/mobile/MobileHeader";
import { AfterAMoment } from "@/components/ui/AfterAMoment";
import { OwnOutline } from "@/components/ui/OwnOutline";
import { Skeleton } from "@/components/ui/Skeleton";

import "@/components/page/frame.css";
import "@/components/bible/front/front.css";

/** A column of books: a group's name, and as many rows as the first screen shows, each where a book's name will stand. */
function Column() {
  return (
    <div className="bf-group">
      <Skeleton weight="faint" className="mb-2 h-3 w-20" />
      {Array.from({ length: 9 }).map((_, i) => (
        <div key={i} className="flex h-[44px] items-center">
          <Skeleton weight="mid" className="h-4 w-3/4" />
        </div>
      ))}
    </div>
  );
}

/**
 * The page's own shape, on the page's own grid (components/bible/front/front.css): the picture's place, the name and the day's
 * readings; then the books, two columns on a phone and three from a tablet up. The bar is the page's own, so in the apps it does
 * not change when the page arrives. It is a screen tall at least, so that the site's foot never shows under it and then drops away.
 */
function BibleOutline() {
  return (
    <div className="pf bf min-h-[100svh] bg-night">
      <MobileHeader titleKey="nav.bible" info="bible" quietPlus />
      <div className="pf-in">
        <div className="pf-row">
          <div className="pf-stay bf-head">
            <div className="bf-pic" />
            <Skeleton weight="strong" className="mt-2 h-8 w-60 max-w-full lg:h-10 lg:w-80" />
            <Skeleton weight="faint" className="mt-4 hidden h-10 lg:block" />
            <div className="mt-6 grid grid-cols-2 gap-[14px]">
              <Skeleton weight="faint" className="h-11" />
              <Skeleton weight="faint" className="h-11" />
            </div>
            <Skeleton weight="mid" rounded="rounded-pill" className="mt-5 h-[50px] w-32" />
          </div>
          <div className="pf-rest">
            <Skeleton weight="faint" rounded="rounded-pill" className="hidden h-[48px] lg:block" />
            <div className="bf-books">
              <div className="bf-old">
                <Skeleton weight="strong" className="h-5 w-32 max-w-full" />
                <div className="bf-halves">
                  <Column />
                  <div className="hidden sm:block">
                    <Column />
                  </div>
                </div>
              </div>
              <div className="bf-new">
                <Skeleton weight="strong" className="h-5 w-32 max-w-full" />
                <Column />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Only for /bible itself (2.1): the pages below it wait on their own ground, never on this page's shape
 * (components/ui/OwnOutline.tsx).
 */
function OwnBibleOutline() {
  return (
    <OwnOutline at="/bible">
      <BibleOutline />
    </OwnOutline>
  );
}

// The outline waits a moment before it shows, so a page that is ready at
// once arrives as itself (lib/ui/loadingGrace.ts, 1.9).
export default function BibleLoading() {
  return (
    <AfterAMoment>
      <OwnBibleOutline />
    </AfterAMoment>
  );
}
