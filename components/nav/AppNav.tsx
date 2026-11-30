"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { returnBy } from "@/lib/ui/routeMotion";
import { cn } from "@/lib/cn";
import { PremiumNavCta } from "@/components/nav/PremiumNavCta";
import { useScrolled } from "@/lib/useScrolled";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import {
  DiscoverDropdown,
  DISCOVER_CHILD_HREFS,
} from "@/components/nav/DiscoverDropdown";
import { shopEnabled } from "@/lib/shop/flags";
import { Close } from "@/components/ui/icons/Close";
import { Menu } from "@/components/ui/icons/Menu";
import { ReaderAvatar } from "@/components/profile/ReaderAvatar";
import { useMyPicture } from "@/lib/profile/myPicture";
import { useSiteNav } from "@/components/nav/siteNav";
import { alreadyAtPlace } from "@/lib/bible/lastRead";
import { useCloseMenuWhenRowReturns, useNavCompact } from "@/components/nav/useNavCompact";
import { SectionInfo } from "@/components/faq/SectionInfo";
import { sectionOfPath } from "@/lib/faq/sectionFaq";

export function AppNav() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const scrolled = useScrolled();
  // The reader's name and picture, shared with the phone header and the
  // account page (lib/profile/myPicture.ts, which also keeps this nav's old
  // note on never calling auth from an auth callback).
  const me = useMyPicture();
  const signedIn = me.state === "in";
  const { t } = useTranslate();
  const rowRef = useRef<HTMLDivElement>(null);
  // True when the full row does not fit at lg and up: the menu button takes
  // over, exactly as it does below lg. See useNavCompact.
  const compact = useNavCompact(rowRef);
  useCloseMenuWhenRowReturns(compact, setOpen);

  const { primary: NAV, secondary: SECONDARY, menu: MENU } = useSiteNav();
  // The section whose own page this is, if any: its "i" stands in the right-hand group (lib/faq/sectionFaq.ts).
  const section = sectionOfPath(pathname ?? "/");

  function isActive(href: string) {
    return pathname === href || pathname.startsWith(href + "/");
  }

  function isDiscoverActive() {
    if (isActive("/discover")) return true;
    return DISCOVER_CHILD_HREFS.some((h) => isActive(h));
  }

  // Always show the bg when the mobile menu is open, even at the very top.
  const showBg = scrolled || open;

  return (
    <header
      // On a phone, a page that brings its own MobileTopBar replaces this
      // header with it (globals.css, "One bar on a phone"); the attribute is
      // what that rule finds.
      data-appnav
      // What stands at the top of the screen (lib/ui/readingPlace.ts).
      data-screen-edge="top"
      // Clear the iOS notch / status bar on mobile web. viewport-fit=cover
      // (app/layout.tsx) lets the page run under the notch, so without this the
      // back button and menu toggle sit under the status bar and can't be
      // tapped (reported on iPhone Safari). env(safe-area-inset-top) is 0 on
      // desktop and non-notched devices, so this is a no-op there; the native
      // shell uses safe-pt instead and never renders this web nav.
      style={{ paddingTop: "env(safe-area-inset-top, 0px)" }}
      className={cn(
        "sticky top-0 z-40 transition-[background-color,border-color,backdrop-filter] duration-200",
        showBg
          ? "bg-night/85 backdrop-blur border-b border-white/8"
          : "bg-transparent border-b border-transparent",
      )}
    >
      {/* Tighter gaps between lg and xl so the English row fits from 1024px;
          the measured fallback above covers every language it still does not.
          Navbar.tsx carries the same values: change them in both. */}
      <div
        ref={rowRef}
        // Three columns, the outer two sharing what is left alike, so the links stand on the bar's
        // middle and not wherever the two sides' widths left them: 63px left of it at every computer
        // width while the right side was the wider (his word, 2026-11-29: "ensure each section is
        // optimized in terms of spacing and placing"). Where the row is tight, a side keeps its own
        // width (max-content) and the links give way, as the space between them did.
        className="mx-auto max-w-[1240px] h-[72px] grid grid-cols-[minmax(max-content,1fr)_auto_minmax(max-content,1fr)] items-center gap-4 xl:gap-6 px-5 md:px-8"
      >
        <div className="col-start-1 flex items-center gap-3 justify-self-start">
          <button
            type="button"
            aria-label={t("common.back")}
            // Pictured where it can be, as every way back in the app is
            // (lib/ui/routeMotion.ts, 1.9).
            onClick={() => returnBy(() => router.back())}
            style={{ animationDelay: "0ms" }}
            className="appnav-in hit-44 inline-flex items-center justify-center h-9 w-9 rounded-pill border border-paper/20 text-paper/70 hover:text-paper hover:border-paper/40 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-paper focus-visible:outline-offset-2"
          >
            <svg
              width={18}
              height={18}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M15 5 L8 12 L15 19" />
            </svg>
          </button>
          <Link
            href="/"
            style={{ animationDelay: "40ms" }}
            className="appnav-in font-sans text-title-sm font-bold tracking-[-0.01em] text-paper hover:text-paper/80 transition-colors duration-150"
          >
            Purify
          </Link>
        </div>

        {/* Below lg (tablet portrait included), or wherever the row does not
            fit, the menu button takes over so the header never overflows. */}
        <nav className={cn("col-start-2 hidden items-center gap-4 justify-self-center xl:gap-7", !compact && "lg:flex")}>
          {NAV.map((it, i) => {
            const delay = { animationDelay: `${80 + i * 35}ms` };
            if (it.key === "discover") {
              return (
                <DiscoverDropdown
                  key={it.key}
                  pathname={pathname}
                  triggerLabel={it.label}
                  triggerHref={it.href}
                  triggerStyle={delay}
                  triggerClassName={cn(
                    "appnav-in whitespace-nowrap font-sans text-ui font-medium transition-colors duration-150",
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
                style={delay}
                className={cn(
                  "appnav-in whitespace-nowrap font-sans text-ui font-medium transition-colors duration-150",
                  isActive(it.href)
                    ? "text-paper"
                    : "text-paper/65 hover:text-paper",
                )}
              >
                {it.label}
              </Link>
            );
          })}
          {/* The shop is a destination, not a reading surface, so it gets
              its own pill button instead of another text link. Hidden while
              the marketplace flag is dark. */}
          {shopEnabled() && (
            <Link
              href="/shop"
              style={{ animationDelay: `${80 + NAV.length * 35}ms` }}
              className={cn(
                // The pill stands at the row's own gap from the link before it, as every link does
                // from the next. Pulled left by its own padding, its ring stood 12px from Community
                // where the words stand 28px apart (2026-11-29).
                "appnav-in hit-44 inline-flex items-center whitespace-nowrap rounded-pill border px-4 py-1.5 font-sans text-ui font-medium transition-colors duration-150",
                isActive("/shop")
                  ? "border-gold text-gold-pale bg-gold/10"
                  : "border-gold/45 text-gold-pale hover:border-gold hover:bg-gold/10",
              )}
            >
              {t("nav.shop")}
            </Link>
          )}
        </nav>

        <div
          className={cn("appnav-in col-start-3 hidden items-center gap-4 justify-self-end xl:gap-5", !compact && "lg:flex")}
          style={{ animationDelay: `${80 + NAV.length * 35}ms` }}
        >
          {/* On a section's own page, its "i" first in this group, in the links' own ink (2.0; his yes of
              2026-11-30 to docs/plans/v2.0/section-faq/drawings-desktop.jpg): the phone's rule, the right
              end of the top row, where a computer's top row is this bar on every page. */}
          {section ? <SectionInfo section={section} className="text-paper/65" /> : null}
          {SECONDARY.map((it) => (
            <Link
              key={it.key}
              href={it.href}
              className={cn(
                "whitespace-nowrap font-sans text-ui font-medium transition-colors duration-150",
                isActive(it.href)
                  ? "text-paper"
                  : "text-paper/65 hover:text-paper",
              )}
            >
              {it.label}
            </Link>
          ))}
          {signedIn ? (
            <Link
              href="/account"
              aria-label={t("nav.yourAccount")}
              // The ring shows where you are: brighter on /account, and on
              // hover. Neutral since 2026-09-25, no gold (see InitialsAvatar).
              // Their picture when they have one, else their initials.
              className={cn(
                "inline-flex rounded-full p-[2px] ring-1 transition-shadow duration-150",
                isActive("/account")
                  ? "ring-paper/70"
                  : "ring-transparent hover:ring-paper/40",
              )}
            >
              <ReaderAvatar name={me.state === "in" ? me.name : null} picture={me.state === "in" ? me.picture : null} size={32} />
            </Link>
          ) : (
            // Default for both pre-hydration (state "unknown") and confirmed
            // signed-out: show the text link. If a session is later
            // detected the avatar branch above takes over in place.
            <Link
              href="/account"
              className={cn(
                "whitespace-nowrap font-sans text-ui font-medium transition-colors duration-150",
                isActive("/account")
                  ? "text-paper"
                  : "text-paper/65 hover:text-paper",
              )}
            >
              {t("nav.account")}
            </Link>
          )}
          <PremiumNavCta active={isActive("/premium")} />
        </div>

        <button
          type="button"
          aria-label={t("nav.menuToggle")}
          aria-expanded={open}
          className={cn(
            "col-start-3 row-start-1 justify-self-end inline-flex items-center justify-center h-11 w-11 rounded-pill border border-paper/20 text-paper focus-visible:outline-2 focus-visible:outline-paper focus-visible:outline-offset-2",
            !compact && "lg:hidden",
          )}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <Close size={18} /> : <Menu size={20} />}
        </button>
      </div>

      {open && (
        <div className={cn("absolute left-0 right-0 top-full bg-night border-b border-white/8", !compact && "lg:hidden")}>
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
                  className="font-sans text-body font-medium text-paper/85 hover:text-paper py-3 border-b border-white/5 last:border-0"
                >
                  {it.label}
                </Link>
              ),
            )}
            <div className="mt-4">
              <PremiumNavCta
                fullWidth
                active={isActive("/premium")}
                onClick={() => setOpen(false)}
              />
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
