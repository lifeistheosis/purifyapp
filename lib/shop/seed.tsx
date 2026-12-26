"use client";

import { createContext, useContext, type ReactNode } from "react";

import type { ShopConfig, ShopHomeData, ShopProductDetail, ShopProductFull, ShopStoreData } from "@/lib/shop/types";

/**
 * The shop's answers a page of the website brings with it (lib/shop/answers.server.ts, shopSeed), where a screen looks
 * before it asks. Empty in the apps, and on a page opened without one, where each screen asks as it always did.
 */
export type ShopSeed = {
  home?: ShopHomeData;
  config?: ShopConfig;
  piece?: ShopProductDetail;
  store?: ShopStoreData;
  /** The whole catalogue, as a set and Shop by saint are chosen from it. */
  catalogue?: ShopProductFull[];
  category?: { name: string; products: ShopProductFull[] };
};

const NONE: ShopSeed = {};
const Seed = createContext<ShopSeed>(NONE);

export function ShopSeedProvider({ seed, children }: { seed: ShopSeed; children: ReactNode }) {
  return <Seed value={seed}>{children}</Seed>;
}

export const useShopSeed = (): ShopSeed => useContext(Seed);
