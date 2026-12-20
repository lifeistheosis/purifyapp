"use client";

import { useEffect, useState } from "react";

import { createClient } from "@/lib/supabase/client";
import { resolveUser } from "@/lib/supabase/resolveUser";

import { HELD_TABS, type HeldTab } from "./shopTabs";

/**
 * Which of the shop's Requests, Orders and Messages tabs hold something of the reader's (round 12, item 12; the rule
 * is visibleShopTabs in lib/shop/shopTabs.ts).
 *
 * Each is asked with one row at most, under the reader's own policies, as the tabs' own pages read them: an order
 * (shop_orders), a request (shop_icon_requests), a thread with a store or a support ticket (shop_conversations,
 * support_tickets). A tab once found holding something is remembered on the device, under the reader's own id, and
 * never hides again, even when a read fails; a signed-out reader sees Explore and the cart. Asked again as the reader
 * moves through the shop (at most every half minute, and only for the tabs not yet shown), so the Orders tab is there
 * the moment the first order is.
 */
const AGAIN_AFTER_MS = 30_000;
const keyOf = (userId: string) => `purify.shop.tabsHeld.${userId}`;

function remembered(userId: string): Set<HeldTab> {
  try {
    const raw = JSON.parse(localStorage.getItem(keyOf(userId)) ?? "[]");
    return new Set((Array.isArray(raw) ? raw : []).filter((h): h is HeldTab => HELD_TABS.includes(h as HeldTab)));
  } catch {
    return new Set();
  }
}

function remember(userId: string, held: ReadonlySet<HeldTab>): void {
  try {
    localStorage.setItem(keyOf(userId), JSON.stringify([...held]));
  } catch {
    // A private window or blocked storage: the tabs are asked for again next time.
  }
}

async function holding(userId: string, want: readonly HeldTab[]): Promise<Set<HeldTab>> {
  const supabase = createClient();
  const one = async (q: PromiseLike<{ data: unknown[] | null; error: unknown }>) => {
    const { data, error } = await q;
    return !error && Array.isArray(data) && data.length > 0;
  };
  const found = new Set<HeldTab>();
  await Promise.all(
    want.map(async (tab) => {
      let has = false;
      if (tab === "/shop/orders") has = await one(supabase.from("shop_orders").select("id").limit(1));
      else if (tab === "/shop/requests") has = await one(supabase.from("shop_icon_requests").select("id").limit(1));
      else {
        const [threads, tickets] = await Promise.all([
          one(supabase.from("shop_conversations").select("id").eq("buyer_user_id", userId).limit(1)),
          one(supabase.from("support_tickets").select("id").eq("user_id", userId).limit(1)),
        ]);
        has = threads || tickets;
      }
      if (has) found.add(tab);
    }),
  );
  return found;
}

export function useHeldShopTabs(pathname: string): ReadonlySet<string> {
  const [held, setHeld] = useState<ReadonlySet<string>>(() => new Set());
  const [askedAt, setAskedAt] = useState(0);

  useEffect(() => {
    if (Date.now() - askedAt < AGAIN_AFTER_MS) return;
    let live = true;
    void (async () => {
      const auth = await resolveUser().catch(() => null);
      if (!live || !auth || auth.state !== "signed-in") return;
      const userId = auth.user.id;
      const known = remembered(userId);
      if (live && known.size) setHeld(new Set(known));
      const missing = HELD_TABS.filter((t) => !known.has(t));
      if (!missing.length) return;
      setAskedAt(Date.now());
      const found = await holding(userId, missing).catch(() => new Set<HeldTab>());
      if (!live || !found.size) return;
      const all = new Set<HeldTab>([...known, ...found]);
      remember(userId, all);
      setHeld(all);
    })();
    return () => {
      live = false;
    };
  }, [pathname, askedAt]);

  return held;
}
