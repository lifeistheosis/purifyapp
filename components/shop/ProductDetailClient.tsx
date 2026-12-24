"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { apiFetch } from "@/lib/api/client";
import { BuyBar } from "@/components/shop/BuyBar";
import { BackInStockButton } from "@/components/shop/BackInStockButton";
import { FavoriteButton } from "@/components/shop/FavoriteButton";
import { PolicyText } from "@/components/shop/PolicyText";
import { ProductGallery } from "@/components/shop/ProductGallery";
import { ProductRail } from "@/components/shop/ProductRail";
import { RatingStars } from "@/components/shop/RatingStars";
import { ReviewsSection } from "@/components/shop/ReviewsSection";
import { ShopDetailSkeleton, ShopError } from "@/components/shop/ShopStates";
import { EikonStory } from "@/components/shop/eikon/EikonStory";
import { PrayerCornerSet } from "@/components/shop/PrayerCornerSet";
import { VariantPicker } from "@/components/shop/VariantPicker";
import { Calendar } from "@/components/ui/icons/Calendar";
import { useArrival } from "@/components/shop/useArrival";
import { arrives } from "@/lib/shop/arrival";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { PRAYER_ROPE_GUIDE, isPrayerRope } from "@/lib/shop/kinds";
import { policyForPiece, WHOLE_POLICY_HREF } from "@/lib/shop/policyFor";
import { Lock } from "@/components/ui/icons/Lock";
import { Truck } from "@/components/ui/icons/Truck";
import { isEikonProduct } from "@/lib/shop/eikon";
import { whatItIsKey } from "@/lib/shop/kinds";
import { savingPercent } from "@/lib/shop/bundles";
import { hasActiveProClient } from "@/lib/entitlements/client";
import { fetchShopConfig, fetchShopProduct, fetchShopProducts, peekPiecePicture } from "@/lib/shop/catalogClient";
import { pieceCarry } from "@/lib/shop/productHref";
import {
  formatPrice,
  productRating,
  purchasable,
  unitsSoldLabel,
} from "@/lib/shop/format";
import type { PromoConfig } from "@/lib/shop/promotions";
import { rememberViewed } from "@/lib/shop/recentlyViewed";
import { stockUrgency } from "@/lib/shop/stock";
import { useShopSeed, type ShopSeed } from "@/lib/shop/seed";
import { useAsyncData } from "@/lib/shop/useAsyncData";
import { hasTypes, photosFor, shownFor, typeById, typedTitle } from "@/lib/shop/variants";
import { scrollBehavior } from "@/lib/ui/motion";
import type { ShopInventoryStatus, ShopProductDetail, ShopProductFull } from "@/lib/shop/types";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { SourceLine } from "@/components/citations/SourceLine";
import { saintWordsFor } from "@/lib/today/saintWords";

/** The classifications that are icons; everything else is devotional goods. */
const ICON_CLASSIFICATIONS: ReadonlySet<string> = new Set([
  "printed_mounted",
  "standard_reproduction",
  "laminated",
  "wooden",
  "hand_finished_reproduction",
]);

/** Catalog key for each availability status, so the chip reads in the
 *  visitor's language rather than the table's English. */
const INVENTORY_LABEL_KEYS: Record<ShopInventoryStatus, string> = {
  ready_to_ship: "shop.readyToShipX",
  special_order: "shop.specialOrder",
  coming_soon: "shop.comingSoon",
  out_of_stock: "shop.outOfStock",
};

/**
 * The dispatch window of lib/shop/format.dispatchWindowLabel, read out of the
 * catalog instead of the table so it lands in the visitor's language. Same
 * branching: weeks once the window reaches a fortnight, business days below
 * that, so a long window never reads like a delivery promise.
 */
function dispatchWindowMessage(
  t: (key: string, replacements?: Record<string, string | number>) => string,
  tn: (
    key: string,
    count: number,
    replacements?: Record<string, string | number>,
  ) => string,
  minDays: number,
  maxDays: number,
): string {
  if (maxDays >= 14) {
    const minW = Math.round(minDays / 7);
    const maxW = Math.ceil(maxDays / 7);
    if (minW >= 1 && minW !== maxW)
      return t("shop.dispatchWeekRange", { min: minW, max: maxW });
    return tn("shop.dispatchWeeks", maxW);
  }
  if (minDays === maxDays) return tn("shop.dispatchBusinessDays", minDays);
  return t("shop.dispatchDayRange", { min: minDays, max: maxDays });
}

