"use client";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { useBibleTabHref } from "@/lib/bible/lastRead";
import { shopEnabled } from "@/lib/shop/flags";

export type SiteNavItem = {
  key: string;
  label: string;
  /** The section's root: where it is lit, and the way back to it. */
  href: string;
  /** Where a click goes, when it is not the root: the Bible's, the reader's place. */
  open?: string;
};

/**
 * The website's destinations, in one place for both menus that list them:
 * the web header (AppNav) and the menu sheet a phone opens from a page's own
 * top bar (SiteMenuButton). Two copies of this list would drift.
 *
 *  - `primary`: the header row's sections, in order.
 *  - `secondary`: the quieter links after them.
 *  - `menu`: everything a phone's menu lists, the shop and the account
 *    included.
 *
 * The Bible opens straight into the book, as the app's tab has since 1.8
 * (his word for the website, 2026-11-29: "when you click the bible it leads
 * you straight into a book (similarly to how the app does it)"): the chapter
 * the reader left, at the verse, and John 1 for a reader who has read
 * nothing (lib/bible/lastRead.ts). /bible, the whole list, stays its root:
 * lit for every page of the Bible, and every old link's.
 */
export function useSiteNav(): {
  primary: SiteNavItem[];
  secondary: SiteNavItem[];
  menu: SiteNavItem[];
} {
  const { t } = useTranslate();
  const bibleHref = useBibleTabHref();
  const primary: SiteNavItem[] = [
    { key: "today", label: t("nav.today"), href: "/prayers/today" },
    { key: "bible", label: t("nav.bible"), href: "/bible", open: bibleHref },
    { key: "prayers", label: t("nav.prayers"), href: "/prayers" },
    { key: "saints", label: t("nav.saints"), href: "/saints" },
    { key: "discover", label: t("nav.discover"), href: "/discover" },
    { key: "calendar", label: t("nav.calendar"), href: "/calendar" },
    { key: "community", label: t("nav.community"), href: "/community" },
  ];
  const secondary: SiteNavItem[] = [{ key: "support", label: t("nav.supportPurify"), href: "/support" }];
  const menu: SiteNavItem[] = [
    ...primary,
    ...(shopEnabled() ? [{ key: "shop", label: t("nav.shop"), href: "/shop" }] : []),
    ...secondary,
    { key: "account", label: t("nav.account"), href: "/account" },
  ];
  return { primary, secondary, menu };
}
