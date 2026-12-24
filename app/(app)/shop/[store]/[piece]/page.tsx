import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";

import { ProductDetailClient } from "@/components/shop/ProductDetailClient";
import { IS_STATIC_EXPORT } from "@/lib/platform/buildTarget";
import { addressOf, atOwnAddress, kindOf, piecePath, slugOfAddress, withQuery } from "@/lib/shop/address";
import { shopSeed } from "@/lib/shop/answers.server";
import { getProduct, listPublishedProductIndex } from "@/lib/shop/catalog";
import { ShopSeedProvider } from "@/lib/shop/seed";
import { factsScript, pieceFacts, pieceMetadata } from "@/lib/shop/seo";

// /shop/<kind>/<address>: a piece that is not an icon, at its own address (lib/shop/address.ts, 2026-12-19). The
// segment is named [store] because /shop/<store> is a store's own page beside it; here it holds a kind (crosses,
// flags, jewelry, apparel, ...). Icons stand at /shop/icons/<address>, the static route that wins over this one.

type Query = Record<string, string | string[] | undefined>;
type Params = { params: Promise<{ store: string; piece: string }>; searchParams: Promise<Query> };

/** Every published piece that is not an icon, at its own address; in the apps' export too, a handful of shells. */
export async function generateStaticParams() {
  const pieces = await listPublishedProductIndex();
  return pieces
    .filter((p) => kindOf(p.category) !== "icons")
    .map((p) => ({ store: kindOf(p.category), piece: addressOf(p.slug) }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { store: kind, piece: address } = await params;
  const product = await getProduct(slugOfAddress(address));
  if (!product) return { title: "Piece not found" };
  return pieceMetadata(product, atOwnAddress(kind, address, product));
}

// Server shell, as the icons' page: in the apps the piece renders and fetches client-side, and on the website the page
// carries it, with its facts for search engines. There a piece opened under a
// kind not its own (it moved category) or at an old address is sent on to its own, for good (308), with its query.
export default async function PiecePage({ params, searchParams }: Params) {
  const { store: kind, piece: address } = await params;
  const slug = slugOfAddress(address);
  if (IS_STATIC_EXPORT) return <ProductDetailClient slug={slug} />;
  const product = await getProduct(slug);
  if (!product) notFound();
  if (!atOwnAddress(kind, address, product)) permanentRedirect(withQuery(piecePath(product), await searchParams));
  return (
    <ShopSeedProvider seed={await shopSeed({ page: "piece", slug })}>
      {!IS_STATIC_EXPORT && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: factsScript(pieceFacts(product)) }} />
      )}
      <ProductDetailClient slug={slug} />
    </ShopSeedProvider>
  );
}
