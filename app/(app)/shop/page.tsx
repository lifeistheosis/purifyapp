import type { Metadata } from "next";

import { ShopHomeClient } from "@/components/shop/ShopHomeClient";
import { shopPublicRobots } from "@/lib/shop/seo";

// Its title and description come from the shop layout; it is one of the shop's public pages, so search engines may
// list it (lib/shop/seo.ts).
export const metadata: Metadata = { robots: shopPublicRobots() };

// Server shell. The marketplace home renders client-side and fetches live from /api/shop/catalog/home, so it works
// in the native local-first export where there is no server session or database at build time.
export default function ShopHomePage() {
  return <ShopHomeClient />;
}
