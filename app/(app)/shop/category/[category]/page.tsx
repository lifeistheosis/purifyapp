import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CategoryClient } from "@/components/shop/CategoryClient";
import { shopSeed } from "@/lib/shop/answers.server";
import { listPublishedProductIndex } from "@/lib/shop/catalog";
import { CATEGORY_LABELS } from "@/lib/shop/format";
import { ShopSeedProvider } from "@/lib/shop/seed";
import { categoryIndexable, shopPublicRobots } from "@/lib/shop/seo";
import type { ShopCategory } from "@/lib/shop/types";

type Params = { params: Promise<{ category: string }> };

// The category set is a fixed enum plus the "all" pseudo-category, so the whole
// route enumerates at build for output:export.
export function generateStaticParams() {
  return [
    { category: "all" },
    ...Object.keys(CATEGORY_LABELS).map((category) => ({ category })),
  ];
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { category } = await params;
  const label =
    category === "all" ? "Everything" : CATEGORY_LABELS[category as ShopCategory];
  // A category with pieces in it is one of the shop's public pages; an empty one is a thin page and keeps the shop's
  // noindex until a piece is published in it (lib/shop/seo.ts). Read at build, like the rest of this head.
  const listed = label != null && categoryIndexable(category, await listPublishedProductIndex());
  return { title: label ?? "Category", ...(listed ? { robots: shopPublicRobots() } : {}) };
}

// Server shell; the grid renders client-side. CategoryClient reads any ?q= /
// ?inventory= deep-link params from window.location in a mount effect (NOT
// useSearchParams), so it needs no Suspense boundary — and must not have one:
// a Suspense-wrapped client child on this statically-exported route failed to
// hydrate, leaving the products fetch unfired and the page stuck on its
// skeleton (live-broken on prod /shop/category/*, fixed here).
export default async function CategoryPage({ params }: Params) {
  const { category } = await params;
  // The shop's kinds are a fixed list: any other name is no page at all (his note 39).
  if (category !== "all" && !(category in CATEGORY_LABELS)) notFound();
  return (
    <ShopSeedProvider seed={await shopSeed({ page: "category", category })}>
      <CategoryClient category={category} />
    </ShopSeedProvider>
  );
}
