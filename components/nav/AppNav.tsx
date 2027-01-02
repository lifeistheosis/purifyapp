"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { PremiumNavCta } from "@/components/nav/PremiumNavCta";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import {
  DiscoverDropdown,
  DISCOVER_CHILD_HREFS,
} from "@/components/nav/DiscoverDropdown";
import { shopEnabled } from "@/lib/shop/flags";
import { Close } from "@/components/ui/icons/Close";
import { Menu } from "@/components/ui/icons/Menu";
import { PurifyMark } from "@/components/ui/PurifyMark";
import { AccountMenu } from "@/components/nav/AccountMenu";
import { PlusPictureMark } from "@/components/premium/PlusPictureMark";
import { ReaderAvatar } from "@/components/profile/ReaderAvatar";
import { usePremiumTier } from "@/lib/entitlements/usePremiumTier";
import { useMyPicture } from "@/lib/profile/myPicture";
import { useSiteNav } from "@/components/nav/siteNav";
import { alreadyAtPlace } from "@/lib/bible/lastRead";
import { litPlace } from "@/lib/nav/litPlace";
import { useBarGround } from "@/components/nav/useBarGround";
import { useCloseMenuWhenRowReturns, useNavFit } from "@/components/nav/useNavCompact";
import { SectionInfo } from "@/components/faq/SectionInfo";
import { NotificationsButton } from "@/components/nav/NotificationsButton";
import { SearchTrigger } from "@/components/search/SearchTrigger";
import { sectionOfPath } from "@/lib/faq/sectionFaq";

/**
 * The website's one bar, on the front page and on every page after it (his
 * word, 2026-12-02: "the ui difference on when you click today is very
 * clear. ensure the whole top bar stays consistent no matter the page its
 * on"). Until then the front page drew a bar of its own (Navbar.tsx, gone):
 * the cross and the word, its links brighter, "Account" in words for a reader
 * signed in; and every other page drew this one with a back arrow where the
 * cross stood, the word moved over, its links fainter, the reader's picture,
 * and a cascade as it came in. Two copies of one bar drift, and these had.
 *
 * What holds it still from page to page:
 *  - one component, so every page draws the same parts in the same places;
 *  - one place lit, the nearest (lib/nav/litPlace.ts): Today, not Today and
 *    Prayers, on Today;
 *  - the section's "i" keeps a place of its own in the right-hand group on
 *    every page, empty where the page is not a section's own, so the links
 *    do not move 49px when it comes and goes (measured on the main web,
 *    2026-12-02);
 *  - no entrance cascade: the bar does not arrive, it is already there, and
 *    the page change passes under it (view-transition-name app-nav on
 *    [data-appnav], app/globals.css).
 * A way back is the browser's on the website, as AppFrame's own note says of
 * the native back bar: the cross leads home from every page.
 *
 * Held by lib/nav/__tests__/oneBar.test.ts.
 */
