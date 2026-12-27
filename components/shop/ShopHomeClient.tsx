"use client";

import { useMemo, useState, type ReactNode } from "react";

import { ChristmasDelivery } from "@/components/shop/ChristmasDelivery";
import { FeastBand } from "@/components/shop/FeastBand";
import { PrayerCornerSet } from "@/components/shop/PrayerCornerSet";
import { ProductCard } from "@/components/shop/ProductCard";
import { SectionHead, SeeAll } from "@/components/shop/SectionHead";
import { ShopBySaint } from "@/components/shop/ShopBySaint";
import { CardBone, ShopError } from "@/components/shop/ShopStates";
import { ShopLead } from "@/components/shop/ShopLead";
import { ShopWays } from "@/components/shop/ShopWays";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Lock } from "@/components/ui/icons/Lock";
import { Seal } from "@/components/ui/icons/Seal";
import { useBookmarks } from "@/lib/bookmarks";
import { cn } from "@/lib/cn";
import { shopSaints } from "@/lib/shop/bySaint";
import {
  fetchShopConfig,
  fetchShopHome,
  fetchShopProducts,
  peekShopConfig,
  peekShopHome,
  peekShopProducts,
} from "@/lib/shop/catalogClient";
import { useIsNative } from "@/lib/platform/native";
import { feastCard } from "@/lib/shop/feasts";
import { featuredIcon, newIn } from "@/lib/shop/featured";
import { frontKinds } from "@/lib/shop/front";
import { useShopSeed } from "@/lib/shop/seed";
import { useAsyncData } from "@/lib/shop/useAsyncData";
import type { ShopProductFull } from "@/lib/shop/types";

/**
 * The shop's front page (docs/plans/shop/front-page.md): the icon beside the
 * words and the one button, the first pieces with their prices on the same
 * screen, the prayer corner set, then everything for sale, each kind under its
 * own name. The ways on are one short tray at the foot.
 *
 * What stands on it is chosen by rule, never by hand: the icon and New in
 * (lib/shop/featured.ts), Shop by saint (lib/shop/bySaint.ts), the set
 * (lib/shop/sets.ts), the feast coming (lib/shop/feasts.ts) and the kinds
 * (lib/shop/front.ts). Each piece appears once, and only what can be bought.
 * Every part shows only with real content: no made-up counts, no empty shells.
 *
 * One size scale since 2.1 (his word, 2026-12-12: "certain parts are extra
 * small and some are extra big. ensure it fits the users screen"), in the
 * app's sans: every head at one size (SectionHead), every picture at one size.
 */

/** In hand first, then made to order, then coming, then gone. */
const AVAILABILITY_ORDER = { ready_to_ship: 0, special_order: 1, coming_soon: 2, out_of_stock: 3 } as const;

function byAvailability(a: ShopProductFull, b: ShopProductFull): number {
  return AVAILABILITY_ORDER[a.inventory_status] - AVAILABILITY_ORDER[b.inventory_status];
}

/**
 * The catalogue whole, as far as one read goes (the newest sixty, the API's
 * ceiling): the same read the cart and a product page make, so it is often
 * in memory already.
 */
const CATALOGUE = { limit: 60 };

/** How many pieces New in shows: one row on a phone, and half of a computer's first row, beside the lead. */
const NEW_IN = 2;

