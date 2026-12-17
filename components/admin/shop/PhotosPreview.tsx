"use client";

/**
 * The product editor's photos on made-up data, for the drawing he says yes or no to (app/admin/photos-preview; his
 * word, 2026-12-15: "can you make this design better. allow me to easily paste in photos or drag in photos
 * (multiple if available) and a simple reorganize image system and a easy photo as a cover").
 *
 * The photos are the shop's own (public/shop/media): the cross necklace on its dark ground, two of the shop's
 * cut-out pieces laid on white here in the browser as a seller's studio photo comes, and one marked as on a
 * seller's server. An upload is answered here with the photo itself, and Remove background with the piece's own
 * cut-out, so nothing is sent or stored. ?state=seller puts the seller's photo first, ?state=empty starts with
 * none. ?state=styles is a product with two styles, the shop's own two Christ flags as one (his word, 2026-12-17:
 * "allow me to assign certain photo to a certain style"), each photo given to its flag.
 */

import { useEffect, useState } from "react";

import type { CutterStep } from "@/lib/shop/cutter";

import { ProductMediaManager, type ProductMediaRow } from "../ProductMediaManager";

const TITLE = "Orthodox Cross Pendant Necklace";
// The shop's own two Christ flags as one product with a Style choice (docs/plans/v2.1/shop-variants.md).
const FLAGS = "https://avbqyvjgcrucjwevwixt.supabase.co/storage/v1/object/public/shop-media/products/";
const FLAG_TITLE = "Christ Flag";
const STYLES = [{ name: "Style", values: ["Greek", "Russian"] }];
// Their own photos and words, in their own order (the Greek flag's three, then the Russian's one).
const FLAG_ROWS: ProductMediaRow[] = [
  { media_url: `${FLAGS}1788030106175-craiyon-150113-image.png`, alt_text: "Greek Orthodox Flag", option_value: { Style: "Greek" } },
  { media_url: `${FLAGS}1788030192048-9f51d1c7d74480d551e2d2afe5dcaf28.avif`, alt_text: "In Home", option_value: { Style: "Greek" } },
  { media_url: `${FLAGS}1788030348612-e642ec45e8384cb3b8a2b0ac940b2f03-goods.jpg`, alt_text: "Hanged Up", option_value: { Style: "Greek" } },
  { media_url: `${FLAGS}1789568248952-fldn3-image-removebg-preview-6.png`, alt_text: "Russian Orthodox Christ Flag", option_value: { Style: "Russian" } },
];
const CUTOUTS = ["/shop/media/byzantine-three-beam-wall-cross.png", "/shop/media/greek-33-knot-prayer-rope.png"];
// Marked as on a seller's server (lib/shop/imageRights.ts reads the address), while it loads from the shop's own files.
const ON_SELLER = "/shop/media/prayer-rope-blessing-cross-tassel.png?from=img.kwcdn.com";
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

/** The upload, answered in the browser with the photo itself. */
function install() {
  const w = window as Window & { __photosPreview?: boolean };
  if (w.__photosPreview) return;
  w.__photosPreview = true;
  const real = window.fetch.bind(window);
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(typeof input === "string" ? input : input instanceof URL ? input.href : input.url, window.location.href);
    if (url.origin === window.location.origin && url.pathname === "/api/admin/shop/media" && init?.body instanceof FormData) {
      const file = init.body.get("file");
      await new Promise((r) => setTimeout(r, 450));
      if (!(file instanceof File)) return new Response(JSON.stringify({ error: "Missing file." }), { status: 400 });
      return new Response(JSON.stringify({ ok: true, url: URL.createObjectURL(file) }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }
    return real(input, init);
  };
}

export function PhotosPreview({ state }: { state: string | null }) {
  useState(() => {
    if (typeof window !== "undefined") install();
    return true;
  });
  const styled = state === "styles";
  const [rows, setRows] = useState<ProductMediaRow[] | null>(styled ? FLAG_ROWS : null);

  useEffect(() => {
    if (styled) return;
    let alive = true;
    void Promise.all(CUTOUTS.map(layOnWhite)).then(([cross, rope]) => {
      if (!alive) return;
      const sample = [
        { media_url: "/shop/media/cross-necklace.jpg", alt_text: TITLE },
        { media_url: cross!, alt_text: TITLE },
        { media_url: rope!, alt_text: TITLE },
        { media_url: ON_SELLER, alt_text: TITLE },
      ];
      setRows(state === "empty" ? [] : state === "seller" ? [sample[3]!, ...sample.slice(0, 3)] : sample);
    });
    return () => {
      alive = false;
    };
  }, [state, styled]);

  // The admin's palette follows the reading mode checkMock sets, as the other previews do.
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
      <main className="mx-auto w-full max-w-[920px] px-4 pb-16 pt-6 font-sans" data-photos-preview>
        <h1 className="font-sans text-[20px] font-[650] leading-tight tracking-[-0.015em]" style={{ color: "var(--adm-ink)" }}>
          {styled ? FLAG_TITLE : TITLE}
        </h1>
        <p className="mb-5 mt-1 font-sans text-[13.5px]" style={{ color: "var(--adm-ink-3)" }}>
          The product editor&rsquo;s photos, on the shop&rsquo;s own pictures.
        </p>
        <section className="rounded-[8px] border px-4 py-4" style={{ background: "var(--adm-panel)", borderColor: "var(--adm-line)" }}>
          <div className="space-y-1">
            <span className="font-sans text-caption text-paper/55">Photos</span>
            {rows ? (
              <ProductMediaManager
                rows={rows}
                onChange={setRows}
                defaultAlt={styled ? FLAG_TITLE : TITLE}
                cutter={previewCutter}
                isOurs={(u) => u.startsWith("data:") || u.startsWith("blob:")}
                options={styled ? STYLES : null}
              />
            ) : null}
          </div>
        </section>
        {/* The order as the editor's Save would send it, for the walk to read. */}
        <output hidden data-photos-order>
          {(rows ?? []).map((r) => r.media_url.slice(0, 40)).join("\n")}
        </output>
      </main>
    </div>
  );
}
