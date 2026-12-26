import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { StoreClient } from "@/components/shop/StoreClient";
import { IS_STATIC_EXPORT } from "@/lib/platform/buildTarget";
import { shopSeed } from "@/lib/shop/answers.server";
import { catalogAnswers, getStore, listLiveStoreSlugs } from "@/lib/shop/catalog";
import { ShopSeedProvider } from "@/lib/shop/seed";
import { shopPublicRobots } from "@/lib/shop/seo";

type Params = { params: Promise<{ store: string }> };

// Enumerate live store slugs at build for output:export; the storefront renders
// and fetches client-side at runtime.
export async function generateStaticParams() {
  const slugs = await listLiveStoreSlugs();
  return slugs.map((store) => ({ store }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { store: slug } = await params;
  const store = await getStore(slug);
  if (!store) return { title: "Store not found" };
  return {
    title: `${store.public_name} | ${store.tagline ?? "Curated Orthodox icons"}`,
    description: store.description ?? undefined,
    // A live store is one of the shop's public pages (lib/shop/seo.ts).
    robots: shopPublicRobots(),
  };
}

// Server shell (metadata + generateStaticParams); the storefront is a client
// component so it works in the native local-first export. On the website the
// page carries the store and its pieces (shopSeed), and an address that names no store is a true 404, where it was a
// page that said so with the status of one that exists (his note 39, Google's "soft 404").
export default async function StorePage({ params }: Params) {
  const { store: slug } = await params;
  if (!IS_STATIC_EXPORT && !(await getStore(slug)) && (await catalogAnswers())) notFound();
  return (
    <ShopSeedProvider seed={await shopSeed({ page: "store", slug })}>
      <StoreClient slug={slug} />
    </ShopSeedProvider>
  );
}