function Fact({ term, value }: { term: string; value: string | null }) {
  if (!value) return null;
  return (
    <div className="flex justify-between gap-6 border-b border-white/6 py-2.5 last:border-b-0">
      <dt className="shrink-0 font-sans text-detail text-paper/60">{term}</dt>
      <dd className="text-end font-sans text-detail text-paper/85">{value}</dd>
    </div>
  );
}

type Loaded = {
  detail: ShopProductDetail | null;
  checkoutEnabled: boolean;
  flatShippingCents: number;
  freeShippingThresholdCents: number | null;
  /** The shop's standing offers, for the set's price. */
  promotions: PromoConfig | null;
  pro: boolean;
  /** The catalogue, for the prayer corner set built around this piece. */
  catalogue: ShopProductFull[];
};

/**
 * The piece as the website's page brings it (lib/shop/seed.tsx), or null where it brings none. Pro is not known until the
 * reader is: the shipping line says so when it is.
 */
function pieceOf(seed: ShopSeed, slug: string): Loaded | null {
  if (!seed.config || seed.piece?.product.slug !== slug) return null;
  return {
    detail: seed.piece,
    checkoutEnabled: seed.config.checkoutEnabled,
    flatShippingCents: seed.config.flatShippingCents,
    freeShippingThresholdCents: seed.config.freeShippingThresholdCents ?? null,
    promotions: seed.config.promotions ?? null,
    pro: false,
    catalogue: seed.catalogue ?? [],
  };
}

/**
 * Product detail, fetched live so it renders on the web and inside the native
 * shell alike. The page shell (server) supplies the slug + generateStaticParams;
 * this fetches the product, related icons, the resolved subject chips + saint
 * card, the public shop config (checkout on? flat shipping?), and the viewer's
 * Pro status for the shipping line.
 */
