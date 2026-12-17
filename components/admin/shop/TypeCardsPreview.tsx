"use client";

/**
 * The new Types cards on made-up data, for the drawing he says yes or no to (app/admin/type-cards-preview;
 * docs/plans/shop/types-cards.md). The product is the shop's two Christ flags as one, set apart by Style, with their
 * own photos' addresses; the Russian's price is a sample. Nothing is fetched or saved.
 */

import { useState } from "react";

import { TypeCards, type CardPhoto } from "./TypeCards";
import { EDITOR_FIELD, EDITOR_LABEL } from "../tabs/ShopTab";
import type { EditType } from "@/lib/shop/typeEditor";

const MEDIA = "https://avbqyvjgcrucjwevwixt.supabase.co/storage/v1/object/public/shop-media/products/";
const START_PHOTOS: CardPhoto[] = [
  { media_url: `${MEDIA}1788030106175-craiyon-150113-image.png`, alt_text: "Greek Orthodox Flag", option_value: { Style: "Greek" } },
  { media_url: `${MEDIA}1788030192048-9f51d1c7d74480d551e2d2afe5dcaf28.avif`, alt_text: "In Home", option_value: { Style: "Greek" } },
  { media_url: `${MEDIA}1788030348612-e642ec45e8384cb3b8a2b0ac940b2f03-goods.jpg`, alt_text: "Hanged Up", option_value: null },
  { media_url: `${MEDIA}1789568248952-fldn3-image-removebg-preview-6.png`, alt_text: "Russian Orthodox Christ Flag", option_value: { Style: "Russian" } },
];
const type = (name: string, main: boolean, price: number | null, sku: string): EditType => ({
  options: { Style: name },
  label: name,
  price_cents: price,
  inventory_status: "special_order",
  quantity_available: null,
  sku,
  picture_url: null,
  is_default: main,
  active: true,
});

export function TypeCardsPreview() {
  const [state, setState] = useState({ apart: "Style", types: [type("Greek", true, null, "FLAG-GR"), type("Russian", false, 2699, "FLAG-RU"), { ...type("Both", false, 4419, "FLAG-2"), compare_at_cents: 5198 }], photos: START_PHOTOS });
  return (
    <div className="adm adm-page min-h-[100dvh]" style={{ background: "var(--adm-bg)", color: "var(--adm-ink)" }}>
      <div className="mx-auto max-w-[960px] px-4 py-6">
        <p className="font-sans text-detail font-semibold text-paper">Christ Flag</p>
        <TypeCards
          apart={state.apart}
          types={state.types}
          photos={state.photos}
          priceCents={2499}
          costCents={650}
          inventoryStatus="special_order"
          onChange={setState}
          fieldClass={EDITOR_FIELD}
          labelClass={EDITOR_LABEL}
        />
      </div>
    </div>
  );
}