/** `signed`: the browser carries a session, as the server saw it (ShopWays asks). */
export function ShopHomeClient({ signed = false }: { signed?: boolean }) {
  const { t } = useTranslate();
  // Both start from the last answer this visit when there is one, so a
  // reader coming back to the shop sees the shop at once (useAsyncData).
  // On the website the page brings the answers itself (lib/shop/seed.tsx).
  const seed = useShopSeed();
  const { data, error, loading, reload } = useAsyncData(fetchShopHome, [], () => seed.home ?? peekShopHome());
  const { data: config, error: configError } = useAsyncData(fetchShopConfig, [], () => seed.config ?? peekShopConfig());
  // Shop by saint and the featured icon are read from the whole catalogue,
  // not from the home's few lists: the home carries the newest pieces, and a
  // saint whose icons are older would be missing from the row.
  const { data: pool, error: poolError } = useAsyncData(
    () => fetchShopProducts(CATALOGUE),
    [],
    () => seed.catalogue ?? peekShopProducts(CATALOGUE),
  );

  // Each piece once. The home payload carries three overlapping lists, all
  // short (homeAnswer, lib/shop/answers.server.ts), so the catalogue comes
  // after them: a kind is counted whole, and says "See all" when it has more
  // than the front shows. The first appearance wins and the whole set is
  // ordered by availability (a stable sort, so the catalogue's own order holds
  // within each group). Nothing made of it is drawn before the catalogue has
  // answered (`settled`), so its coming moves nothing.
  const collection = useMemo(() => {
    if (!data) return [];
    const seen = new Map<string, ShopProductFull>();
    for (const p of [...data.featured, ...data.readyToShip, ...data.recent, ...(pool ?? [])]) {
      if (!seen.has(p.slug)) seen.set(p.slug, p);
    }
    return [...seen.values()].sort(byAvailability);
  }, [data, pool]);

  // Nothing is picked until the catalogue has answered, so the featured icon
  // is never swapped for another under the reader's eye, and New in and the
  // collection, which leave it out, wait for it too. When it cannot be read,
  // the home's own pieces stand in, once the home has answered: until then
  // there is nothing to pick from, and settling on nothing dropped Shop by
  // saint and the featured icon's column under a page that had arrived, New in
  // rising 153px after them (Gate 2.0 cause 3, the shop from Discover). When
  // the home cannot be read either, the shop says so and nothing waits.
  // It says so only once the catalogue has failed too: the home failing first
  // drew the error under Shop by saint's held row and the card's held icon,
  // and when they let go it rose 208px in one frame (the walk's tap on
  // Discover's Shop door offline, Updates 69 and 72). Until then New in's
  // bones keep the place the error takes.
  const catalogue = pool ?? (poolError && (data || error) ? collection : null);
  const settled = catalogue !== null;
  const featured = useMemo(() => (catalogue ? featuredIcon(catalogue) : null), [catalogue]);
  const saints = useMemo(() => (catalogue ? shopSaints(catalogue) : []), [catalogue]);
  const fresh = useMemo(
    () => newIn(collection, NEW_IN, featured ? [featured.slug] : []),
    [collection, featured],
  );
  // Each piece once: what the featured icon and New in show is left out of the feast's card, and what all three show, of
  // the kinds under them.
  const native = useIsNative();
  const [now] = useState(() => new Date());
  const above = useMemo(() => [...(featured ? [featured.slug] : []), ...fresh.map((p) => p.slug)], [featured, fresh]);
  const feast = useMemo(() => feastCard(now, collection, above, !native), [now, collection, above, native]);
  const kinds = useMemo(() => frontKinds(collection, [...above, ...(feast?.pieces.map((p) => p.slug) ?? [])]), [collection, above, feast]);

  const { bookmarks } = useBookmarks();
  const savedCount = bookmarks.filter((b) => b.kind === "product").length;

  const threshold = config?.freeShippingThresholdCents ?? null;
  const waiting = loading || !settled;

  return (
    <div data-sans-headings="" className="mx-auto w-full max-w-[1200px] tab:px-5 md:px-8">
      {/* One grid down the whole page, and one scale of spaces (docs/plans/shop/front-page.md): two places across on a
          phone and four on a computer, where a block of two stands beside another. Every piece's picture is one size. */}
      <div className="mt-6 grid grid-cols-1 gap-y-10 tab:mt-10 tab:grid-flow-row-dense tab:grid-cols-2 tab:items-start tab:gap-x-6 tab:gap-y-16 md:gap-x-10">
        <ShopLead icon={featured} waiting={!settled} unreachable={Boolean(error)} thresholdCents={config ? threshold : undefined} />

        {/* ── New in ──────────────────────────────────────────────────── */}
        {waiting ? (
          <FrontBlock id="shop-new-in" title={t("shop.newIn")} className="bones-beat">
            {Array.from({ length: NEW_IN }, (_, i) => (
              <li key={i} aria-hidden>
                <CardBone />
              </li>
            ))}
          </FrontBlock>
        ) : null}
        {error && settled ? <ShopError message={error} onRetry={reload} /> : null}
        {settled && fresh.length > 0 ? (
          <FrontBlock
            id="shop-new-in"
            title={t("shop.newIn")}
            end={
              savedCount > 0 ? (
                <SeeAll href="/saved">
                  {t("common.saved")}
                  <span className="ms-1.5 rounded-full bg-paper/10 px-1.5 font-semibold tabular-nums text-paper/80">{savedCount}</span>
                </SeeAll>
              ) : undefined
            }
          >
            {fresh.map((p) => (
              <FrontPiece key={p.id} product={p} />
            ))}
          </FrontBlock>
        ) : null}

        {/* Below New in nothing is guessed at while the shop is read: a row held and then not needed would pull the page up. */}
        <ShopBySaint saints={saints} waiting={false} className="tab:col-span-2" />

        {/* ── The prayer corner set, the shop's one saving (lib/shop/sets.ts). It comes with the pieces above it: drawn
            before them, it stepped down as their names came. ── */}
        {settled ? (
          <PrayerCornerSet
            products={collection}
            thresholdCents={config || configError ? threshold : undefined}
            promotions={config?.promotions}
            variant="offer"
            className="mx-5 tab:col-span-2 tab:mx-0"
          />
        ) : null}

        {/* ── A feast coming, by its own rule, when the shop has a piece for it the page has not shown (lib/shop/feasts.ts) ── */}
        {settled && feast ? <FeastBand card={feast} now={now} className="px-5 tab:col-span-2 tab:px-0" /> : null}

        {/* ── Every kind with something for sale, whole (lib/shop/front.ts) ── */}
        {settled
          ? kinds.map((kind) => (
              <FrontBlock
                key={kind.id}
                id={`shop-${kind.id}`}
                title={t(kind.name)}
                whole={kind.whole || kind.fills}
                end={kind.more ? <SeeAll href={kind.more}>{t("common.seeAll")}</SeeAll> : undefined}
              >
                {kind.pieces.map((p, i) => (
                  <FrontPiece
                    key={p.id}
                    product={p}
                    wide={kind.fills ? (kind.wideFirst ? "row" : "half") : kind.wideFirst && i === 0 ? "two" : undefined}
                    second={i >= (kind.wideFirst ? 1 : 2)}
                    place={kind.fills ? i * 2 : kind.whole ? (kind.wideFirst && i > 0 ? i + 1 : i) : undefined}
                  />
                ))}
              </FrontBlock>
            ))
          : null}

        {/* ── What a buyer asks last: Christmas delivery in its season (lib/shop/christmasDelivery.ts), how it is paid,
            who sells. It comes with the pieces, never before them: it would be pushed down as they arrive. A computer
            has the last two under the lead's button, so there this row is Christmas's alone, or nothing at all. ── */}
        {waiting || !data ? null : (
          <div className="flex flex-col gap-4 px-5 tab:contents">
            {collection.length > 0 ? <ChristmasDelivery products={collection} className="tab:col-span-2" /> : null}
            <ul className="flex flex-col gap-4 tab:hidden">
              <Fact icon={<Lock size={18} aria-hidden />}>{t("shop.trustStripeCheckout")}</Fact>
              <Fact icon={<Seal size={18} aria-hidden />}>{t("shop.trustSellersReviewed")}</Fact>
            </ul>
          </div>
        )}

        {/* ── The ways on ─────────────────────────────────────────────────── */}
        {data && !waiting ? <ShopWays stores={data.stores ?? []} signed={signed} className="mx-5 tab:col-span-2 tab:mx-0" /> : null}
      </div>
    </div>
  );
}

