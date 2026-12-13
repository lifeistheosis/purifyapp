import { afterEach, describe, expect, it, vi } from "vitest";

import { parseListing, temuProductPage, temuServerRead } from "../importListing";

vi.mock("@/lib/admin/access", () => ({ getAdminUser: vi.fn(async () => ({ id: "admin" })) }));
vi.mock("@/lib/security/ratelimit", () => ({ rateLimited: vi.fn(async () => false) }));
vi.mock("@/lib/supabase/admin", () => ({ createAdminClient: vi.fn() }));

/**
 * His phone import of a Temu share link (2026-12-13, his screenshot: "update mobile parsing its not right"): the
 * server reads Temu when no extension can, and Temu answers a server with its page for search engines. A share
 * link's landing adds Temu's share preview as the picture, which came in as the cover.
 */
const PRODUCT = "https://www.temu.com/vintage-orthodox-cross-pendant-necklace-g-606428324580774.html";
const SHARE_CARD = "https://img.kwcdn.com/share/goods-card/606428324580774.jpg";
const SEARCH_PAGE = `<!doctype html><html><head>
<title>vintage orthodox cross pendant necklace men women silvery - Temu</title>
<meta property="og:title" content="vintage orthodox cross pendant necklace men women silvery - Temu">
<meta property="og:description" content="Find vintage orthodox cross pendant necklace for men and women silvery at Temu, part of our latest jewelry &amp; accessories.">
<meta property="og:site_name" content="temu">
<meta property="og:image" content="${SHARE_CARD}">
</head><body><img src="https://aimg.kwcdn.com/upload_aimg/temu/logo.png" alt="Temu"></body></html>`;

describe("what our server keeps of a Temu page it read itself", () => {
  it("keeps the name and drops Temu's own: the share preview, its search line, its name as the maker", () => {
    const read = parseListing(SEARCH_PAGE, PRODUCT);
    // What the reader finds on such a page, all of it Temu's furniture, not the product's.
    expect(read.images).toContain(SHARE_CARD);
    expect(read.description).toMatch(/^Find /);
    expect(read.brand).toBe("temu");
    const kept = temuServerRead(read);
    expect(kept.title).toMatch(/orthodox cross pendant necklace/);
    expect(kept.images).toEqual([]);
    expect(kept.videos).toEqual([]);
    expect(kept.description).toBeNull();
    expect(kept.brand).toBeNull();
    expect(kept.priceCents).toBeNull();
  });

  it("knows a product's own page from Temu's other pages", () => {
    expect(temuProductPage(PRODUCT)).toBe(true);
    expect(temuProductPage(`${PRODUCT}?refer_share_channel=copy_link`)).toBe(true);
    expect(temuProductPage("https://www.temu.com/goods.html?goods_id=606428324580774")).toBe(true);
    expect(temuProductPage("https://www.temu.com/")).toBe(false);
    expect(temuProductPage("https://www.temu.com/support-center.html?x=1")).toBe(false);
    expect(temuProductPage("https://www.temu.com/goods.html")).toBe(false);
    expect(temuProductPage("not a link")).toBe(false);
  });
});

describe("the import route on a Temu share link, as a phone sends it", () => {
  afterEach(() => vi.unstubAllGlobals());

  /** share.temu.com answers 307 to where the link points; the product page answers with the given HTML. */
  function temuAnswers(landing: string, html: string) {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        const at = String(input);
        if (at.startsWith("https://share.temu.com/")) return new Response(null, { status: 307, headers: { location: landing } });
        return new Response(html, { status: 200, headers: { "content-type": "text/html" } });
      }),
    );
  }
  const importLink = async (url: string) => {
    const { POST } = await import("@/app/api/admin/shop/import/route");
    const res = await POST(new Request("http://localhost/api/admin/shop/import", { method: "POST", body: JSON.stringify({ url }) }));
    return (await res.json()) as {
      ok: boolean;
      message?: string;
      supplierHost?: string;
      listing?: { title: string | null; images: string[]; description: string | null; brand: string | null };
    };
  };

  it("brings the name and Temu as the shop, and no picture that is not the product's", async () => {
    temuAnswers(`${PRODUCT}?refer_share_channel=copy_link`, SEARCH_PAGE);
    const got = await importLink("https://share.temu.com/TestShareCode");
    expect(got.ok).toBe(true);
    expect(got.supplierHost).toBe("temu.com");
    expect(got.listing?.title).toMatch(/orthodox cross pendant necklace/);
    expect(got.listing?.images).toEqual([]);
    expect(got.listing?.description).toBeNull();
    expect(got.listing?.brand).toBeNull();
  });

  it("says so when the link lands on Temu's home page, as a link that has run out does", async () => {
    temuAnswers("https://www.temu.com/", "<html><head><title>Temu | Explore the Latest Clothing, Beauty, Home</title></head></html>");
    const got = await importLink("https://share.temu.com/OldShareCode");
    expect(got.ok).toBe(false);
    expect(got.message).toMatch(/did not open a product/);
  });

  it("leaves every other shop's picture as it was", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        new Response(`<html><head><meta property="og:title" content="Wall cross"><meta property="og:image" content="https://shop.example.com/cross.jpg"></head></html>`, {
          status: 200,
          headers: { "content-type": "text/html" },
        }),
      ),
    );
    const got = await importLink("https://shop.example.com/products-page/wall-cross");
    expect(got.ok).toBe(true);
    expect(got.listing?.images).toEqual(["https://shop.example.com/cross.jpg"]);
  });
});
