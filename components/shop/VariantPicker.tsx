"use client";

import Image from "next/image";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { cn } from "@/lib/cn";
import type { ShopProductFull, ShopProductVariant } from "@/lib/shop/types";
import { pick, valueOpen, valuePictures } from "@/lib/shop/variants";

/**
 * A product's types, chosen on its page (his word, 2026-12-15, with a picture of a shop's choice: "Color: Light
 * Grey" over two pictures of the same framed icon; docs/plans/v2.1/shop-variants.md). Each choice says its name and
 * the value chosen, then its values: their pictures where each has its own, as the page's own thumbnails are drawn
 * (components/shop/ProductGallery.tsx), else their words. A value with nothing to buy stays, quieter, and says so.
 * The price is not repeated here: it stands once, in the buy bar, and follows the choice.
 */
export function VariantPicker({
  product,
  chosen,
  onChoose,
  className,
}: {
  product: ShopProductFull;
  chosen: ShopProductVariant;
  onChoose: (v: ShopProductVariant) => void;
  className?: string;
}) {
  const { t } = useTranslate();
  const options = product.options ?? [];
  return (
    <div data-variant-picker="" className={cn("space-y-5", className)}>
      {options.map((o) => {
        const value = chosen.options[o.name] ?? "";
        const pictures = valuePictures(product, o.name);
        return (
          <fieldset key={o.name}>
            <legend className="font-sans text-detail text-paper/60">
              {o.name}: <span className="font-medium text-paper">{value}</span>
            </legend>
            <div className="mt-2.5 flex flex-wrap gap-2.5">
              {o.values.map((v) => {
                const on = v === value;
                const open = valueOpen(product, chosen, o.name, v);
                const name = open ? v : `${v}, ${t("shop.outOfStock")}`;
                const pic = pictures?.get(v);
                return pic ? (
                  <button
                    key={v}
                    type="button"
                    aria-pressed={on}
                    aria-label={name}
                    title={name}
                    onClick={() => onChoose(pick(product, chosen, o.name, v))}
                    className={cn(
                      "tap-press relative aspect-square w-16 shrink-0 overflow-hidden rounded-lg border transition-colors",
                      on ? "border-paper" : "border-paper/15 hover:border-paper/40",
                      open ? null : "opacity-45",
                    )}
                  >
                    <Image src={pic.media_url} alt="" fill sizes="64px" className="object-contain p-1.5" />
                  </button>
                ) : (
                  <button
                    key={v}
                    type="button"
                    aria-pressed={on}
                    aria-label={open ? undefined : name}
                    onClick={() => onChoose(pick(product, chosen, o.name, v))}
                    className={cn(
                      "tap-press inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border px-4 font-sans text-detail transition-colors",
                      on ? "border-paper bg-paper/[0.06] font-medium text-paper" : "border-paper/15 text-paper/80 hover:border-paper/40",
                      open ? null : "text-paper/45 line-through decoration-paper/40",
                    )}
                  >
                    {v}
                  </button>
                );
              })}
            </div>
          </fieldset>
        );
      })}
    </div>
  );
}