export function AppNav() {
  const pathname = usePathname() ?? "/";
  const [open, setOpen] = useState(false);
  // The reader's name and picture, shared with the phone header and the
  // account page (lib/profile/myPicture.ts, which also keeps this nav's old
  // note on never calling auth from an auth callback). Held in one store, so a
  // page change does not read it again and the picture does not flicker.
  const me = useMyPicture();
  const signedIn = me.state === "in";
  // A reader who holds Plus or Pro wears it as a check on their picture (AccountMenu), and the bar
  // carries no Plus pill for them: the pill is for those who do not have it yet.
  // Read from the tier the device keeps, not from the session, which arrives later: gated on the session,
  // the pill stood until it did (his report of 2026-12-11). The pre-paint mark covers the first frame.
  const tier = usePremiumTier();
  const holdsPlus = tier === "plus" || tier === "pro";
  const { t } = useTranslate();
  const barRef = useRef<HTMLElement>(null);
  // Its ground and its line come in with the page, and are whole under the open menu.
  useBarGround(barRef, open);
  const rowRef = useRef<HTMLDivElement>(null);
  // How the row fits at lg and up (lib/nav/navFit.ts): its own spacing, a snug
  // one where that does not fit (a Plus reader's row, with the bell, needed
  // 1263px of 1240 in 2.1), or, where neither fits, the menu button, exactly
  // as below lg.
  const fit = useNavFit(rowRef);
  const compact = fit === "menu";
  const snug = fit === "snug";
  useCloseMenuWhenRowReturns(compact, setOpen);

  const { primary: NAV, secondary: SECONDARY, menu: MENU } = useSiteNav();
  // The section whose own page this is, if any: its "i" stands in the right-hand group (lib/faq/sectionFaq.ts).
  const section = sectionOfPath(pathname);

  // One place lit on a page, the nearest root that holds it. Discover's own
  // pages light Discover, as its dropdown lists them.
  const lit = litPlace(pathname, [
    ...NAV.map((it) => it.href),
    ...DISCOVER_CHILD_HREFS,
    ...(shopEnabled() ? ["/shop"] : []),
    ...SECONDARY.map((it) => it.href),
    "/account",
    "/pricing",
  ]);
  function isActive(href: string) {
    return lit === href;
  }
  function isDiscoverActive() {
    return lit === "/discover" || (lit !== null && DISCOVER_CHILD_HREFS.includes(lit));
  }

  return (
    <header
      ref={barRef}
      // On a phone, a page that brings its own MobileTopBar replaces this
      // header with it (globals.css, "One bar on a phone"); the attribute is
      // what that rule finds, and what pictures the bar apart from the page
      // in a page change (view-transition-name app-nav).
      data-appnav
      // What stands at the top of the screen (lib/ui/readingPlace.ts): the
      // footer's language list, opened upward, stops under it.
      data-screen-edge="top"
      // Clear the iOS notch / status bar on mobile web. viewport-fit=cover
      // (app/layout.tsx) lets the page run under the notch, so without this the
      // menu toggle sits under the status bar and can't be tapped (reported on
      // iPhone Safari). env(safe-area-inset-top) is 0 on desktop and
      // non-notched devices, so this is a no-op there; the native shell uses
      // safe-pt instead and never renders this web nav.
      style={{ paddingTop: "env(safe-area-inset-top, 0px)" }}
      // Today brings a bar of its own on a phone. It is written after this one, so a page that came in two pieces was
      // painted with this bar first, and moved up 73px when the other came: here this one never stands.
      className={cn("sticky top-0 z-40 border-b border-transparent", pathname === "/prayers/today" && "max-md:hidden")}
    >
      {/* Its ground and its line, apart, since they come in apart (lib/nav/barGround.ts; app/globals.css, "The
          website's bar comes in"): the line fades, and the ground covers before a word can reach it. On the front page
          and the EIKON store the ground fades too. */}
      <span aria-hidden="true" data-bar-ground="" className="absolute inset-x-0 -bottom-px top-0 -z-10 bg-night/85 pointer-events-none" />
      <span aria-hidden="true" data-bar-line="" className="absolute inset-x-0 -bottom-px -z-10 border-b border-white/8" />

      {/* Tighter gaps between lg and xl so the English row fits from 1024px;
          where it still does not, the snug gaps, and then the menu (useNavFit). */}
      <div
        ref={rowRef}
        // Three columns, the outer two sharing what is left alike, so the links stand on the bar's
        // middle and not wherever the two sides' widths left them (his word, 2026-11-29: "ensure
        // each section is optimized in terms of spacing and placing"). Where the row is tight, a
        // side keeps its own width (max-content) and the links give way, as the space between them did.
        className={cn(
          "mx-auto max-w-[1240px] h-[72px] grid grid-cols-[minmax(max-content,1fr)_auto_minmax(max-content,1fr)] items-center px-5 md:px-8",
          // Snug, the word Purify keeps its 17px from the links: closer, it read as one run of words.
          snug ? "gap-4" : "gap-4 xl:gap-6",
        )}
      >
        <Link
          href="/"
          className="group col-start-1 inline-flex min-h-11 items-center gap-3 justify-self-start font-sans text-title-sm font-bold tracking-[-0.01em] text-paper hover:text-paper/80 transition-colors duration-150"
        >
          {/* The cross in a 36px slot, centred, as the row has always measured it. */}
          <span className="inline-flex h-9 w-9 items-center justify-center">
            <PurifyMark
              size={24}
              className="text-gold-pale transition-colors group-hover:text-paper"
            />
          </span>
          Purify
        </Link>

        {/* Below lg (tablet portrait included), or wherever the row does not
            fit, the menu button takes over so the header never overflows. */}
        <nav className={cn("col-start-2 hidden items-center justify-self-center", snug ? "gap-3 xl:gap-4" : "gap-4 xl:gap-7", !compact && "lg:flex")}>
          {NAV.map((it) => {
            if (it.key === "discover") {
              return (
                <DiscoverDropdown
                  key={it.key}
                  pathname={pathname}
                  triggerLabel={it.label}
                  triggerHref={it.href}
                  triggerClassName={cn(
                    "hit-44 whitespace-nowrap font-sans text-ui font-medium transition-colors duration-150",
                    isDiscoverActive()
                      ? "text-paper"
                      : "text-paper/65 hover:text-paper",
                  )}
                />
              );
            }
            return (
              <Link
                key={it.key}
                href={it.open ?? it.href}
                // In the chapter the Bible would open, it goes nowhere, as the app's tab.
                onClick={(e) => {
                  if (it.open && alreadyAtPlace(pathname, it.open)) e.preventDefault();
                }}
                aria-current={isActive(it.href) ? "page" : undefined}
                className={cn(
                  "hit-44 whitespace-nowrap font-sans text-ui font-medium transition-colors duration-150",
                  isActive(it.href)
                    ? "text-paper"
                    : "text-paper/65 hover:text-paper",
                )}
              >
                {it.label}
              </Link>
            );
          })}
          {/* The shop, a word among the words (2.1, his yes of 2026-12-11 to docs/plans/v2.1/topbar-revamp/): a pill
              for a place to go was the bar's second pill style, beside Plus's. Hidden while the
              marketplace flag is dark. */}
          {shopEnabled() && (
            <Link
              href="/shop"
              aria-current={isActive("/shop") ? "page" : undefined}
              className={cn(
                "hit-44 whitespace-nowrap font-sans text-ui font-medium transition-colors duration-150",
                isActive("/shop") ? "text-paper" : "text-paper/65 hover:text-paper",
              )}
            >
              {t("nav.shop")}
            </Link>
          )}
        </nav>

        <div
          className={cn(
            "col-start-3 hidden items-center justify-self-end",
            // Snug, the bell stands against the "i" (or its kept place): two 44px icons whose own
            // padding already parts their glyphs, read as one pair beside the words.
            snug ? "gap-3 xl:gap-4 [&>[data-tour=bell]]:-ms-3 xl:[&>[data-tour=bell]]:-ms-4" : "gap-4 xl:gap-5",
            !compact && "lg:flex",
          )}
        >
          {/* On a section's own page, its "i" first in this group, in the links' own ink (2.0; his yes of
              2026-11-30 to docs/plans/v2.0/section-faq/drawings-desktop.jpg): the phone's rule, the right
              end of the top row, where a computer's top row is this bar on every page. On every other
              page its place is kept, empty, so the group is one width on every page and nothing beside
              it moves (2026-12-02). */}
          {section ? (
            <SectionInfo section={section} className="text-paper/65" />
          ) : (
            <span aria-hidden="true" data-section-info-place="" className="h-11 w-11 shrink-0" />
          )}
          {/* The bell, left of Support, for a reader signed in (2.1; his word of 2026-12-11: "on the left
              of support, there's like a little notification. But this notification is only created when
              the user makes an account and they're logged into the account"). Signed out, nothing stands
              here. The same bell and sheet as the phone's (NotificationsButton). */}
          {signedIn ? <NotificationsButton desktop /> : null}
          {/* Support is in the picture's menu and the footer (2.1, his yes): on the bar as well, it was
              said twice on every page. */}
          {signedIn ? (
            // Their picture when they have one, else their initials; its menu holds the account,
            // their Plus, Support and Settings (AccountMenu).
            <AccountMenu
              name={me.state === "in" ? me.name : null}
              picture={me.state === "in" ? me.picture : null}
              tier={tier}
              pathname={pathname}
              lit={isActive("/account")}
            />
          ) : (
            // Default for both pre-hydration (state "unknown") and confirmed
            // signed-out: show the text link. If a session is later
            // detected the avatar branch above takes over in place.
            <Link
              href="/account"
              aria-current={isActive("/account") ? "page" : undefined}
              className={cn(
                "hit-44 whitespace-nowrap font-sans text-ui font-medium transition-colors duration-150",
                isActive("/account")
                  ? "text-paper"
                  : "text-paper/65 hover:text-paper",
              )}
            >
              {t("nav.account")}
            </Link>
          )}
          {holdsPlus ? null : (
            <span data-plus-pill="" className="contents">
              <PremiumNavCta active={isActive("/pricing")} />
            </span>
          )}
        </div>

        {/* Below lg, or wherever the row does not fit: the section's "i", search and, for a reader signed in,
            the bell, then the menu, one bar (2.1, his yes of 2026-12-14 to the minimalist batch, 2). On a
            phone they stood in a second row under this one, the tab's own (MobileHeader), which the website
            no longer draws (globals.css, "One bar on a phone's browser, the tabs too"). Signed out, no bell,
            as on the computer. The "i" steps aside on a phone under 360 wide, where the row has no room. */}
        <div data-appnav-phone="" className={cn("col-start-3 row-start-1 flex items-center gap-1 justify-self-end", !compact && "lg:hidden")}>
          {section ? <SectionInfo section={section} className="text-paper/80 max-[359.98px]:hidden" /> : null}
          <SearchTrigger iconSize={22} className="text-paper/80" tour="search" />
          {signedIn ? <NotificationsButton desktop /> : null}
          <button
            type="button"
            aria-label={t("nav.menuToggle")}
            aria-expanded={open}
            className="ms-1 inline-flex h-11 w-11 items-center justify-center rounded-pill border border-paper/20 text-paper focus-visible:outline-2 focus-visible:outline-paper focus-visible:outline-offset-2"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <Close size={18} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* No taller than the room under the row (72px and the notch), and it scrolls inside itself: the bar stays at the
          top of the screen, so on a short phone no swipe could reach the rows below the edge. */}
      {open && (
        <div
          data-appnav-menu=""
          className={cn(
            "absolute left-0 right-0 top-full overflow-y-auto overscroll-contain bg-night border-b border-white/8",
            "max-h-[calc(100vh-72px-env(safe-area-inset-top,0px)-env(safe-area-inset-bottom,0px))]",
            "supports-[height:100dvh]:max-h-[calc(100dvh-72px-env(safe-area-inset-top,0px)-env(safe-area-inset-bottom,0px))]",
            !compact && "lg:hidden",
          )}
        >
          <nav className="flex flex-col px-5 py-4 gap-1">
            {MENU.map(
              (it) => (
                <Link
                  key={it.key}
                  href={it.open ?? it.href}
                  onClick={(e) => {
                    if (it.open && alreadyAtPlace(pathname, it.open)) e.preventDefault();
                    setOpen(false);
                  }}
                  aria-current={isActive(it.href) ? "page" : undefined}
                  className="flex items-center gap-3 font-sans text-body font-medium text-paper/85 hover:text-paper py-3 border-b border-white/5 last:border-0"
                >
                  {/* Signed in, the account is the reader's own picture, wearing their Plus, as the
                      computer's bar draws it (2.1, docs/plans/v2.1/topbar-revamp/). */}
                  {it.key === "account" && signedIn ? (
                    <>
                      <span className="relative inline-flex shrink-0 rounded-full p-[2px]">
                        <ReaderAvatar name={me.state === "in" ? me.name : null} picture={me.state === "in" ? me.picture : null} size={32} />
                        {holdsPlus ? <PlusPictureMark /> : null}
                      </span>
                      {t("nav.yourAccount")}
                    </>
                  ) : (
                    it.label
                  )}
                </Link>
              ),
            )}
            {/* The Plus pill for a reader who does not hold it; a reader who does has it on their picture. */}
            {holdsPlus ? null : (
              <div data-plus-pill="" className="mt-4">
                <PremiumNavCta
                  fullWidth
                  active={isActive("/pricing")}
                  onClick={() => setOpen(false)}
                />
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
