"use client";

/**
 * The import card on made-up data, for the drawing he says yes or no to (app/admin/import-preview).
 *
 * His own Temu import is the sample: the seller's title as he saw it, a made-up price from the seller,
 * and the shop's own picture of a cross necklace (public/shop/media) in place of the seller's photo.
 * The reader's answer and the save are answered here, in the browser: nothing is fetched from a seller
 * and nothing is written. The admin's theme follows the palette checkMock sets, the way the Strategy
 * preview's does (components/admin/strategy/StrategyPreview.tsx).
 *
 * The card's photos (his yes, 2026-12-12, docs/plans/v2.1/import-next.md) are the shop's own: the necklace on
 * its dark ground, and two of the shop's cut-out pieces laid on white here in the browser, as a seller's photo
 * on white comes. Remove background is answered with the piece's own cut-out (public/shop/media), so the
 * drawing shows the step without fetching the cutter. With ?cutter=real the card runs the real one
 * (lib/shop/cutter.ts), for a test that hands it the cutter's files and keeps what it uploads.
 */

import { useEffect, useState, useSyncExternalStore } from "react";

import type { CutterStep } from "@/lib/shop/cutter";

import { ImportListingPanel, useTemuOnComputer, type ImportedListing } from "../ImportListingPanel";
import { ImportWaiting, type WaitingPiece } from "./ImportWaiting";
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
 * His share link read by our server, as on his phone: Temu's page for search engines gives the name alone. Its one
 * picture was Temu's share preview, not the product's (2026-12-13), and is no longer kept (temuServerRead).
 */
const SHARE: ImportedListing = {
  ...HIDDEN,
  listing: { ...HIDDEN.listing, title: "vintage orthodox cross pendant necklace men women silvery - Temu", images: [] },
  images: [],
  slug: SAMPLE.slug,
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

/** The shop's cut-out pieces, and the photo each stands for when it comes on white. */
const CUTOUTS = ["/shop/media/byzantine-three-beam-wall-cross.png", "/shop/media/greek-33-knot-prayer-rope.png"];
const onWhite = new Map<string, string>();

/** A cut-out laid on white, as a seller's studio photo comes: drawn here, kept for the cut-out's answer. */
async function layOnWhite(src: string): Promise<string> {
  const img = new Image();
  img.src = src;
  await img.decode();
  const c = document.createElement("canvas");
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  const g = c.getContext("2d");
  if (!g) return src;
  g.fillStyle = "#ffffff";
  g.fillRect(0, 0, c.width, c.height);
  g.drawImage(img, 0, 0);
  const out = c.toDataURL("image/jpeg", 0.88);
  onWhite.set(out, src);
  return out;
}

/** The listing with its photos and video: copied into our storage, or (`seller`) still on the seller's server. */
async function withPhotos(copied: boolean): Promise<ImportedListing> {
  const photos = ["/shop/media/cross-necklace.jpg", ...(await Promise.all(CUTOUTS.map(layOnWhite)))];
  return {
    ...WITH_VIDEO,
    listing: { ...WITH_VIDEO.listing, images: photos },
    images: copied ? photos.map((u) => ({ sourceUrl: u, url: u })) : [],
    video: copied ? WITH_VIDEO.video : null,
  };
}

/** Remove background in the drawing: a moment's "ready" and "cutting", then the piece's own cut-out. */
async function previewCutter(photoUrl: string, onStep?: (s: CutterStep) => void): Promise<{ url: string } | { error: string }> {
  const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));
  for (const share of [0.3, 0.7, 1]) {
    onStep?.({ stage: "fetching", share });
    await pause(120);
  }
  onStep?.({ stage: "cutting" });
  await pause(300);
  const cut = onWhite.get(photoUrl);
  return cut ? { url: cut } : { error: "That photo has no cut-out in the preview." };
}

