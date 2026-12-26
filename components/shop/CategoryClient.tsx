"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { ProductCard } from "@/components/shop/ProductCard";
import { SaintAvatar } from "@/components/shop/SaintAvatar";
import { ShopBrowseControls } from "@/components/shop/ShopBrowseControls";
import { ShopError, ShopGridSkeleton } from "@/components/shop/ShopStates";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { filterProducts, type BrowseFilters } from "@/lib/shop/browse";
import { shopSaint } from "@/lib/shop/bySaint";
import { fetchShopHome, fetchShopProducts, peekShopHome } from "@/lib/shop/catalogClient";
import { CategoryChips } from "@/components/shop/CategoryChips";
import { CATEGORY_LABELS } from "@/lib/shop/format";
import { useShopSeed } from "@/lib/shop/seed";
import { useAsyncData } from "@/lib/shop/useAsyncData";
import type { ShopCategory } from "@/lib/shop/types";
import { useTranslate } from "@/components/i18n/MessagesProvider";

/**
 * NOTE: this reads ?q= / ?inventory= from window.location in a mount effect
 * rather than next/navigation's useSearchParams(). In the local-first static
 * export, a useSearchParams() call forces a client-side-rendering bailout
 * under its Suspense boundary and the whole component fails to hydrate: the
 * products fetch never fires and the page sits on its skeleton forever (this
 * was live-broken on prod /shop/category/*). Reading the URL directly keeps
 * the component a plain, always-hydrating client component.
 */