/** One plain fact at the page's foot, its icon's middle on the middle of its first line. */
function Fact({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <li className="flex items-start gap-3 font-sans text-detail text-paper/70">
      <span className="-my-1 flex h-[17px] shrink-0 items-center text-paper/70">{icon}</span>
      <span className="shop-ink text-balance leading-[1.4]">{children}</span>
    </li>
  );
}

/** One block of the front: a short heading, and its pieces on the page's own two places (four when it is the whole width). */
function FrontBlock({
  id,
  title,
  end,
  whole = false,
  className,
  children,
}: {
  id: string;
  title: ReactNode;
  end?: ReactNode;
  whole?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className={cn(whole && "tab:col-span-2", className)}>
      <SectionHead id={id} title={title} end={end} />
      {/* Four across, with the page's own space between the second and the third (40, or 24 on a small tablet) and the
          pieces' between the others (24, or 12): two gaps and what stands between them. Every column of the page lines up,
          and every picture is one size. */}
      <ul
        className={cn(
          "grid grid-cols-2 gap-x-3 px-5 tab:px-0",
          whole
            ? "tab:grid-cols-[minmax(0,1fr)_0_minmax(0,1fr)_0.75rem_minmax(0,1fr)_0_minmax(0,1fr)] tab:gap-x-1.5 md:grid-cols-[minmax(0,1fr)_0_minmax(0,1fr)_1rem_minmax(0,1fr)_0_minmax(0,1fr)] md:gap-x-3"
            : "md:gap-x-6",
        )}
      >
        {children}
      </ul>
    </section>
  );
}

const PLACES = ["tab:col-start-1", "tab:col-start-3", "tab:col-start-5", "tab:col-start-7"];

/** A piece on the front (ProductCard, `front`). `second` stands in a phone's second row; `place` is its place in a computer's row of four. */
function FrontPiece({ product, wide, second = false, place }: { product: ShopProductFull; wide?: "two" | "half" | "row"; second?: boolean; place?: number }) {
  return (
    <li
      className={cn(
        "min-w-0",
        (wide === "two" || wide === "row") && "col-span-2",
        second && "mt-6 tab:mt-0",
        place !== undefined && ["tab:row-start-1", PLACES[place], wide === "row" ? "tab:col-end-8" : wide && (place === 0 ? "tab:col-end-4" : "tab:col-end-8")],
      )}
    >
      <ProductCard product={product} front wide={wide} />
    </li>
  );
}
