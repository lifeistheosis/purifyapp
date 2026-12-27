"use client";

import Link from "next/link";
import { useEffect, useState, type CSSProperties } from "react";
import Image from "next/image";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { DOT } from "@/components/shop/ProductCard";
import { useArrival } from "@/components/shop/useArrival";
import { cn } from "@/lib/cn";
import { streamedUrl } from "@/lib/media/streamed";
import { useIsNative } from "@/lib/platform/native";
import { formatPrice } from "@/lib/shop/format";
import { inkOf, type Ink } from "@/lib/shop/ink";
import { pieceCarry, productHref } from "@/lib/shop/productHref";
import { stockUrgency } from "@/lib/shop/stock";
import type { ShopProductFull } from "@/lib/shop/types";

/**
 * The shop's front page opens on the page itself (docs/plans/shop/front-page.md): the shop's words and its one button
 * beside one icon, with nothing behind it, its own name and price under it, and a tap on it opens its page. One half of
 * a computer's page, beside New in; the whole width of a phone.
 *
 * The two columns begin and end level, so neither leaves a hole. On a phone the title starts with the icon, and the
 * line under the button ends with the icon's price. On a computer the button's foot is the icon's and that of New in's
 * plates, and what a first buyer asks (the shipping, the payment, who sells) stands under it, level with the names.
 *
 * The icon is chosen by rule (lib/shop/featured.ts).
 */
export function ShopLead({
  icon,
  waiting,
  unreachable = false,
  thresholdCents,
  className,
}: {
  icon: ShopProductFull | null;
  /** The catalogue is still on its way: hold the icon's place. */
  waiting: boolean;
  /** The shop could not be read: the icon's place stays. */
  unreachable?: boolean;
  /** Free shipping's line, read live from the shop's settings: undefined until they are read, null when there is none. */
  thresholdCents: number | null | undefined;
  className?: string;
}) {
  const { t, tn } = useTranslate();
  const native = useIsNative();
  const image = icon?.media[0];
  // Read on the day, as a card's is; the two numbers stand in until the icon is known, and are never shown.
  const arrival = useArrival(icon?.dispatch_min_days ?? 0, icon?.dispatch_max_days ?? 0);
  const urgency = icon ? stockUrgency(icon) : null;
  // The title fills the same share of its column on every screen, and never more than its longest word allows: at the
  // English size Russian's ran over the icon. A letter is at most about 0.62 of the type's size in the scripts the app
  // speaks; an accent takes no width of its own.
  const title = t("shop.iconsForTheLifeOf");
  const longest = Math.max(...title.split(/\s+/).map((word) => word.replace(/\p{M}/gu, "").length));
  const fit = { "--lead-fit": `calc(100cqi / ${(longest * 0.62).toFixed(1)})` } as CSSProperties;
  // The catalogue has been read and no icon is for sale: the words take the whole place, not half of it.
  const alone = !(icon && image) && !waiting && !unreachable;
  const unread = thresholdCents === undefined;
  const free = typeof thresholdCents === "number" && thresholdCents > 0;
  // Until the settings are read the line holds its place, unseen (two lines in Russian), so nothing below it moves.
  const shipping = unread || free ? t("shop.freeShippingOver", { amount: formatPrice(free ? thresholdCents : 1000) }) : null;

  return (
    <section
      aria-labelledby="shop-lead"
      className={cn("grid grid-cols-2 gap-x-3 overflow-x-clip px-5 tab:overflow-x-visible tab:px-0 md:gap-x-6", className)}
    >
      <div className={cn("flex flex-col", alone ? "col-span-2" : "row-span-2 tab:grid tab:grid-rows-subgrid")}>
        <div className="@container flex flex-1 flex-col items-start justify-between gap-10">
          <h1
            id="shop-lead"
            style={fit}
            className={cn(
              alone ? "text-[length:min(12cqi,56px,var(--lead-fit))]" : "text-[length:min(21.4cqi,56px,var(--lead-fit))]",
              "shop-ink title-in text-balance hyphens-manual leading-[1.06] tracking-[-0.025em] text-paper",
            )}
          >
            {title}
          </h1>
          <Link
            href="/shop/category/all"
            className="tap-press inline-flex min-h-11 max-w-full items-center justify-center rounded-pill bg-paper px-4 py-2 text-center font-sans text-ui font-semibold leading-tight text-night transition-colors hover:bg-paper/90 lg:min-h-12 lg:px-6"
          >
            {t("shop.browseIcons")}
          </Link>
        </div>
        <div className={cn("flex flex-col gap-3 text-balance font-sans text-detail leading-[1.4] text-paper/70", shipping ? "pt-3" : "tab:pt-3")}>
          {shipping ? (
            <p aria-hidden={unread || undefined} className={cn("shop-ink", unread && "invisible")}>
              {shipping}
            </p>
          ) : null}
          {/* A phone has no room for these here: they stand at the page's foot (ShopHomeClient). */}
          <p className="shop-ink hidden tab:block">{t("shop.trustStripeCheckout")}</p>
          <p className="shop-ink hidden tab:block">{t("shop.trustSellersReviewed")}</p>
        </div>
      </div>

      {alone ? null : (
        // On a phone the icon and what is held for it lie in one cell: the block is as tall before the icon comes as
        // after, and a name of three lines takes the third from the icon's own height, never from what stands under it.
        <div className="row-span-2 grid grid-cols-1 tab:contents">
          {icon && image ? (
            <Link
              href={productHref(icon, native)}
              className={cn(CELL, "group flex flex-col focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-paper")}
            >
              <span className={cn(PLACE, "min-h-[30vw] flex-1")}>
                <LeadPhoto key={image.media_url} src={image.media_url} carry={pieceCarry(icon.slug)} />
              </span>
              {/* The same words, sizes and spaces as a card's (ProductCard, `front`), level with New in's on a computer. */}
              <span className="flex flex-col gap-3 pt-3">
                <span className="shop-ink block text-pretty font-sans text-[length:clamp(13px,3.6vw,14px)] font-medium leading-[1.3] text-paper transition-colors group-hover:text-paper/80 lg:text-[16px]">
                  <bdi>{icon.title}</bdi>
                </span>
                <span className="shop-ink flex flex-wrap items-baseline gap-x-2 font-sans text-[15px] font-semibold leading-[1.3] tabular-nums text-paper lg:text-[16px]">
                  {formatPrice(icon.price_cents, icon.currency)}
                  {urgency?.label ? (
                    <span className="text-caption font-medium text-paper/70">{urgency.level === "last" ? t("shop.lastOne") : tn("shop.onlyLeft", urgency.remaining ?? 0)}</span>
                  ) : null}
                </span>
                <span className="shop-ink hidden min-w-0 items-baseline gap-1.5 font-sans text-caption leading-[1.35] text-paper/60 tab:flex">
                  <span aria-hidden className={cn("relative -top-px h-1.5 w-1.5 shrink-0 rounded-full", DOT[icon.inventory_status])} />
                  <span className="min-w-0 text-balance">{arrival.short}</span>
                </span>
              </span>
            </Link>
          ) : null}
          <div aria-hidden className={cn(CELL, "invisible flex flex-col", icon && image && "tab:hidden")}>
            <span className={cn(PLACE, "min-h-[43vw]")} />
            <span className="flex flex-col gap-3 pt-3">
              <span className="shop-ink block font-sans text-[length:clamp(13px,3.6vw,14px)] leading-[1.3] lg:text-[16px]">
                {"\u00a0"}
                <br />
                {"\u00a0"}
              </span>
              <span className="shop-ink block text-[15px] leading-[1.3] lg:text-[16px]">{"\u00a0"}</span>
              <span className="shop-ink hidden text-caption leading-[1.35] tab:block">{"\u00a0"}</span>
            </span>
          </div>
        </div>
      )}
    </section>
  );
}

