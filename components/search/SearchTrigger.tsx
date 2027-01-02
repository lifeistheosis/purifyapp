"use client";

// The magnifier: the door to the one search from the bar.
//
// The search screen is mounted once in the root frame, so a trigger cannot
// reach it through props or context. It asks by the one event instead
// (lib/search/open.ts). The magnifier names no place, so the screen opens
// turned to the place the reader is in: on Theology, Theology; on Today,
// Everything. It passes itself, and the field comes out of it.

import { Search } from "@/components/ui/icons/Search";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { haptic } from "@/lib/ui/motion";
import { cn } from "@/lib/cn";
import { openSearch } from "@/lib/search/open";

// Kept here too for the callers that import it from the magnifier.
export { openSearch };

export function SearchTrigger({
  className,
  iconSize = 20,
  tour,
}: {
  className?: string;
  /** 22 in the phone tab bar, where it is drawn the size of the bell beside it. */
  iconSize?: number;
  /** The update tour's mark (lib/whatsNew/tour.ts), on the one instance a stop rings. */
  tour?: string;
}) {
  const { t } = useTranslate();
  return (
    <button
      type="button"
      onClick={(e) => {
        haptic("light");
        openSearch(undefined, undefined, e.currentTarget);
      }}
      aria-label={t("search.open")}
      title={t("search.open")}
      data-bar-button=""
      data-search-opener=""
      data-tour={tour}
      // 44px, the platform's touch target, in the phone tab bar (MobileHeader)
      // and in the 48px bar of the inner pages (MobileTopBar) alike.
      className={cn(
        "h-11 w-11 inline-flex shrink-0 items-center justify-center rounded-pill text-paper/70 transition-colors hover:text-paper focus-visible:outline-2 focus-visible:outline-paper focus-visible:outline-offset-2",
        className,
      )}
    >
      <Search size={iconSize} aria-hidden />
    </button>
  );
}
