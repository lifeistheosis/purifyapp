import { afterEach, describe, expect, it, vi } from "vitest";

import { listingKey, temuGoodsId, toFinish } from "../importAuto";
import { blocksPublish, NO_PRICE_TO_PUBLISH } from "../priceGate";

/**
 * His pick A (2026-12-13): a Temu draft started on his phone, where Temu keeps the photos and price from us, is
 * finished on his computer, where Chrome reads them into the same draft; the same listing twice is one draft; and
 * a draft waiting at 0 can never go live.
 */
vi.mock("@/lib/admin/access", () => ({ getAdminUser: vi.fn(async () => ({ id: "admin", email: null })) }));
vi.mock("@/lib/admin/activityLog", () => ({ logActivity: vi.fn() }));

const db = { photos: 1, price: 0, updated: false };
vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: () => ({
    from: (table: string) => ({
      select: () => ({
        eq: () => ({
          limit: async () => ({ data: table === "shop_product_media" ? Array.from({ length: db.photos }, (_, i) => ({ id: i })) : [] }),
          maybeSingle: async () => ({ data: table === "shop_products" ? { price_cents: db.price } : null }),
        }),
      }),
      update: () => ({
        eq: async () => {
          db.updated = true;
          return { error: null };
        },
      }),
    }),
  }),
}));

const PRODUCT = "https://www.temu.com/vintage-orthodox-cross-pendant-necklace-g-606428324580774.html";

describe("the same listing, by any of its links", () => {
  it("reads Temu's product number from its page, its goods page and a landing with its query", () => {
    expect(temuGoodsId(PRODUCT)).toBe("606428324580774");
    expect(temuGoodsId(`${PRODUCT}?refer_share_channel=copy_link&_x_sessn_id=abc`)).toBe("606428324580774");
    expect(temuGoodsId("https://www.temu.com/goods.html?goods_id=606428324580774")).toBe("606428324580774");
    expect(temuGoodsId("https://share.temu.com/TAlvqqPd")).toBeNull();
    expect(temuGoodsId("https://www.temu.com/")).toBeNull();
    expect(temuGoodsId("https://shop.example.com/p-g-606428324580774.html")).toBeNull();
  });

  it("knows a Temu listing again whatever address it came by, and any other shop's by its address", () => {
    const one = listingKey(PRODUCT);
    expect(one).toBe("temu.com:606428324580774");
    expect(listingKey(`${PRODUCT}?refer_share_channel=copy_link`)).toBe(one);
    expect(listingKey("https://m.temu.com/goods.html?goods_id=606428324580774")).toBe(one);
    // A share link names no listing until it is followed.
    expect(listingKey("https://share.temu.com/TAlvqqPd")).toBeNull();
    expect(listingKey("https://www.shop.example.com/products/wall-cross/?variant=2")).toBe("example.com/products/wall-cross");
    expect(listingKey("https://shop.example.com/products/Wall-Cross")).toBe("example.com/products/wall-cross");
    expect(listingKey("mailto:someone@example.com")).toBeNull();
    expect(listingKey(null)).toBeNull();
  });
});

describe("what waits for his computer", () => {
  it("is a Temu draft with no photo yet, and nothing else", () => {
    expect(toFinish({ status: "draft", photos: 0, supplierUrl: PRODUCT })).toBe(true);
    expect(toFinish({ status: "draft", photos: 3, supplierUrl: PRODUCT })).toBe(false);
    expect(toFinish({ status: "published", photos: 0, supplierUrl: PRODUCT })).toBe(false);
    expect(toFinish({ status: "draft", photos: 0, supplierUrl: "https://www.aliexpress.us/item/1005001.html" })).toBe(false);
    expect(toFinish({ status: "draft", photos: 0, supplierUrl: null })).toBe(false);
  });
});

describe("nothing goes live without a price", () => {
  afterEach(() => {
    db.photos = 1;
    db.price = 0;
    db.updated = false;
  });

  it("holds back a piece at 0 from going live, and nothing else", () => {
    expect(blocksPublish("published", 0)).toBe(true);
    expect(blocksPublish("published", null)).toBe(true);
    expect(blocksPublish("published", 4999)).toBe(false);
    expect(blocksPublish("draft", 0)).toBe(false);
    expect(blocksPublish("paused", 0)).toBe(false);
  });

  const publish = async () => {
    const { PATCH } = await import("@/app/api/admin/shop/listings/route");
    const body = JSON.stringify({ productId: "8f14e45f-ceea-467a-9575-6e7d9a9f1a11", status: "published" });
    return PATCH(new Request("http://localhost/api/admin/shop/listings", { method: "PATCH", body }));
  };

  it("refuses the shelf's switch for a piece at 0, photos or not", async () => {
    const res = await publish();
    expect(res.status).toBe(400);
    expect(((await res.json()) as { error: string }).error).toBe(NO_PRICE_TO_PUBLISH);
    expect(db.updated).toBe(false);
  });

  it("lets a priced piece with a photo go live", async () => {
    db.price = 4999;
    const res = await publish();
    expect(res.status).toBe(200);
    expect(db.updated).toBe(true);
  });
});