export function ProductDetailClient({ slug }: { slug: string }) {
  const { t, tn } = useTranslate();
  // The chosen type (docs/plans/v2.1/shop-variants.md): its id, or null for the main type. A hook, so above the
  // early returns.
  const [typeId, setTypeId] = useState<string | null>(null);
  const seed = useShopSeed();
  const { data, error, loading, reload } = useAsyncData<Loaded>(async () => {
    const [detail, config, pro, catalogue] = await Promise.all([
      fetchShopProduct(slug).catch((e: unknown) => {
        if ((e as { status?: number }).status === 404) return null;
        throw e;
      }),
      fetchShopConfig(),
      hasActiveProClient(),
      // Best effort: without it the page simply has no set.
      fetchShopProducts({ limit: 60 }).catch(() => [] as ShopProductFull[]),
    ]);
    return {
      detail,
      checkoutEnabled: config.checkoutEnabled,
      flatShippingCents: config.flatShippingCents,
      freeShippingThresholdCents: config.freeShippingThresholdCents ?? null,
      promotions: config.promotions ?? null,
      pro,
      catalogue,
    };
  }, [slug], () => pieceOf(seed, slug));

  // Count one view per browser session per product (dedup here so refreshes
  // and re-renders never inflate the counter). Fire-and-forget; a failed
  // ping never affects the page.
  useEffect(() => {
    if (!slug) return;
    // For the shop home's "Recently viewed" rail. Device-local, slugs only.
    rememberViewed(slug);
    const key = `purify:viewed:${slug}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      /* storage blocked: still ping once per mount */
    }
    void apiFetch("/api/shop/product-view", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug }),
    }).catch(() => {});
  }, [slug]);

  // When it arrives, in the reader's dates, and whether in time for the Nativity (lib/shop/arrival.ts; round 7,
  // item 1). A hook, so above the early returns; until the listing has loaded it reads nothing that is shown.
  const arrival = useArrival(data?.detail?.product.dispatch_min_days ?? 0, data?.detail?.product.dispatch_max_days ?? 0);

  if (loading) {
    return <ShopDetailSkeleton picture={peekPiecePicture(slug)} carry={pieceCarry(slug)} />;
  }
  if (error) {
    return <ShopError message={error} onRetry={reload} />;
  }
  if (!data || data.detail === null) {
    return (
      <div className="mx-auto max-w-[520px] px-5 py-20 text-center">
        <h1 className="text-heading text-paper">
          {t("shop.itemNotFound")}
        </h1>
        <p className="mt-3 font-serif text-body text-paper/70 leading-[1.6]">
          {t("shop.thisListingIsnTAvailable")}
        </p>
        <Link
          href="/shop"
          className="tap-press mt-6 inline-flex min-h-[44px] items-center rounded-pill border border-paper/25 px-6 font-sans text-ui font-semibold text-paper hover:border-paper/45"
        >
          {t("shop.backToTheShop")}
        </Link>
      </div>
    );
  }

  const { detail, checkoutEnabled, flatShippingCents, freeShippingThresholdCents, promotions, pro, catalogue } = data;
  const { product, related, chips, saint, storeShippingMd, storeReturnMd } =
    detail;

  // A product with types shows the chosen one's price, stock and picture; one of a single type, its own.
  const typed = hasTypes(product);
  const chosen = typed ? typeById(product, typeId) : null;
  const shown = shownFor(product, chosen);
  const inventoryStatus = shown.inventoryStatus;
  const priceLabel = formatPrice(shown.priceCents, product.currency);
  const shippingLabel = pro
    ? t("shop.freeShippingWithPurifyPro")
    : t("shop.standardShippingFreeWithPro", {
        price: formatPrice(flatShippingCents, product.currency),
      });
  const dispatchLabel = dispatchWindowMessage(
    t,
    tn,
    product.dispatch_min_days,
    product.dispatch_max_days,
  );
  const primaryImage = shown.picture ?? product.media[0];
  const rating = productRating(product);
  const sold = unitsSoldLabel(product.units_sold);
  // The card already says "Only 2 left"; the product page, where the decision
  // is actually made, did not. Same derivation, so it is exactly as true as
  // the stock count (lib/shop/stock.ts).
  const urgency = stockUrgency({ inventory_status: inventoryStatus, quantity_available: shown.quantityAvailable });
  const urgencyLabel = urgency.label
    ? urgency.level === "last"
      ? t("shop.lastOne")
      : tn("shop.onlyLeft", urgency.remaining ?? 0)
    : null;
  // An EIKON piece opens on its story (components/shop/eikon/EikonStory.tsx),
  // which carries the page's h1; the ordinary header below keeps its look
  // and becomes the h2 under it.
  const story = isEikonProduct(product) && product.media.length > 0;
  const TitleTag = story ? "h2" : "h1";

  return (
    // pb-44 clears the phone's fixed buy bar at the foot of the page.
    <div className="mx-auto w-full max-w-[1100px] px-5 pb-44 md:px-8 md:pb-8">
      <nav aria-label={t("shop.breadcrumb")} className="pt-6 font-sans text-caption text-paper/60">
        <Link href="/shop" className="hover:text-paper/75">
          {t("nav.shop")}
        </Link>
        {" / "}
        <Link href={`/shop/${product.store.slug}`} className="hover:text-paper/75">
          {product.store.public_name}
        </Link>
      </nav>

      {story ? (
        <div className="mt-4">
          <EikonStory product={product} />
        </div>
      ) : null}

      <div className={`${story ? "mt-12" : "mt-4"} gap-10 md:grid md:grid-cols-[minmax(0,1fr)_360px]`}>
        <div>
          <ProductGallery
            carry={pieceCarry(product.slug)}
            media={photosFor(product, chosen)}
            video={product.video_url ?? null}
            representative={product.image_is_representative}
            isIcon={ICON_CLASSIFICATIONS.has(product.classification)}
            focusId={shown.picture?.id ?? null}
          />

          <header className="mt-6 md:mt-8">
            <div className="flex items-start justify-between gap-4">
              <TitleTag className="text-balance text-heading leading-[1.1] tracking-[-0.01em] text-paper md:text-display-sm">
                {product.title}
              </TitleTag>
              <FavoriteButton
                productSlug={product.slug}
                title={product.title}
                storeName={product.store.public_name}
                priceLabel={priceLabel}
                imageUrl={primaryImage?.media_url}
                imageAlt={primaryImage?.alt_text}
                className="mt-1 shrink-0"
              />
            </div>
            {product.subtitle ? (
              <p className="mt-2 font-serif text-lede text-paper/70">{product.subtitle}</p>
            ) : null}
            <p className="mt-2.5 font-sans text-detail text-paper/60">
              {t(whatItIsKey(product))}
              {" · "}
              {t("shop.soldByX")}{" "}
              <Link
                href={`/shop/${product.store.slug}`}
                className="text-paper/80 underline underline-offset-4 hover:text-paper"
              >
                {product.store.public_name}
              </Link>
            </p>
            {rating.count > 0 || sold ? (
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
                {rating.count > 0 ? (
                  <RatingStars avg={rating.avg} count={rating.count} />
                ) : null}
                {sold ? (
                  <span className="font-sans text-caption text-paper/55">
                    {tn("shop.soldCount", product.units_sold ?? 0)}
                  </span>
                ) : null}
              </div>
            ) : null}
            {/* The choice, on a phone: under the title, near the pictures it switches. On md+ it stands in the
                purchase column beside the price instead, so the screen shows it once. */}
            {typed && chosen ? (
              <VariantPicker product={product} chosen={chosen} onChoose={(v) => setTypeId(v.id)} className="mt-5 md:hidden" />
            ) : null}
            {/* What a phone's slim buy bar leaves out, said once here:
                what shipping costs, when it leaves, and who takes the card.
                The sidebar says the same on md+. */}
            <ul className="mt-5 divide-y divide-paper/8 rounded-2xl border border-paper/10 px-4 md:hidden">
              <li className="flex items-center gap-3 py-3 font-sans text-detail text-paper/80">
                <Truck size={18} className="shrink-0 text-paper" />
                {shippingLabel}
              </li>
              <li className="flex items-center gap-3 py-3 font-sans text-detail text-paper/80" data-arrival="">
                <Calendar size={18} className="shrink-0 text-paper" />
                {!arrives(inventoryStatus) ? (
                  t(INVENTORY_LABEL_KEYS[inventoryStatus])
                ) : (
                  // The date first, as a buyer asks it; the kind of order and, until January 7, the Nativity under it.
                  <span className="min-w-0">
                    <span className="block text-paper">{arrival.about}</span>
                    <span className="mt-0.5 block font-sans text-caption text-paper/60">
                      {t(INVENTORY_LABEL_KEYS[inventoryStatus])}
                      {arrival.christmas ? ` · ${arrival.christmas}` : null}
                    </span>
                  </span>
                )}
              </li>
              {/* True as written: Buy now and the cart both open Stripe's
                  hosted checkout (components/shop/SecureCheckoutNote.tsx). */}
              {purchasable(inventoryStatus) && checkoutEnabled ? (
                <li className="flex items-center gap-3 py-3 font-sans text-detail text-paper/80">
                  <Lock size={18} className="shrink-0 text-paper" />
                  {t("shop.trustStripeCheckout")}
                </li>
              ) : null}
            </ul>
            {chips.length > 0 ? (
              <ul className="mt-4 flex flex-wrap gap-2">
                {chips.map((c) =>
                  c.href ? (
                    <li key={c.label}>
                      <Link
                        href={c.href}
                        className="tap-press hit-44 inline-flex min-h-[36px] items-center rounded-pill border border-paper/30 bg-paper/[0.06] px-3.5 font-sans text-detail text-paper hover:border-paper/50"
                      >
                        {c.label}
                      </Link>
                    </li>
                  ) : (
                    <li
                      key={c.label}
                      className="inline-flex min-h-[36px] items-center rounded-pill border border-paper/15 px-3.5 font-sans text-detail text-paper/70"
                    >
                      {c.label}
                    </li>
                  ),
                )}
              </ul>
            ) : null}
          </header>

          {product.description_md ? (
            <section aria-label={t("shop.description")} className="mt-8">
              <PolicyText text={product.description_md} />
            </section>
          ) : null}

          {/* A prayer rope's way to its prayer (2.1, suggestions round 1, item 4; his yes of 2026-12-18): one line to
              the Jesus Prayer's lesson in Prayers, the prayer the rope is for. In the apps too: it is a page to read. */}
          {isPrayerRope(product) ? (
            <Link
              href={PRAYER_ROPE_GUIDE}
              data-rope-prayer=""
              className="mt-5 inline-flex min-h-11 items-center gap-1 font-sans text-detail font-medium text-paper hover:underline"
            >
              {t("shop.howToPrayWithIt")}
              <ChevronRight size={14} aria-hidden className="shrink-0 rtl:-scale-x-100" />
            </Link>
          ) : null}

          {/* The prayer corner set, built around this piece when it can take
              a place in one (lib/shop/sets.ts). Nothing for a flag or a ring. */}
          <PrayerCornerSet
            variant="compact"
            anchor={product}
            products={catalogue}
            thresholdCents={freeShippingThresholdCents}
            promotions={promotions}
            className="mt-8"
          />

          <section aria-label={t("shop.details")} className="mt-8 rounded-2xl border border-paper/10 bg-night-soft/60 p-5 md:p-6">
            <h2 className="text-title-sm text-paper">
              {t("shop.details")}
            </h2>
            <dl className="mt-3">
              <Fact term={t("shop.classificationLabel")} value={t(whatItIsKey(product))} />
              <Fact term={t("shop.dimensions")} value={product.dimensions} />
              <Fact term={t("shop.materials")} value={product.materials} />
              <Fact term={t("shop.productionMethod")} value={product.production_method} />
              <Fact term={t("shop.madeBy")} value={product.maker_name} />
              <Fact term={t("shop.countryOfOrigin")} value={product.country_of_origin} />
              <Fact term={t("shop.availability")} value={t(INVENTORY_LABEL_KEYS[inventoryStatus])} />
              <Fact term={t("shop.estimatedDispatch")} value={dispatchLabel} />
            </dl>
          </section>

          {/* Shipping and returns */}
          {storeShippingMd || storeReturnMd ? (
            <section aria-label={t("shop.shippingAndReturns")} className="mt-6 rounded-2xl border border-paper/10 bg-night-soft/60 p-5 md:p-6">
              <h2 className="text-title-sm text-paper">
                {t("shop.shippingReturns")}
              </h2>
              {/* Of the shipping policy, this piece's own paragraph and those for all (lib/shop/policyFor.ts): a
                  special order no longer reads the promise made for a piece in hand. The whole is one tap away. */}
              {storeShippingMd && policyForPiece(storeShippingMd, inventoryStatus).text ? (
                <div className="mt-3" data-piece-policy="">
                  <PolicyText text={policyForPiece(storeShippingMd, inventoryStatus).text} />
                </div>
              ) : null}
              {storeReturnMd ? (
                <div className="mt-4 border-t border-white/6 pt-4">
                  <PolicyText text={storeReturnMd} />
                </div>
              ) : null}
              <Link
                href={WHOLE_POLICY_HREF}
                data-whole-policy=""
                className="mt-3 inline-flex min-h-11 items-center gap-1 font-sans text-detail font-medium text-paper hover:underline"
              >
                {t("shop.wholePolicy")}
                <ChevronRight size={14} aria-hidden className="shrink-0 rtl:-scale-x-100" />
              </Link>
            </section>
          ) : null}

          {saint ? (
            <section aria-label={t("shop.aboutThisSaint")} className="mt-6">
              <Link
                href={`/saints/${saint.slug}`}
                className="press-card block rounded-2xl border border-paper/10 bg-night-soft/60 p-5 md:p-6"
              >
                <p className="font-heading text-title-sm text-paper">
                  {saint.name}
                </p>
                <p className="mt-0.5 font-sans text-caption text-paper/55">
                  {t("shop.fromThePurifyLibrary")}
                </p>
                <p className="mt-1 font-serif text-detail text-paper/65 leading-[1.6] line-clamp-2">
                  {saint.shortBio}
                </p>
                <p className="mt-2 flex items-center gap-1 font-sans text-detail font-medium text-paper">
                  {t("shop.readTheLife")}
                  <ChevronRight size={14} aria-hidden className="shrink-0 rtl:-scale-x-100" />
                </p>
              </Link>
              {/* The saint in his own words (1.8): a line the app can show
                  where it stands (lib/today/saintWords.ts), its source line,
                  and the way to his writings in the reading room. Outside the
                  card's link, so the source line's own link is not nested. */}
              {(() => {
                const words = saintWordsFor(saint.slug);
                if (!words) return null;
                return (
                  <div data-shop-saint-words="" className="mt-3 rounded-2xl border border-paper/10 bg-paper/[0.03] p-5 md:p-6">
                    <p className="font-sans text-caption text-paper/55">{t("saints.inHisOwnWords")}</p>
                    <blockquote lang="en" dir="ltr" className="mt-2 font-serif text-detail leading-[1.6] text-paper/85">
                      {words.text}
                    </blockquote>
                    <SourceLine cite={words.shown} className="mt-2" />
                    <Link href={`/saints/${saint.slug}#writings`} className="mt-3 inline-flex items-center gap-1 font-sans text-detail font-medium text-paper hover:underline">
                      {t("shop.readTheWritings")}
                      <ChevronRight size={14} aria-hidden className="shrink-0 rtl:-scale-x-100" />
                    </Link>
                  </div>
                );
              })()}
            </section>
          ) : null}
        </div>

        {/* Purchase column: the fixed bar on phones; on md+ a sidebar card
            that stays in view beside the details, the reviews and the
            policies as they scroll. */}
        <aside className="md:sticky md:top-24 md:self-start md:pt-1">
          {typed && chosen ? (
            <VariantPicker product={product} chosen={chosen} onChoose={(v) => setTypeId(v.id)} className="mb-6 hidden md:block" />
          ) : null}
          <BuyBar
            productSlug={product.slug}
            title={typedTitle(product.title, chosen)}
            priceCents={shown.priceCents}
            currency={product.currency}
            imageUrl={primaryImage?.media_url}
            imageAlt={primaryImage?.alt_text}
            priceLabel={priceLabel}
            retailLabel={shown.retailCents != null ? formatPrice(shown.retailCents, product.currency) : null}
            saveLabel={shown.retailCents != null ? t("shop.savePercent", { pct: String(savingPercent(shown.priceCents, shown.retailCents)) }) : null}
            shippingLabel={shippingLabel}
            dispatchLabel={!arrives(inventoryStatus) ? dispatchLabel : arrival.christmas ? `${arrival.about} · ${arrival.christmas}` : arrival.about}
            inventoryLabel={t(INVENTORY_LABEL_KEYS[inventoryStatus])}
            urgencyLabel={urgencyLabel}
            purchasable={purchasable(inventoryStatus)}
            checkoutOn={checkoutEnabled}
            subjectForRequest={product.title}
            typeLabel={typed && chosen ? chosen.label : null}
            variantId={chosen?.id ?? null}
            onTypeTap={() =>
              document.querySelector("header [data-variant-picker]")?.scrollIntoView({ behavior: scrollBehavior(), block: "center" })
            }
          />
          {inventoryStatus === "out_of_stock" ? <BackInStockButton productId={product.id} /> : null}
        </aside>
      </div>

      {/* Reviews (full width, below the two-column block). */}
      <div className="md:max-w-[calc(100%-400px)]">
        <ReviewsSection
          productId={product.id}
          productSlug={product.slug}
          productTitle={product.title}
          onReviewed={reload}
        />
      </div>

      <div className="mt-4 md:mt-10 -mx-5 md:mx-0">
        {/* "You may also like", not "Related icons": the rail carries beanies,
            flags and rings as well as icons, and the old title called all of
            them icons. */}
        <ProductRail title={t("shop.youMayAlsoLike")} products={related} />
      </div>
    </div>
  );
}
