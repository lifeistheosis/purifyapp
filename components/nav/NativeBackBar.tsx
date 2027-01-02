"use client";

import { usePathname, useRouter } from "next/navigation";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { backFloor, searchesItself, shouldShowBack } from "@/lib/nav/backBar";
import { SectionInfo } from "@/components/faq/SectionInfo";
import { TOP_BACK, TOP_BAR, TOP_ICON } from "@/components/nav/topPlate";
import { SearchTrigger } from "@/components/search/SearchTrigger";
import { BACK_BAR_SECTIONS, sectionOfPath } from "@/lib/faq/sectionFaq";
import { goBack } from "@/lib/nav/goBack";
import { ChevronLeft } from "@/components/ui/icons/ChevronLeft";

/**
 * A way back, on every native screen that is not a tab root.
 *
 * ── Why this had to be global ───────────────────────────────────────────
 *
 * A reader in the app's own Community tab: "You should add a back button on
 * iOS so it makes navigation a bit easier. Whenever I click on a section, say
 * I want to go back, sometimes I have to go complete out of that section and
 * then click back to when I was."
 *
 * "Sometimes" undersold it. MobileTopBar carries a back chevron, but it is
 * mounted per route, and it renders on TEN of the ninety-nine routes under
 * app/(app): five pages that mount it directly, and the five account routes
 * that inherit it from account/(signed)/layout.tsx. The other eighty-nine had
 * no way back at all.
 *
 * On the web that is survivable because the browser has its own back. Inside
 * the native shell there is no browser chrome, and iOS has no hardware back
 * button, so a reader who tapped into a saint or a council was stranded and
 * had to leave through the tab bar and navigate down again. That is the
 * behaviour reported, and it is why this renders under NativeOnly.
 *
 * The rule for WHICH routes lives in lib/nav/backBar.ts, guarded by a test
 * that walks the real app tree. It is not here because vitest collects
 * `lib/**` only, and a hand-written list of ten routes against a tree of
 * ninety-nine is precisely the thing that must not go unguarded.
 *
 * ── No md: variant, deliberately ────────────────────────────────────────
 *
 * MobileTopBar is `md:hidden native-md-flex`: on the website a wide viewport
 * hands over to AppNav, and inside the native shell the bar stays at every
 * width. This bar therefore needs no md: variant of its own. It used to say
 * the shell was phone-only; since 1.4 TARGETED_DEVICE_FAMILY is "1,2" and an
 * iPad reaches `md`, which is exactly why the bars this defers to now survive
 * it (the native-md-* rules in globals.css). The exclusions below stay valid
 * because the bars they name are on screen.
 *
 * ── router.back(), with a floor that actually holds ─────────────────────
 *
 * At the bottom of the WebView's history stack, which is where a cold start or
 * a deep link leaves the reader, back() is a silent no-op. A dead chevron is
 * the complaint restated, not answered, so the bar has to notice and go
 * somewhere instead.
 *
 * It notices by LISTENING rather than predicting: a same-document traversal
 * always fires popstate, and a no-op at the bottom never does. See backOutcome
 * in lib/nav/backBar.ts for why the obvious `history.length > 1` test is wrong
 * and must not come back. The way back itself is lib/nav/goBack.ts (1.7),
 * shared with a page's own top bar, whose chevron had no floor at all.
 *
 * ── The same bar as a page's own ────────────────────────────────────────
 *
 * Its ground, its margin and its buttons are the page bar's (./topPlate.ts), and it holds what that one holds in the
 * same places: the way back, search, then the section's "i". A page that searches its own list draws no magnifier
 * here either (searchesItself, lib/nav/backBar.ts).
 */
export function NativeBackBar() {
  const pathname = usePathname() ?? "";
  const router = useRouter();
  const { t } = useTranslate();

  if (!shouldShowBack(pathname)) return null;
  // A section whose own page has this bar alone keeps its "i" at the bar's end (2.0, his yes to the drawings of 2026-11-30).
  const section = sectionOfPath(pathname);
  const info = section && BACK_BAR_SECTIONS.includes(section) ? section : null;

  return (
    <div
      // topbar-safe is the existing machinery for exactly this position, and
      // it was written the hard way: inside the shell a `top-0` sticky bar
      // re-pins to the true viewport top on scroll and slides under the clock
      // and battery, so the class pads by the inset, grows its own height to
      // match, and cancels <main>'s .safe-pt with a negative margin so nothing
      // double-pads at rest. Reproducing that by hand here is how the bar ends
      // up half under the status bar again. See globals.css.
      className={TOP_BAR}
      // What stands at the top of the screen (lib/ui/readingPlace.ts).
      data-screen-edge="top"
      // On a long page it steps aside as every other top bar does (lib/ui/scrollAway.ts).
      data-back-bar=""
    >
      <button type="button" data-bar-part="" onClick={() => goBack(router, backFloor(pathname, window.location.search))} aria-label={t("nav.back")} className={TOP_BACK}>
        <ChevronLeft {...TOP_ICON} className="rtl:-scale-x-100" />
      </button>
      <div data-bar-part="" className="ms-auto flex shrink-0 items-center gap-0.5">
        {searchesItself(pathname) ? null : <SearchTrigger />}
        {info ? <SectionInfo section={info} /> : null}
      </div>
    </div>
  );
}