/** The icon's half of the block: one cell on a phone, the block's own two rows on a computer. */
const CELL = "col-start-1 row-start-1 tab:col-start-auto tab:row-span-2 tab:grid tab:grid-cols-1 tab:grid-rows-subgrid";

/**
 * The icon's place: as tall as the words beside it, and on a phone 43 hundredths of its width with a name of two lines
 * (at 46 the price of New in's second piece went under the app's bar on an iPhone 14 and 15); on a computer as tall as
 * New in beside it, its heading (its capitals, and the 24 under them) and its square plate.
 */
const PLACE = "relative block tab:min-h-0 tab:pb-[calc(100%+1.5rem+19.6px)]";

/**
 * The icon's photograph, fitted by its own edges (lib/shop/ink.ts): it stands on the row's foot, in the middle of its
 * column, as large as the place allows. It is drawn once it is read, so it never shows in one size and then another;
 * and it is never left unseen: one that may not be read, or is late, is shown whole. Nothing of it is ever cropped.
 */
function LeadPhoto({ src, carry }: { src: string; carry: string }) {
  const [ink, setInk] = useState<Ink | null>(null);
  // The apps read the photograph from the website, which lets them (lib/media/streamed.ts); if one is ever refused, it is asked for plainly.
  const [plain, setPlain] = useState(false);
  useEffect(() => {
    const id = window.setTimeout(() => setInk((now) => now ?? { x: 0, y: 0, w: 1, h: 1, ratio: 1 }), 2500);
    return () => window.clearTimeout(id);
  }, []);
  const { x, y, w, h, ratio } = ink ?? { x: 0, y: 0, w: 1, h: 1, ratio: 1 };
  const style = {
    "--wide": `min(100cqw / ${w.toFixed(4)}, 100cqh * ${(ratio / h).toFixed(4)})`,
    width: "var(--wide)",
    aspectRatio: String(ratio),
    left: `calc(50cqw - ${(x + w / 2).toFixed(4)} * var(--wide))`,
    top: `calc(100cqh - ${((y + h) / ratio).toFixed(4)} * var(--wide))`,
  } as CSSProperties;
  return (
    <span className="absolute inset-0 block [container-type:size]">
      {/* The whole photograph travels into the piece's page, as a card's does. Its clear edges take no tap from the words. */}
      <span
        data-carry={carry}
        style={style}
        data-mock-allow="mirror"
        data-mock-why="a photograph is never mirrored: it is placed so that the icon in it stands in the middle of its column, in Arabic too"
        className={cn("pointer-events-none absolute block", !ink && "invisible")}
      >
        <Image
          src={streamedUrl(src)}
          alt=""
          fill
          loading="eager"
          fetchPriority="high"
          crossOrigin={plain ? undefined : "anonymous"}
          sizes="(min-width: 1024px) 400px, 62vw"
          onLoad={(e) => setInk(inkOf(e.currentTarget))}
          onError={() => setPlain(true)}
          className={cn(
            "object-contain transition-transform duration-700 ease-house group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100",
            ink && "vitrine-in",
          )}
        />
      </span>
    </span>
  );
}
