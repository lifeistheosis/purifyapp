import type { Metadata } from "next";
import { permanentRedirect } from "next/navigation";

import { ProductDetailClient } from "@/components/shop/ProductDetailClient";
import { IS_STATIC_EXPORT } from "@/lib/platform/buildTarget";
import { addressOf, atOwnAddress, kindOf, piecePath, slugOfAddress, withQuery } from "@/lib/shop/address";
import { getProduct, listPublishedProductIndex, listPublishedProductSlugs } from "@/lib/shop/catalog";
import { pieceMetadata } from "@/lib/shop/seo";

type Query = Record<string, string | string[] | undefined>;
type Params = { params: Promise<{ slug: string }>; searchParams: Promise<Query> };

/**
 * Static segments that live beside this one, and therefore win the route
 * match. A product slugged "detail" would be shadowed by
 * shop/icons/detail/page.tsx and unreachable at its own URL, on the website as
 * well as in the app, and nothing would say so. Failing the build is the only
 * moment anyone would find out.
 */
const RESERVED_SLUGS = new Set(["detail"]);

function refuseClashes(names: string[]): void {
  const clashes = names.filter((s) => RESERVED_SLUGS.has(s));
  if (clashes.length) {
    throw new Error(
      `Product slug or address collides with a route beside it: ${clashes.join(", ")}. ` +
        `Rename the product; a static segment always wins over [slug].`,
    );
  }
}

/**
 * The apps' export: a shell for every published slug, as before, each fetching live from /api/shop/catalog/product
 * (the apps link to /shop/icons/detail?slug=, so a piece added between builds still opens). The website: the icons at
 * their own addresses, /shop/icons/<address> (lib/shop/address.ts); every other address here, the old
 * /shop/icons/<slug> of a piece of another kind or with a short address, is rendered on demand and forwarded.
 */
export async function generateStaticParams() {
  if (IS_STATIC_EXPORT) {
    const slugs = await listPublishedProductSlugs();
    refuseClashes(slugs);
    return slugs.map((slug) => ({ slug }));
  }
  const icons = (await listPublishedProductIndex()).filter((p) => kindOf(p.category) === "icons").map((p) => addressOf(p.slug));
  refuseClashes(icons);
  return icons.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug: segment } = await params;
  const product = await getProduct(IS_STATIC_EXPORT ? segment : slugOfAddress(segment));
  if (!product) return { title: "Icon not found" };
  return pieceMetadata(product, IS_STATIC_EXPORT || atOwnAddress("icons", segment, product));
}

// Server shell. The product renders and fetches client-side so it works in the native local-first export; on the
// website a piece opened at an address not its own is sent on to it, for good (308), with its query.
export default async function ProductPage({ params, searchParams }: Params) {
  const { slug: segment } = await params;
  if (IS_STATIC_EXPORT) return <ProductDetailClient slug={segment} />;
  const slug = slugOfAddress(segment);
  const product = await getProduct(slug);
  if (product && !atOwnAddress("icons", segment, product)) permanentRedirect(withQuery(piecePath(product), await searchParams));
  return <ProductDetailClient slug={slug} />;
}
