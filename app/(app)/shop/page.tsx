import type { Metadata } from "next";

import { ShopHomeClient } from "@/components/shop/ShopHomeClient";
import { shopSeed } from "@/lib/shop/answers.server";
import { ShopSeedProvider } from "@/lib/shop/seed";
import { shopPublicRobots } from "@/lib/shop/seo";
import { carriesSession } from "@/lib/supabase/sessionCookie.server";

// Its title and description come from the shop layout; it is one of the shop's public pages, so search engines may
// list it (lib/shop/seo.ts).
export const metadata: Metadata = { robots: shopPublicRobots() };

// Server shell. The marketplace home renders client-side and fetches live from /api/shop/catalog/home, so it works
// in the native local-first export where there is no server session or database at build time.
/** On the website the page carries the shop as it stands (shopSeed); in the apps the screen asks for it. */
export default async function ShopHomePage() {
  return (
    <ShopSeedProvider seed={await shopSeed({ page: "home" })}>
      <ShopHomeClient signed={await carriesSession()} />
    </ShopSeedProvider>
  );
}
