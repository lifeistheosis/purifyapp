"use client";

/**
 * The product editor, whole, for the drawing he says yes or no to (app/admin/product-editor-preview;
 * docs/plans/shop/product-editor.md; his word, 2026-12-18: "clean up the design when inputting ... the data about the
 * listing ... Full permission to revamp the design").
 *
 * The admin's own product sheet on the Hodegetria & Pantocrator Icon's public listing (its words, photos, types and
 * video as the shop serves them), with a made-up sourcing, since that part is private. Saves are answered here in the
 * browser: a photo comes back as itself, and a product save as done, so nothing is sent or stored.
 */

import {
  useEffect,
  useState,
  useSyncExternalStore,
  type ComponentProps,
} from "react";

import { ProductSheet } from "../tabs/ShopTab";

type Sheet = ComponentProps<typeof ProductSheet>;

const M =
  "https://avbqyvjgcrucjwevwixt.supabase.co/storage/v1/object/public/shop-media/products";
const V =
  "https://avbqyvjgcrucjwevwixt.supabase.co/storage/v1/object/public/shop-video/products";
const TITLE = "Hodegetria & Pantocrator Icon";
const ALT =
  "Orthodox Wood Jesus Icon Home Decoration Virgin Mary Christmas Easter Baptism Decor Church Souvenirs";

const PRODUCT = {
  id: "c9c1b6f9-84e3-4faa-8731-8461fa7c82f7",
  slug: "orthodox-wood-jesus-icon-home-decoration-virgin-mary-christmas-easter-baptism-decor-church-souvenirs",
  title: TITLE,
  subtitle: null,
  description_md:
    "Handcrafted Orthodox wood Jesus icon, 12.4x9.4cm, chocolate & light grey colors. Perfect for Christmas, Easter, baptism, or church decor. Made in Mainland China, lightweight at 90g.",
  price_cents: 5599,
  category: "theotokos",
  classification: "wooden",
  kind: null,
  inventory_status: "special_order",
  quantity_available: null,
  dispatch_min_days: 14,
  dispatch_max_days: 28,
  materials: null,
  dimensions: "12.4x9.4cm",
  production_method: null,
  maker_name: null,
  country_of_origin: "Greece",
  image_is_representative: false,
  status: "published",
  video_url: `${V}/1797377393659-mt6ra-rigb5i-h264-hd.mp4`,
  view_count: 3,
  units_sold: 0,
  sold_elsewhere: 0,
  media: [
    {
      media_url: `${M}/1797377433076-m6kj4-cutout.png`,
      alt_text: ALT,
      is_primary: true,
      sort_order: 0,
      option_value: { Color: "Pantocrator (Christ)" },
    },
    {
      media_url: `${M}/1797377391781-50j6r-sd74bbf2f69c54d7ea7a7e3bfebf272e6w.jpg`,
      alt_text: ALT,
      is_primary: false,
      sort_order: 1,
      option_value: { Color: "Pantocrator (Christ)" },
    },
    {
      media_url: `${M}/1797377391758-7j8lq-sfbe9f3b408d246e585ab677aab0dca1e9.jpg`,
      alt_text: ALT,
      is_primary: false,
      sort_order: 2,
      option_value: { Color: "Hodegetria (Theotokos & Christ)" },
    },
  ],
  subjects: [],
  options: [
    {
      name: "Color",
      values: [
        "Pantocrator (Christ)",
        "Hodegetria (Theotokos & Christ)",
        "Pantocrator + Hodegetria",
      ],
    },
  ],
  variants: [
    {
      options: { Color: "Pantocrator (Christ)" },
      label: "Pantocrator (Christ)",
      price_cents: null,
      compare_at_cents: null,
      inventory_status: "special_order",
      quantity_available: null,
      sku: null,
      picture_url: `${M}/1797377433076-m6kj4-cutout.png`,
      is_default: true,
      active: true,
    },
    {
      options: { Color: "Hodegetria (Theotokos & Christ)" },
      label: "Hodegetria (Theotokos & Christ)",
      price_cents: 4599,
      compare_at_cents: null,
      inventory_status: "special_order",
      quantity_available: null,
      sku: null,
      picture_url: `${M}/1797377391758-7j8lq-sfbe9f3b408d246e585ab677aab0dca1e9.jpg`,
      is_default: false,
      active: true,
    },
    {
      options: { Color: "Pantocrator + Hodegetria" },
      label: "Pantocrator + Hodegetria",
      price_cents: 8999,
      compare_at_cents: 10198,
      inventory_status: "special_order",
      quantity_available: null,
      sku: null,
      picture_url: null,
      is_default: false,
      active: true,
    },
  ],
} as unknown as NonNullable<Sheet["product"]>;

// Made up: a listing's sourcing is private, and the drawing needs its fields filled to show how they sit.
const SOURCING = {
  product_id: PRODUCT.id,
  supplier_id: null,
  supplier_sku: "IC-HOD-124",
  supplier_cost_cents: 1840,
  supplier_url: "https://www.temu.com/",
  lead_time_days: 12,
  stock_status: null,
  attribution_required: false,
  resale_rights_confirmed: true,
  packaging_notes: null,
  internal_notes: null,
} as unknown as NonNullable<Sheet["sourcing"]>;

/** The admin's routes answered in the browser, for this page's life alone. */
function useAnsweredHere() {
  useEffect(() => {
    const real = window.fetch;
    window.fetch = async (input, init) => {
      const url =
        typeof input === "string"
          ? input
          : input instanceof URL
          ? input.href
          : input.url;
      const method = (init?.method ?? "GET").toUpperCase();
      if (method === "POST" && url.includes("/api/admin/shop/media")) {
        const file =
          init?.body instanceof FormData ? init.body.get("file") : null;
        const made = file instanceof Blob ? URL.createObjectURL(file) : "";
        return new Response(JSON.stringify({ url: made }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (method === "POST" && url.includes("/api/admin/shop/products")) {
        return new Response(JSON.stringify({ ok: true }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      return real(input, init);
    };
    return () => {
      window.fetch = real;
    };
  }, []);
}

const noChange = () => () => undefined;

export function ProductEditorPreview() {
  useAnsweredHere();
  // The sheet opens on the device alone, as it does in the admin (its dialog is a portal, which a server cannot draw).
  const onDevice = useSyncExternalStore(
    noChange,
    () => true,
    () => false
  );
  // The editor keeps a draft on the device; the drawing starts clean every time (before the editor reads it).
  useState(() => {
    try {
      if (typeof window !== "undefined")
        for (const k of Object.keys(window.localStorage))
          if (k.includes("draft")) window.localStorage.removeItem(k);
    } catch {
      // A browser that keeps nothing starts clean anyway.
    }
    return true;
  });
  return (
    <div
      className="adm adm-page min-h-[100dvh]"
      style={{ background: "var(--adm-bg)", color: "var(--adm-ink)" }}
    >
      {onDevice ? (
        <ProductSheet
          product={PRODUCT}
          sourcing={SOURCING}
          draftId="preview-product-editor"
          onClose={() => undefined}
          onSaved={() => undefined}
          onToggleStatus={() => undefined}
          onDelete={() => undefined}
        />
      ) : null}
    </div>
  );
}
