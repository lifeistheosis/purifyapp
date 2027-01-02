import type { CSSProperties } from "react";

import { MobileHeader } from "@/components/mobile/MobileHeader";
import { AfterAMoment } from "@/components/ui/AfterAMoment";
import { OwnOutline } from "@/components/ui/OwnOutline";
import { Skeleton } from "@/components/ui/Skeleton";

import "@/components/prayers/home/prayers-home.css";

/** Where the three icons will stand, in the stage's own unit (lib/prayers/trip.ts): the middle one drawn last, over its neighbours. */
const PLACES = [-1, 1, 0];

/**
 * The page's own shape, on the page's own grid (components/prayers/home/prayers-home.css): its name and verse, the three
 * icons, the name and Begin under them, and the first of the four ways. The bar is the page's own, so in the apps it does
 * not change when the page arrives. It is a screen tall at least, so the site's foot never shows under it and drops away.
 */
function PrayersOutline() {
  return (
    <div className="ph-page min-h-[100svh] bg-page">
      <MobileHeader titleKey="nav.prayers" info="prayers" quietPlus />
      <div className="ph">
        <div className="ph-in">
          <div className="ph-open">
            <div className="ph-head grid w-full justify-items-center gap-2 @min-[560px]/ph:justify-items-start">
              <Skeleton weight="strong" className="ph-title h-8 w-36" />
              <Skeleton weight="mid" className="h-6 w-56 max-w-full" />
              <Skeleton weight="faint" className="h-3 w-32" />
            </div>
            <div className="ph-trip w-full" data-lit="morning">
              <div className="ph-stage">
                {PLACES.map((at) => (
                  <div key={at} className="ph-panel bg-card" style={{ "--w": 199, "--h": 291, "--at": at, "--size": at ? 0.4 : 1 } as CSSProperties} />
                ))}
              </div>
              <div className="ph-says">
                <div data-of="morning" className="justify-items-center @min-[560px]/ph:justify-items-start">
                  <Skeleton weight="strong" className="h-8 w-52 max-w-full" />
                  <Skeleton weight="faint" className="mt-2 h-4 w-28" />
                  <Skeleton weight="mid" rounded="rounded-[14px]" className="mt-4 h-[52px] w-full" />
                </div>
              </div>
            </div>
            <Skeleton weight="faint" rounded="rounded-[22px]" className="ph-rule h-[64px] w-full" />
          </div>
          <div>
            <Skeleton weight="strong" className="mb-3 h-6 w-36" />
            <div className="ph-ways">
              {[0, 1, 2, 3].map((i) => (
                <Skeleton key={i} weight="faint" rounded="rounded-[22px]" className="aspect-[5/6]" />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Only for /prayers itself (2.1): the pages below it wait on their own ground, never on this page's shape
 * (components/ui/OwnOutline.tsx).
 */
function OwnPrayersOutline() {
  return (
    <OwnOutline at="/prayers">
      <PrayersOutline />
    </OwnOutline>
  );
}

// The outline waits a moment before it shows, so a page that is ready at
// once arrives as itself (lib/ui/loadingGrace.ts, 1.9).
export default function PrayersLoading() {
  return (
    <AfterAMoment>
      <OwnPrayersOutline />
    </AfterAMoment>
  );
}
