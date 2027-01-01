"use client";

import { useLayoutEffect, useRef } from "react";
import { cn } from "@/lib/cn";
import { onPhoneLetters, phoneLetters } from "@/lib/ui/phoneLetters";
import { fitTitle, TITLE_MAX_PX } from "@/lib/ui/titleFit";
import { MobilePremiumButton } from "@/components/nav/MobilePremiumButton";
import { NotificationsButton } from "@/components/nav/NotificationsButton";
import { TopBarStreak } from "@/components/streak/TopBarStreak";
import { SearchTrigger } from "@/components/search/SearchTrigger";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { SectionInfo } from "@/components/faq/SectionInfo";
import { usePremiumTier } from "@/lib/entitlements/usePremiumTier";
import type { SectionId } from "@/lib/faq/sectionFaq";

/**
 * The phone's tab bar: one bar, drawn the same on all five tabs (Today,
 * Bible, Discover, Prayers, You) and on Reading.
 *
 * The owner, 2026-10-16: the five tabs each drew the top right differently
 * ("Same design on all"), Support did nothing useful there, the Premium pill
 * sat on the left on Today and on the right elsewhere, and its star was a
 * vibe-coded symbol. So: the tab's name on the left, and on the right, in
 * this order on every tab, the Premium pill, search and the bell. Nothing
 * else rides in the bar, so what is right of the title is the same width on
 * every tab and the pill never moves between them. Support stays a row in
 * Settings and the computer's header keeps its link.
 *
 * The streak rode beside the pill from 1.7.1 (the owner, 2026-10-17: "put
 * the streak at the top, like right next to plus") until 1.8, when he picked
 * the lighter bar, round 15 A, "Lighter, no streak" (Homebase/boards/
 * purify-master/r18/choose/15-top-bar.png): the flame and the count left the
 * bar on every tab, since it is the one bar, and the streak lived on Today as
 * the prayer rope (components/today/StreakRow.tsx). In 2.0 it is back at the
 * top right (his word of 2026-12-05, "put it visually on the top right"),
 * first in the row (components/streak/TopBarStreak.tsx), and the rope keeps
 * the You tab. A name too long for the
 * room still steps down in size until it fits (lib/ui/titleFit.ts) rather
 * than being cut. Where even its smallest would be cut beside the round "i"
 * (Bible and Prayers), the flame steps aside: the streak stands on Today and
 * on You, and the "i" nowhere else.
 *
 * The title is the screen's one h1, in the app's sans since 2.1 (the computer's
 * bar and the phone's were redrawn together, docs/plans/v2.1/topbar-revamp/):
 * it was set in Lora by the global heading rule, which a utility class cannot
 * beat, so globals.css names this bar's h1 after that rule.
 * In the apps the bar stays at the top while the page scrolls under it, and
 * clears the status bar itself (`.tab-topbar` in globals.css, beside
 * `.topbar-safe`, cancels the page's own inset so nothing pads twice). On a
 * phone's browser it scrolls away under the website's header. `sticky={false}`
 * is for Reading, which sits under the apps' back bar, already pinned there.
 *
 * Solid `bg-night`, not a translucent blur: the Android WebView bleeds
 * imagery through backdrop-filter and drops frames while scrolling.
 *
 * Over a page's own picture it starts clear (Prayers, 1.8, the owner's merged
 * pick of round 4): globals.css takes the ground and the hairline away while
 * the picture is on the page and not yet gone up under the bar
 * (components/mobile/PrayersHero.tsx), phones only. The bar itself is the
 * same on every tab and takes no prop for it.
 */