export function CategoryClient({ category }: { category: string }) {
  const { t, tn } = useTranslate();
  const isAll = category === "all";
  const valid = isAll || category in CATEGORY_LABELS;

  const [filters, setFilters] = useState<BrowseFilters>({ q: "" });

  // Seed filters from the URL once, on the client, after mount. Deep links
  // like ?q=nicholas or ?inventory=ready_to_ship still work; typing afterward
  // is pure local state (no history spam). One-time URL read, same hydration
  // pattern as FavoriteButton's mounted gate. ?saint= is the shop home's
  // "Shop by saint" row (lib/shop/bySaint.ts): the pieces of one saint.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get("q") ?? "";
    const readyOnly = params.get("inventory") === "ready_to_ship";
    const saint = params.get("saint") || null;
    // The disable belongs on the setState line, not on the useEffect line.
    // Sitting above the hook it silenced nothing the rule actually reports,
    // which is why this stayed a build-breaking error.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (q || readyOnly || saint) setFilters({ q, readyOnly, saint });
  }, []);

  const seed = useShopSeed();
  const { data, error, loading, reload } = useAsyncData(
    () =>
      valid
        ? fetchShopProducts({
            category: isAll ? undefined : (category as ShopCategory),
            // readyOnly is applied client-side so toggling it in the sheet is
            // instant; the URL param is honoured on arrival for deep links.
            limit: 60,
          })
        : Promise.resolve([]),
    [category],
    // On the website the page brings its pieces itself (lib/shop/seed.tsx).
    () => (seed.category?.name === category ? seed.category.products : null),
  );

  const shown = useMemo(
    () => (data ? filterProducts(data, filters) : []),
    [data, filters],
  );

  const title = isAll
    ? filters.readyOnly
      ? t("shop.readyToShipX")
      : t("shop.everything")
    : t(`shop.category.${category}`);

  // The saint the reader came in with, when the library has a page for him:
  // his picture and name head the page, and "Read the life" goes to that page,
  // so the shop and the reading room are linked both ways.
  const saint = filters.saint ? shopSaint(filters.saint) : null;

  // Only kinds with something in them, as on the shop home, whose payload
  // carries the counts (and is usually already cached from the visit there).
  // From an API too old to say, every chip shows. Until it answers, the row
  // keeps its place with nothing in it, so the kinds with nothing in them do
  // not drop out of it, moving the rest 170px sideways, under a page that has
  // already arrived (Gate 2.0 cause 3, a category's chips).
  const { data: home, loading: homeLoading } = useAsyncData(fetchShopHome, [], () => seed.home ?? peekShopHome());
  const counts = home?.categories;
  const categories = (Object.keys(CATEGORY_LABELS) as ShopCategory[]).filter(
    (c) => c === category || !counts || (counts[c] ?? 0) > 0,
  );

  return (
    <div className="mx-auto w-full max-w-[1200px] px-5 md:px-8">
      <header className="pt-8 md:pt-14">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          {saint ? (
            <div className="flex min-w-0 items-center gap-4">
              <SaintAvatar saint={saint} sizes="72px" className="size-14 md:size-[4.5rem]" />
              <div className="min-w-0">
                <p className="font-sans text-caption font-semibold text-paper/55">{t("shop.shopBySaint")}</p>
                <h1 className="text-balance text-title leading-[1.15] tracking-[-0.01em] text-paper md:text-display-sm">
                  {saint.shortName}
                </h1>
              </div>
            </div>
          ) : (
            <h1 className="text-heading tracking-[-0.01em] text-paper md:text-display-sm">
              {valid ? title : t("study.category")}
            </h1>
          )}
          {data && !loading ? (
            <p aria-live="polite" className="font-sans text-caption text-paper/50">
              {tn("shop.itemCount", shown.length)}
            </p>
          ) : null}
        </div>
        {saint ? (
          <Link
            href={`/saints/${saint.slug}`}
            className="mt-2 inline-flex min-h-11 items-center gap-1 font-sans text-detail font-medium text-paper/70 transition-colors hover:text-paper motion-reduce:transition-none"
          >
            {t("shop.readTheLife")}
            <ChevronRight size={14} aria-hidden className="shrink-0 rtl:-scale-x-100" />
          </Link>
        ) : null}
      </header>

      {/* Category switcher: the shop's row of kinds, opened on the one the
          reader is in. */}
      <CategoryChips categories={categories} counts={counts} current={category} waiting={homeLoading && !home} className="mt-5" />

      <div className="mt-4">
        <ShopBrowseControls
          filters={filters}
          onChange={(next) => {
            setFilters(next);
            // Keep shareable URLs honest: once the reader edits filters, drop
            // the stale ?q= / ?inventory= params so a refresh doesn't lie.
            // history.replaceState avoids a navigation (and the Suspense
            // bailout that useRouter/useSearchParams would reintroduce). A
            // saint still chosen stays in the address, so a refresh keeps him.
            if (window.location.search) {
              const keep = next.saint ? `?saint=${encodeURIComponent(next.saint)}` : "";
              window.history.replaceState(null, "", `/shop/category/${category}${keep}`);
            }
          }}
          resultCount={shown.length}
        />
      </div>

      {loading ? <ShopGridSkeleton /> : null}
      {error ? <ShopError message={error} onRetry={reload} /> : null}

      {data && shown.length > 0 ? (
        <ul className="mt-6 grid grid-cols-2 gap-x-3.5 gap-y-8 sm:grid-cols-3 md:gap-x-6 md:gap-y-12 lg:grid-cols-4">
          {shown.map((p) => (
            <li key={p.id}>
              <ProductCard product={p} />
            </li>
          ))}
        </ul>
      ) : null}

      {data && data.length > 0 && shown.length === 0 && !loading ? (
        <div className="mt-10 text-center">
          <p className="font-serif text-body text-paper/60">
            {t("shop.nothingMatchesThoseFilters")}
          </p>
          <button
            type="button"
            onClick={() => setFilters({ q: "" })}
            className="tap-press mt-4 inline-flex min-h-[44px] items-center rounded-pill border border-paper/25 px-6 font-sans text-ui font-semibold text-paper hover:border-paper/45"
          >
            {t("shop.clearFilters")}
          </button>
        </div>
      ) : null}

      {data && data.length === 0 && !loading ? (
        <p className="mt-8 font-serif text-body text-paper/60">
          {t("shop.nothingHereYetIfYou")}{" "}
          <Link href="/shop/request" className="text-paper underline underline-offset-4">
            {t("shop.requestIt")}
          </Link>{" "}
          {t("shop.andWeLlLookFor")}
        </p>
      ) : null}
    </div>
  );
}
