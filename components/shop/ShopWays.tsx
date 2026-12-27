"use client";

import Link from "next/link";
import { useEffect, useSyncExternalStore } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { NewPiecesRow } from "@/components/shop/NewPiecesSignup";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { useIsNative } from "@/lib/platform/native";
import { fetchShopStore } from "@/lib/shop/catalogClient";
import { readLocalSessionUser } from "@/lib/supabase/localSession";
import type { ShopStore } from "@/lib/shop/types";

/** The stores that have a row of their own; past these, one row opens the list of them all. */
const DOORS = 4;

/** Who is reading does not change under an open page. */
const still = () => () => {};

/**
 * The foot of the shop's front page (docs/plans/shop/front-page.md): the ways on from it as rows in one tray, each with
 * its own words. They were four panels, a phone's screen and more between them. The sellers' invitation keeps his
 * "middle way" (2026-12-20, round 12's item 13): the website has the whole of it, words and note, and the apps end
 * with one small line.
 */
export function ShopWays({ stores, signed = false, className }: { stores: readonly ShopStore[]; signed?: boolean; className?: string }) {
  const { t } = useTranslate();
  const native = useIsNative();
  // Read from the device in the first frame, never asked for: a row that came later pushed the others. The website's own
  // HTML is drawn before that, by what its server saw (`signed`), so the guest's row is not in it for a signed-in reader.
  const guest = useSyncExternalStore(still, () => !readLocalSessionUser(), () => !signed);

  // A store's room is read as its door is shown, so it opens whole (StoreDoor.tsx does the same).
  const doors = stores.slice(0, DOORS).map((s) => s.slug).join(" ");
  useEffect(() => {
    for (const slug of doors.split(" ").filter(Boolean)) fetchShopStore(slug).catch(() => {});
  }, [doors]);

  const rows: { href: string; title: string; line?: string }[] = [
    ...(guest ? [{ href: "/signup", title: t("shop.exitTitle"), line: t("shop.exitSignup") }] : []),
    { href: "/shop/request", title: t("shop.lookingForASaintYou"), line: t("shop.tellUsWhoYouRe") },
    ...stores.slice(0, DOORS).map((s) => ({ href: `/shop/${s.slug}`, title: s.public_name, line: t("shop.visitTheStore") })),
    ...(stores.length > DOORS ? [{ href: "/shop/stores", title: t("shop.allStores") }] : []),
    ...(native ? [] : [{ href: "/shop/sell", title: t("shop.doYouMakeOrSell"), line: t("shop.purifyIsOpeningACuratedX") }]),
  ];

  return (
    <div className={className}>
      {/* The tray's edge and the space between its two halves are the set's, so its second column stands on the page's
          own. A row is tapped to the tray's edge; its title is level with the one beside it. A last row that stands alone is given
          the whole width (globals.css), but for a signed-in reader, where one more may still come beside it. */}
      <ul data-may-grow={guest ? undefined : ""} className="grid rounded-2xl border border-paper/10 bg-night-soft/50 px-4 tab:grid-cols-2 tab:gap-x-6 md:gap-x-10 md:px-6">
        {rows.map((row) => (
          <li key={row.href} className="shop-way">
            <Link
              href={row.href}
              className="tap-press group -mx-4 flex h-full items-center justify-between gap-4 px-4 py-4 tab:-mx-3 tab:px-3 md:-mx-5 md:px-5 md:py-6"
            >
              <span className="flex min-w-0 flex-col gap-3 self-start">
                <span className="shop-ink block font-sans text-ui font-semibold leading-[1.3] text-paper lg:text-[16px]">{row.title}</span>
                {row.line ? (
                  <span className="shop-ink block max-w-[56ch] text-pretty font-sans text-detail leading-[1.4] text-paper/70 group-hover:text-paper/85">{row.line}</span>
                ) : null}
              </span>
              <ChevronRight size={16} aria-hidden className="shrink-0 text-paper/50 group-hover:text-paper rtl:-scale-x-100" />
            </Link>
          </li>
        ))}
        {guest ? null : <NewPiecesRow beside={rows.length % 2 === 1} />}
      </ul>
      {native ? (
        <Link
          href="/shop/sell"
          className="hit-44 tap-press mt-6 inline-flex items-center gap-1 font-sans text-detail font-medium leading-[1.4] text-paper/60 hover:text-paper"
        >
          <span className="shop-ink">{t("shop.sellOnPurifyX")}</span>
          <ChevronRight size={14} aria-hidden className="-my-1 shrink-0 rtl:-scale-x-100" />
        </Link>
      ) : (
        <div className="pt-6">
          <p className="shop-ink font-sans text-caption leading-[1.4] text-paper/55">{t("shop.merchantsJoinPurifyShopBy")}</p>
        </div>
      )}
    </div>
  );
}
