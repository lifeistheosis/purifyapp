"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useScrolled } from "@/lib/useScrolled";
import { cn } from "@/lib/cn";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import {
  DiscoverDropdown,
  DISCOVER_CHILD_HREFS,
} from "@/components/nav/DiscoverDropdown";
import { PurifyMark } from "@/components/ui/PurifyMark";
import { PremiumNavCta } from "@/components/nav/PremiumNavCta";
import { shopEnabled } from "@/lib/shop/flags";
import { Close } from "@/components/ui/icons/Close";
import { Menu } from "@/components/ui/icons/Menu";
import { useCloseMenuWhenRowReturns, useNavCompact } from "@/components/nav/useNavCompact";
import { useBibleTabHref } from "@/lib/bible/lastRead";

export function Navbar() {
  const scrolled = useScrolled();
  const [open, setOpen] = useState(false);
  const pathname = usePathname() ?? "/";
  const { t } = useTranslate();
  const rowRef = useRef<HTMLDivElement>(null);
  // Same measured fallback as AppNav: the menu button wherever the row does
  // not fit, not only below lg.
  const compact = useNavCompact(rowRef);
  useCloseMenuWhenRowReturns(compact, setOpen);

  // The Bible opens straight into the book, as in the header of every other
  // page (components/nav/siteNav.ts) and the app's tab.
  const bibleHref = useBibleTabHref();
  const navItems: { key: string; label: string; href: string; open?: string }[] = [
    { key: "today", label: t("nav.today"), href: "/prayers/today" },
    { key: "bible", label: t("nav.bible"), href: "/bible", open: bibleHref },
    { key: "prayers", label: t("nav.prayers"), href: "/prayers" },
    { key: "saints", label: t("nav.saints"), href: "/saints" },
    { key: "discover", label: t("nav.discover"), href: "/discover" },
    { key: "calendar", label: t("nav.calendar"), href: "/calendar" },
    { key: "community", label: t("nav.community"), href: "/community" },
  ];

  function isActive(href: string) {
    return pathname === href || pathname.startsWith(href + "/");
  }

  function isDiscoverActive() {
    if (isActive("/discover")) return true;
    return DISCOVER_CHILD_HREFS.some((h) => isActive(h));
  }

  const secondary = [
    { key: "support", label: t("nav.support"), href: "/support" },
    { key: "account", label: t("nav.account"), href: "/account" },
  ];

  // Force the dark bg on while the mobile menu is open so the panel reads cleanly.
  const showBg = scrolled || open;

  return (
    <header
      // What stands at the top of the screen (lib/ui/readingPlace.ts): the footer's language
      // list, opened upward, stops under it (2026-11-29).
      data-screen-edge="top"
      className={cn(
        // It fills at once as the page leaves its top, and clears over 200ms when it comes back:
        // filling over 200ms, a quick glide or one turn of the wheel carried the page under a bar
        // still clear, and the two were read through each other (2 Kings and Genesis, 2026-11-29).
        "sticky top-0 z-40 h-[72px] transition-[background-color,border-color,backdrop-filter]",
        showBg ? "duration-0" : "duration-200",
        showBg
          ? "bg-night/85 backdrop-blur border-b border-white/8"
          : "bg-transparent border-b border-transparent",
      )}
    >
      {/* Geometry here is deliberately identical to AppNav's row: same
          container gap, same left-cluster width, same nav gap, same
          breakpoint. Home renders this Navbar and every other page renders
          AppNav, so any difference between the two reads as the header
          jumping the moment you leave home. It did: this row used gap-4 with
          a 24px mark, AppNav uses gap-6 with a 36px back button, so the
          wordmark and every link after it shifted 14px right on navigation.
          If you change one of these four values, change it in both files.
          Since 2026-09-27 the gaps are tighter between lg and xl, and both
          rows fall back to the menu wherever they measure too wide. */}
      <div
        ref={rowRef}
        // Three columns, the links on the bar's middle, as AppNav (2026-11-29).
        className="mx-auto max-w-[1240px] h-full grid grid-cols-[minmax(max-content,1fr)_auto_minmax(max-content,1fr)] items-center gap-4 xl:gap-6 px-5 md:px-8"
      >
        <Link
          href="/"
          className="group col-start-1 inline-flex min-h-11 items-center gap-3 justify-self-start font-sans text-title-sm font-bold tracking-[-0.01em] text-paper hover:text-paper/80 transition-colors duration-150"
        >
          {/* h-9 w-9 so the mark occupies exactly the slot AppNav's back
              button does; the cross itself stays 24px, centred in it. */}
          <span className="inline-flex h-9 w-9 items-center justify-center">
            <PurifyMark
              size={24}
              className="text-gold-pale transition-colors group-hover:text-paper"
            />
          </span>
          Purify
        </Link>

        {/* gap-7 and the lg breakpoint both match AppNav. The row was gap-9
            from md, but it carries the same seven links plus the Shop pill
            that AppNav needs ~900px for, so between 768px and 1024px the home
            header was fitting that row into a space AppNav had already
            decided was too small. */}
        <nav className={cn("col-start-2 hidden items-center gap-4 justify-self-center xl:gap-7", !compact && "lg:flex")}>
          {navItems.map((item) => {
            if (item.key === "discover") {
              return (
                <DiscoverDropdown
                  key={item.key}
                  pathname={pathname}
                  triggerLabel={item.label}
                  triggerHref={item.href}
                  triggerClassName={cn(
                    "whitespace-nowrap font-sans text-ui font-medium transition-colors duration-150",
                    isDiscoverActive()
                      ? "text-paper"
                      : "text-paper/85 hover:text-paper",
                  )}
                />
              );
            }
            return (
              <Link
                key={item.key}
                href={item.open ?? item.href}
                className="whitespace-nowrap font-sans text-ui font-medium text-paper/85 hover:text-paper transition-colors duration-150"
              >
                {item.label}
              </Link>
            );
          })}
          {/* The shop is a destination, not a reading surface, so it gets
              its own pill button instead of another text link. Hidden while
              the marketplace flag is dark. */}
          {shopEnabled() && (
            <Link
              href="/shop"
              className={cn(
                // The pill stands at the row's own gap from the link before it, as AppNav's does (2026-11-29).
                "hit-44 inline-flex items-center whitespace-nowrap rounded-pill border px-4 py-1.5 font-sans text-ui font-medium transition-colors duration-150",
                isActive("/shop")
                  ? "border-gold text-gold-pale bg-gold/10"
                  : "border-gold/45 text-gold-pale hover:border-gold hover:bg-gold/10",
              )}
            >
              {t("nav.shop")}
            </Link>
          )}
        </nav>

        {/* lg, not sm, and it has to move in step with the link row above and
            the hamburger below. All three gate at the same breakpoint in
            AppNav; splitting them here would leave a band of widths with the
            link row hidden and no hamburger to replace it. */}
        <div className={cn("col-start-3 hidden items-center gap-4 justify-self-end xl:gap-5", !compact && "lg:flex")}>
          {secondary.map((item) => (
            <Link
              key={item.key}
              href={item.href}
              className="whitespace-nowrap font-sans text-ui font-medium text-paper/85 hover:text-paper transition-colors duration-150"
            >
              {item.label}
            </Link>
          ))}
          <PremiumNavCta active={isActive("/premium")} />
        </div>

        {/* Mobile hamburger */}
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
        <div className={cn("absolute left-0 right-0 top-[72px] bg-night border-b border-white/8 shadow-lg", !compact && "lg:hidden")}>
          <nav className="flex flex-col px-5 py-3">
            {[
              ...navItems,
              ...(shopEnabled()
                ? [{ key: "shop", label: t("nav.shop"), href: "/shop" }]
                : []),
              ...secondary,
            ].map((it: { key: string; label: string; href: string; open?: string }) => (
              <Link
                key={it.key}
                href={it.open ?? it.href}
                onClick={() => setOpen(false)}
                className="font-sans text-body font-medium text-paper/85 hover:text-paper py-3.5 border-b border-white/5 last:border-0"
              >
                {it.label}
              </Link>
            ))}
            <div className="mt-4 mb-2">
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
