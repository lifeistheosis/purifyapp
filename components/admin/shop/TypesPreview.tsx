"use client";

/**
 * A product's Types as the admin's editor draws them, on made-up data, for the drawing he says yes or no to
 * (app/admin/types-preview; the shop's variants, docs/plans/v2.1/shop-variants.md). The product is the shop's own two
 * Christ flags as one, with their own photos' addresses; the second size and its price are a sample. Nothing is
 * fetched or saved: the section's changes stay in this page.
 */

import { useState } from "react";

import { ProductTypes } from "./ProductTypes";
import { EDITOR_FIELD, EDITOR_LABEL } from "../tabs/ShopTab";
import type { ShopProductOption } from "@/lib/shop/types";
import { typesFor, type EditType } from "@/lib/shop/typeEditor";

const MEDIA = "https://avbqyvjgcrucjwevwixt.supabase.co/storage/v1/object/public/shop-media/products/";
const PHOTOS = [
  { media_url: `${MEDIA}1788030106175-craiyon-150113-image.png`, alt_text: "Greek Orthodox Flag" },
  { media_url: `${MEDIA}1788030192048-9f51d1c7d74480d551e2d2afe5dcaf28.avif`, alt_text: "In Home" },
  { media_url: `${MEDIA}1788030348612-e642ec45e8384cb3b8a2b0ac940b2f03-goods.jpg`, alt_text: "Hanged Up" },
  { media_url: `${MEDIA}1789568248952-fldn3-image-removebg-preview-6.png`, alt_text: "Russian Orthodox Christ Flag" },
];
const CHOICES: ShopProductOption[] = [
  { name: "Style", values: ["Greek", "Russian"] },
  { name: "Size", values: ["60 x 90 cm", "90 x 150 cm"] },
];
const START: EditType[] = typesFor(CHOICES, [], { inventory_status: "special_order", picture_url: PHOTOS[0].media_url }).map((t) => ({
  ...t,
  price_cents: t.options.Size === "90 x 150 cm" ? 3499 : null,
  picture_url: t.options.Style === "Russian" ? PHOTOS[3].media_url : PHOTOS[0].media_url,
  sku: t.options.Style === "Greek" ? "FLAG-GR" : "FLAG-RU",
}));

export function TypesPreview() {
  const [options, setOptions] = useState<ShopProductOption[] | null>(CHOICES);
  const [types, setTypes] = useState<EditType[]>(START);
  return (
    <div className="adm adm-page min-h-[100dvh]" style={{ background: "var(--adm-bg)", color: "var(--adm-ink)" }}>
      <div className="mx-auto max-w-[960px] px-4 py-6">
        <p className="font-sans text-detail font-semibold text-paper">Christ Flag</p>
        <ProductTypes
          options={options}
          types={types}
          photos={PHOTOS}
          priceCents={2499}
          inventoryStatus="special_order"
          onChange={(o, t) => {
            setOptions(o);
            setTypes(t);
          }}
          fieldClass={EDITOR_FIELD}
          labelClass={EDITOR_LABEL}
        />
      </div>
    </div>
  );
}
