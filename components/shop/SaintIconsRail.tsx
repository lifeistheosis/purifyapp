"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

import { isNativeClient, useIsNative } from "@/lib/platform/native";
import { pieceCarry, productHref } from "@/lib/shop/productHref";
import type { ShopProductFull } from "@/lib/shop/types";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ScrollRail } from "@/components/ui/ScrollRail";

/**
 * "Icons of This Saint", the shop's one appearance on a saint page.
 * Client-fetched so saint pages stay static-exportable for Android:
 * offline or in the native shell this renders nothing at all, and it
 * renders nothing when the shop is dark or has no icons for the saint.
 * Deliberately placed below every religious and educational section:
 * commerce never outranks the life of the saint.
 */
export function SaintIconsRail({
  saintSlug,
  saintName,
}: {
  saintSlug: string;
  saintName: string;
}) {
  const { t } = useTranslate();
  const native = useIsNative();
  const [products, setProducts] = useState<ShopProductFull[] | null>(null);

  useEffect(() => {
    // The marketplace is web-only in Phase 1; the native shell has no
    // /shop routes in its bundle, so don't dangle links it can't open.
    if (isNativeClient()) return;
    let alive = true;
    fetch(`/api/shop/products?saint=${encodeURIComponent(saintSlug)}&limit=6`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("unavailable"))))
      .then((data: { products?: ShopProductFull[] }) => {
        if (alive) setProducts(data.products ?? []);
      })
      .catch(() => {
        /* offline or shop dark: render nothing */
      });
    return () => {
      alive = false;
    };
  }, [saintSlug]);

  if (!products || products.length === 0) return null;

  return (
    <section aria-label={`Icons of ${saintName}`} className="mt-12 border-t border-line pt-8">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="text-title text-ink">
          {t("shop.iconsOfThisSaint")}
        </h2>
        <Link
          href="/shop/eikon"
          className="shrink-0 font-sans text-detail text-quiet hover:text-ink"
        >
          {t("shop.exploreEikon")}
        </Link>
      </div>
      <ScrollRail as="ul" snap className="mt-4" trackClassName="gap-4 pb-2">
        {products.map((p) => {
          const img = p.media[0];
          return (
            <li key={p.id} className="w-[150px]">
              <Link
                href={productHref(p, native)}
                className="ui-card p-0 group block overflow-hidden"
              >
                {/* The picture travels into its page (pieceCarry, lib/ui/routeMotion.ts). */}
                <div data-carry={pieceCarry(p.slug)} className="relative aspect-square bg-fill">
                  {img ? (
                    <Image
                      src={img.media_url}
                      alt={img.alt_text}
                      fill
                      sizes="150px"
                      className="object-cover"
                    />
                  ) : null}
                </div>
                <p className="truncate px-3 pt-2 font-sans text-detail text-ink group-hover:text-ink">
                  {p.title}
                </p>
                <p className="px-3 pb-3 pt-0.5 font-sans text-caption text-quiet">
                  {p.store.public_name}
                </p>
              </Link>
            </li>
          );
        })}
      </ScrollRail>
      <p className="mt-3 font-sans text-caption text-quiet">
        {t("shop.soldThroughThePurifyShop")}{" "}
        <Link
          href={`/shop/request?subject=${encodeURIComponent(saintName)}`}
          className="underline underline-offset-4 hover:text-quiet"
        >
          {t("shop.requestADifferentIconOf")} {saintName}
        </Link>
        .
      </p>
    </section>
  );
}
