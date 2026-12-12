"use client";

/**
 * The import card on made-up data, for the drawing he says yes or no to (app/admin/import-preview).
 *
 * His own Temu import is the sample: the seller's title as he saw it, a made-up price from the seller,
 * and the shop's own picture of a cross necklace (public/shop/media) in place of the seller's photo.
 * The reader's answer and the save are answered here, in the browser: nothing is fetched from a seller
 * and nothing is written. The admin's theme follows the palette checkMock sets, the way the Strategy
 * preview's does (components/admin/strategy/StrategyPreview.tsx).
 */

import { useEffect, useState } from "react";

import { ImportListingPanel, type ImportedListing } from "../ImportListingPanel";
import { CATEGORY_OPTIONS, CLASSIFICATION_OPTIONS } from "../tabs/ShopTab";

const SAMPLE: ImportedListing = {
  listing: {
    title: "vintage orthodox cross pendant necklace men women silvery - Temu",
    description: "Alloy pendant on a 50 cm chain.",
    priceCents: 429,
    currency: "USD",
    sku: null,
    brand: null,
    availability: "In stock",
    material: "Alloy",
    dimensions: "Pendant 3.5 x 2.2 cm",
    images: ["/shop/media/cross-necklace.jpg"],
    videos: [],
    canonicalUrl: "https://www.temu.com/orthodox-cross-pendant.html",
    source: "json-ld",
    warnings: [],
  },
  images: [],
  slug: "vintage-orthodox-cross-pendant-necklace-men-women-silvery-temu",
  supplierHost: "temu.com",
  supplierUrl: "https://www.temu.com/orthodox-cross-pendant.html",
  warnings: [],
};

/** His second import (2026-12-12): Temu showed our server its sign-in wall, so no price and no photos. */
const HIDDEN: ImportedListing = {
  ...SAMPLE,
  listing: {
    ...SAMPLE.listing,
    title: "1pc Orthodox Cross Pendant Christian Symbol 304 Stainless Steel - Temu",
    priceCents: null,
    images: [],
  },
  slug: "1pc-orthodox-cross-pendant-christian-symbol-304-stainless-steel-temu",
  warnings: [
    "No price found on the page. Put the distributor's cost in yourself.",
    "No pictures found. Add them by hand.",
    "Copy the Item ID from Temu's Share menu into Supplier SKU.",
  ],
};

/**
 * A listing that brought its video, copied into our storage. The address is the preview's own and holds
 * no file: the drawing's browser is handed a local clip for it, so nothing is fetched from another site and
 * no video lives in the repository.
 */
export const SAMPLE_VIDEO_URL = "/admin/import-preview/sample-cross.webm";
const WITH_VIDEO: ImportedListing = {
  ...SAMPLE,
  listing: { ...SAMPLE.listing, videos: [SAMPLE_VIDEO_URL] },
  video: { sourceUrl: SAMPLE_VIDEO_URL, url: SAMPLE_VIDEO_URL },
};

function install() {
  const w = window as Window & { __importPreview?: boolean };
  if (w.__importPreview) return;
  w.__importPreview = true;
  const real = window.fetch.bind(window);
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(typeof input === "string" ? input : input instanceof URL ? input.href : input.url, window.location.href);
    const answer = (body: unknown) => new Response(JSON.stringify(body), { status: 200, headers: { "Content-Type": "application/json" } });
    const which = new URLSearchParams(window.location.search).get("sample");
    const sample = which === "hidden" ? HIDDEN : which === "video" ? WITH_VIDEO : SAMPLE;
    if (url.origin === window.location.origin && url.pathname === "/api/admin/shop/import") return answer({ ok: true, ...sample });
    if (url.origin === window.location.origin && url.pathname === "/api/admin/shop/products") return answer({ ok: true });
    return real(input, init);
  };
}

export function ImportPreview() {
  useState(() => {
    if (typeof window !== "undefined") install();
    return true;
  });
  const [saved, setSaved] = useState<string | null>(null);

  useEffect(() => {
    const h = document.documentElement;
    const wear = () => {
      const mode = h.getAttribute("data-reading-mode");
      h.setAttribute("data-adm-theme", mode === null ? "dark" : mode === "parchment" ? "light" : "dark");
    };
    wear();
    const watch = new MutationObserver(wear);
    watch.observe(h, { attributes: true, attributeFilter: ["data-reading-mode"] });
    return () => watch.disconnect();
  }, []);

  return (
    <div className="adm adm-page min-h-[100dvh]" style={{ background: "var(--adm-bg)", color: "var(--adm-ink)" }}>
      <main className="mx-auto w-full max-w-[640px] px-4 pb-16 pt-6 font-sans" data-import-preview>
        <h1 className="font-sans text-[20px] font-[650] leading-tight tracking-[-0.015em]" style={{ color: "var(--adm-ink)" }}>
          Import a product
        </h1>
        <p className="mb-5 mt-1 font-sans text-[13.5px]" style={{ color: "var(--adm-ink-3)" }}>
          Paste its link. It fills itself in for you to check.
        </p>
        {saved ? (
          <p className="font-sans text-[14px]" style={{ color: "var(--adm-ink)" }}>
            Saved as a draft: {saved}
          </p>
        ) : (
          <ImportListingPanel
            onDraft={() => {}}
            onSave={async (req) => {
              setSaved(req.title ?? "");
              return null;
            }}
            usualMargin={0.8}
            shippingFor={(host) => (host === "temu.com" ? { min: 14, max: 28 } : null)}
            categoryOptions={CATEGORY_OPTIONS}
            classificationOptions={CLASSIFICATION_OPTIONS}
          />
        )}
      </main>
    </div>
  );
}