function install() {
  const w = window as Window & { __importPreview?: boolean };
  if (w.__importPreview) return;
  w.__importPreview = true;
  const real = window.fetch.bind(window);
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(typeof input === "string" ? input : input instanceof URL ? input.href : input.url, window.location.href);
    const answer = (body: unknown) => new Response(JSON.stringify(body), { status: 200, headers: { "Content-Type": "application/json" } });
    const which = new URLSearchParams(window.location.search).get("sample");
    const asked = (() => {
      try {
        return JSON.parse(typeof init?.body === "string" ? init.body : "{}") as { withImages?: boolean; url?: string };
      } catch {
        return {};
      }
    })();
    if (url.origin === window.location.origin && url.pathname === "/api/admin/shop/import") {
      const sample =
        which === "hidden" ? HIDDEN : which === "share" ? SHARE : which === "old" ? SAMPLE : which === "seller" ? await withPhotos(asked.withImages === true) : await withPhotos(true);
      return answer({ ok: true, ...sample });
    }
    if (url.origin === window.location.origin && url.pathname === "/api/admin/shop/products") return answer({ ok: true });
    return real(input, init);
  };
}

/** The address does not change under the preview: nothing to watch. */
const noChange = () => () => {};

/** ?sample=waiting: a draft his phone saved, waiting for the computer's Chrome (his pick A, 2026-12-13). */
const WAITING: WaitingPiece = {
  id: "00000000-0000-4000-8000-0000000000aa",
  slug: "orthodox-cross-pendant-necklace-silver-tone",
  title: "Orthodox Cross Pendant Necklace, Silver-tone",
  url: "https://www.temu.com/vintage-orthodox-cross-pendant-necklace-g-606428324580774.html",
};

export function ImportPreview() {
  useState(() => {
    if (typeof window !== "undefined") install();
    return true;
  });
  const [saved, setSaved] = useState<string | null>(null);
  // Read after hydration (the server has no address to read), so the server's page and the first client page agree.
  const waiting = useSyncExternalStore(
    noChange,
    () => new URLSearchParams(window.location.search).get("sample") === "waiting",
    () => false,
  );
  const [finishing, setFinishing] = useState<WaitingPiece | null>(null);
  // ?known=draft|live: the link is a piece the shop has already, a draft or one on sale.
  const [known] = useState(() => (typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("known") : null));
  const canFinish = !useTemuOnComputer();
  // ?cutter=real: the card's own cutter, for the test that runs it.
  const [realCutter] = useState(() => typeof window !== "undefined" && new URLSearchParams(window.location.search).get("cutter") === "real");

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
      <main className="mx-auto w-full max-w-[1040px] px-4 pb-16 pt-6 font-sans" data-import-preview>
        <h1 className="font-sans text-[20px] font-[650] leading-tight tracking-[-0.015em]" style={{ color: "var(--adm-ink)" }}>
          {finishing ? "Finish a product" : "Import a product"}
        </h1>
        <p className="mb-5 mt-1 font-sans text-[13.5px]" style={{ color: "var(--adm-ink-3)" }}>
          {finishing ? "Chrome reads its photos and price into the draft." : "Paste its link. It fills itself in for you to check."}
        </p>
        {waiting && !finishing ? (
          <div className="mb-5">
            <ImportWaiting pieces={[WAITING]} canFinish={canFinish} onFinish={setFinishing} />
          </div>
        ) : null}
        {saved ? (
          <p className="mb-3 font-sans text-[12px]" style={{ color: "var(--adm-ink-3)" }} data-preview-saves>
            {saved}
          </p>
        ) : null}
        {waiting && !finishing ? null : (
          <ImportListingPanel
            key={finishing?.id ?? "new"}
            finish={finishing ?? undefined}
            findListing={
              known === "draft" || known === "live"
                ? () => ({ id: "00000000-0000-4000-8000-0000000000bb", slug: "orthodox-cross-pendant-necklace", title: "Orthodox Cross Pendant Necklace", draft: known === "draft" })
                : undefined
            }
            onDraft={() => {}}
            // The save is answered here: a draft id, the same one after the first, so the drawing shows the card saving itself.
            onSave={async (req) => {
              setSaved(`Saves: ${req.productId ? "updated the draft" : "made a draft"} · ${req.title ?? ""}`);
              return { id: req.productId ?? "00000000-0000-4000-8000-000000000001", slug: req.slug ?? "preview-draft" };
            }}
            cutter={realCutter ? undefined : previewCutter}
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
