"use client";

/**
 * A product's Listing and Sourcing, minimal, on the IC XC NIKA bracelet's own figures as the admin had them on
 * 2026-12-17 (his screenshot), for the drawing he says yes or no to (app/admin/product-facts-preview;
 * docs/plans/shop/product-facts.md). Nothing is fetched or saved.
 */

import { ProductFacts } from "./ProductFacts";
import { SoldElsewhere } from "../tabs/ShopTab";

const NOTES = [
  "Imported 2026-12-17 from https://www.temu.com/ic-xc--cross-orthodox-christian-accessory-304-304-304-304-stainless-steel-g-606440672600720.html",
  "Photos copied into our storage from: " +
    Array.from({ length: 9 }, (_, i) => `https://img.kwcdn.com/product/fancy/photo-${i + 1}.jpg`).join(", "),
].join("\n");

export function ProductFactsPreview() {
  return (
    <div className="adm adm-page min-h-[100dvh]" style={{ background: "var(--adm-bg)", color: "var(--adm-ink)" }}>
      <div className="mx-auto max-w-[960px] px-4 py-6">
        <ProductFacts
          product={{
            category: "jewelry",
            classification: "jewelry",
            kind: "bracelet",
            inventory_status: "special_order",
            quantity_available: null,
            dispatch_min_days: 10,
            dispatch_max_days: 21,
            materials: null,
            dimensions: null,
            production_method: null,
            maker_name: null,
            country_of_origin: null,
            subjects: [],
            media: Array.from({ length: 9 }),
          }}
          sourcing={{
            supplier_sku: null,
            supplier_cost_cents: 368,
            supplier_url: "https://www.temu.com/ic-xc--cross-orthodox-christian-accessory-g-606440672600720.html",
            lead_time_days: null,
            stock_status: "Out of stock",
            attribution_required: false,
            resale_rights_confirmed: true,
            packaging_notes: null,
            internal_notes: NOTES,
          }}
          soldHere={0}
          soldElsewhere={<SoldElsewhere product={{ id: "preview", sold_elsewhere: 0 }} />}
        />
      </div>
    </div>
  );
}
