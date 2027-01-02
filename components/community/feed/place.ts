import { scrollBehavior } from "@/lib/ui/motion";
import { PAGE_SCROLL, visibleBand, type Span } from "@/lib/ui/readingPlace";
import { moveFor } from "@/lib/ui/showOpened";

/**
 * What is seen of a post's page: between the bar at the top and the field at
 * the foot, wherever that stands now. The field carries no data-screen-edge:
 * what does steps aside for the app's own line (app/globals.css, "What steps
 * aside for a toast"), and with it would go the words being written.
 */
export function seenOfThePage(): Span {
  const band = visibleBand();
  const bar = document.querySelector("[data-post-page] [data-foot-bar]")?.getBoundingClientRect();
  return { top: band.top, bottom: bar ? Math.min(band.bottom, bar.top) : band.bottom };
}

/**
 * Brings a reply over the field at the foot: as far as it takes and no
 * further, and never so far that its first line goes under the bar at the top.
 * Where the field stands is measured, and not asked of the browser, which
 * knows nothing of a field or of an iPhone's keyboard lying over the page.
 */
export function overTheField(el: Element | null | undefined): void {
  if (!el) return;
  const { top, bottom } = el.getBoundingClientRect();
  const seen = seenOfThePage();
  const by = moveFor({ top, bottom, roof: seen.top, floor: seen.bottom });
  if (by > 0) PAGE_SCROLL.go(window.scrollY + by, scrollBehavior());
}