export function MobileHeader({
  title,
  titleKey,
  sticky = true,
  info,
  quietPlus = false,
  streak = true,
}: {
  title?: string;
  /** Catalog key resolved client-side; wins over title. */
  titleKey?: string;
  sticky?: boolean;
  /**
   * The section whose questions its "i" opens, just after the title (2.0, his
   * yes to the drawings of 2026-11-30): Prayers and the Bible, whose row
   * already holds Plus, search and the bell. None on Today or You.
   */
  info?: SectionId;
  /** The tabs for reading and prayer draw the Plus pill quiet (MobilePremiumButton; the fifty, 42). */
  quietPlus?: boolean;
  /**
   * The streak's flame (TopBarStreak). You leaves it out: its streak row says the same, and a screen says each
   * thing once (2.1, round 12 item 1, his yes of 2026-12-20). The other tabs keep it.
   */
  streak?: boolean;
}) {
  const { t } = useTranslate();
  const resolvedTitle = titleKey ? t(titleKey) : title;
  const tier = usePremiumTier();
  const holds = tier === "plus" || tier === "pro";
  // Typed by `as`: the one-bar test reads every <Capitalised token here as a
  // drawn component, a type argument included.
  const nameRef = useRef(null as HTMLHeadingElement | null);
  const rowRef = useRef(null as HTMLDivElement | null);
  const hasInfo = Boolean(info);

  // The name is measured at the bar's own size, then drawn as large as the
  // room left for it allows (lib/ui/titleFit.ts): again whenever that room
  // changes (the pill's word arriving, a phone turned) or a font lands. Before the
  // paint, so a screen opened from the tab bar never shows the name cut first.
  useLayoutEffect(() => {
    const h1 = nameRef.current;
    if (!h1) return;
    let room = -1;
    const word = document.createRange();
    word.selectNodeContents(h1);
    const draw = () => {
      h1.style.fontSize = "";
      const full = parseFloat(getComputedStyle(h1).fontSize) || TITLE_MAX_PX;
      // Worked out as it is drawn; the phone's larger letters multiply what is set (lib/ui/phoneLetters.ts).
      const phone = phoneLetters(h1);
      const wide = word.getBoundingClientRect().width;
      const left = h1.getBoundingClientRect().width;
      let size = fitTitle(h1.scrollWidth, h1.clientWidth, full);
      // Those are whole pixels, and took a word half a pixel too wide for one that fits.
      if ((wide * size) / full > left) size = fitTitle(wide, left, full);
      if (size < full) h1.style.fontSize = `${size / phone}px`;
    };
    const fit = () => {
      const row = hasInfo ? rowRef.current : null;
      row?.removeAttribute("data-streak-aside");
      draw();
      if (!row || word.getBoundingClientRect().width <= h1.getBoundingClientRect().width + 0.05) return;
      row.setAttribute("data-streak-aside", "");
      draw();
    };
    fit();
    const watch = new ResizeObserver(([entry]) => {
      const width = entry.contentRect.width;
      if (Math.abs(width - room) < 0.5) return;
      room = width;
      fit();
    });
    watch.observe(h1);
    const fonts = typeof document !== "undefined" ? document.fonts : undefined;
    fonts?.addEventListener?.("loadingdone", fit);
    const deaf = onPhoneLetters(fit);
    return () => {
      deaf();
      watch.disconnect();
      fonts?.removeEventListener?.("loadingdone", fit);
    };
    // The pill leaving (`holds`) gives its room back, and the flame its place.
  }, [resolvedTitle, hasInfo, holds]);

  return (
    <header
      data-tab-topbar=""
      // What stands at the top of the screen, which a page going to a place
      // keeps clear of (lib/ui/readingPlace.ts).
      data-screen-edge="top"
      className={cn("z-30 border-b border-paper/8 bg-night py-2", sticky && "tab-topbar")}
    >
      {/* The row lines up with the body below it, the same column on a
          tablet. The end padding is short by the bell's own margin, so the
          bell's line ends where the body's text does, its 44px touch box
          reaching into the gutter. */}
      <div
        ref={rowRef}
        // It goes up with the bar's foot as the bar rolls up (app/globals.css, data-bars-away).
        data-bar-part=""
        className="flex h-11 items-center gap-2 ps-5 pe-[9px] md:mx-auto md:w-full md:max-w-[760px] lg:max-w-[880px] [&[data-streak-aside]_:is([data-bar-streak],[data-bar-streak-hold])]:hidden"
      >
        {/* `title-in` lifts the title a few px as the screen arrives. Transform
            only: the opacity is already owned by `.route-fade` above it. */}
        <h1 ref={nameRef} className={cn("title-in min-w-0 truncate text-lede leading-tight tracking-[-0.01em] text-paper", !info && "flex-1")}>
          {resolvedTitle}
        </h1>
        {info ? (
          <>
            {/* The glyph about ten pixels from the title's last letter: its target's own room is twelve. */}
            <SectionInfo section={info} className="-ms-1.5 text-paper/80" />
            <span aria-hidden className="flex-1" />
          </>
        ) : null}
        {/* data-tab-actions: where the bar stands over a page's picture
            (Prayers, 1.8), globals.css sets the round buttons on plates,
            the Premium pill keeping its own.
            One gap between the three, the row's own 8px, and no margin on
            any of them: the pill stood 2px from search and search had no
            room at all from the bell, so on those plates the two touched
            while the pill did not (the owner's build 80 note 5). Each keeps
            its own 44px box; the gap is between the boxes. */}
        <div data-tab-actions="" className="flex shrink-0 items-center gap-2">
          {streak ? <TopBarStreak /> : null}
          {/* The Plus pill for a reader who does not hold it, the one thing the bar offers; a reader
              who holds it has it on their picture on You, and their plan in Settings (2.1, as on the
              computer's bar: docs/plans/v2.1/topbar-revamp/). */}
          {holds ? null : (
            <span data-plus-pill="" className="inline-flex">
              <MobilePremiumButton quiet={quietPlus} />
            </span>
          )}
          <SearchTrigger iconSize={24} className="text-paper/80" tour="search" />
          <NotificationsButton />
        </div>
      </div>
    </header>
  );
}
