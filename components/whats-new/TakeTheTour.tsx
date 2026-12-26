"use client";

// "Take the tour", on What's New (1.8, the owner's note 49 of build 80): the
// release's guided tour, again or for the first time, from the page that
// tells of it.
//
// It stands at the end of the heading New, over the very rows the tour walks
// through, as "See all" does over a list, and it is the tour's own button: the
// Next of its bar, a little smaller (app/globals.css, .tour-take; his word of
// 2026-12-26, "take the tour button could look better and fit better with a
// new design"). No icon: the lamp on it stood for the light the tour no longer
// has.
//
// Being on What's New is seeing the update, so this marks the release's tour
// seen (lib/whatsNew/tourState.ts): a reader who comes here before Today is
// not offered the pop-up after it, as two update screens. A release with no
// tour draws nothing.

import { usePathname } from "next/navigation";
import { useEffect } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { loadLayer } from "@/components/whats-new/tour/TourHost";
import { partForTap } from "@/lib/errors/partIsHere";
import { tourNow } from "@/lib/whatsNew/tour";
import { writeTourMark } from "@/lib/whatsNew/tourState";
import { keepStart, startTour } from "@/lib/whatsNew/tourStore";

export function TakeTheTour() {
  const { t } = useTranslate();
  const pathname = usePathname() ?? "/whats-new";
  const tour = tourNow();

  useEffect(() => {
    if (tour) writeTourMark(tour.version, "seen");
  }, [tour]);

  if (!tour) return null;
  // Its script first: when that does not come the page stays, a line says so, and the next tap asks again; or the page is
  // loaded again for it, and the tour begins there.
  const take = async () => {
    const page = window.location.pathname;
    const from = { route: pathname, via: "replay" } as const;
    if (await partForTap(loadLayer, () => window.location.pathname === page, () => keepStart(tour.version, from))) startTour(tour.version, from);
  };
  return (
    <button type="button" data-tour-replay="" onClick={() => void take()} className="tour-take hit-44">
      {t("tour.replay")}
    </button>
  );
}
