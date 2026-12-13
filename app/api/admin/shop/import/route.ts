import { NextResponse } from "next/server";
import { z } from "zod";

import { getAdminUser } from "@/lib/admin/access";
import { safeOutboundUrl } from "@/lib/security/outboundUrl";
import { SHOP_VIDEO_MAX_BYTES, storeShopVideo } from "@/lib/shop/shopVideo";
import { rateLimited } from "@/lib/security/ratelimit";
import {
  challengeIn,
  parseListing,
  parseShopifyProduct,
  shopifyProductJsonUrl,
  slugify,
  temuProductPage,
  temuServerRead,
  type ParsedListing,
} from "@/lib/shop/importListing";
import { shopDomain } from "@/lib/shop/importAuto";
import { SHOP_MEDIA_MAX_INPUT_BYTES, storeShopImage } from "@/lib/shop/shopMedia";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Turn a distributor's product link into a draft listing.
 *
 * Paste a link in the Shop tab, this fetches the page, reads the listing out of
 * it (lib/shop/importListing.ts does the reading), pulls the pictures into our
 * own bucket, and hands back a draft. NOTHING IS SAVED HERE. The draft opens in
 * the product editor and the owner presses Save, so an import can never quietly
 * publish a listing or overwrite one.
 *
 * WHEN THE SHOP BLOCKS US. Some distributors sit behind Cloudflare or a
 * CAPTCHA, and a server fetch from Render gets the challenge page rather than
 * the product. That is not solvable from here, and solving it from here is not
 * something this repo does. The route says what is in the way and the panel
 * offers the way through: the owner opens the page in his own browser where he
 * is already a human with a session, saves or copies the page source, and
 * pastes it in. The same parser then runs on the pasted HTML, so the import
 * finishes identically. `html` in the body is that path.
 *
 * THE FETCH IS NARROW ON PURPOSE. Admin-gated, rate limited, http(s) only,
 * public hosts only (no localhost, no private ranges, no odd ports), one
 * redirect chain, 12 seconds, 3MB of HTML, 6 images at 8MB each. A URL a user
 * hands a server is a request the server makes on their behalf, and this one is
 * pointed at the open internet, never inward.
 */

export const runtime = "nodejs";

const BROWSER_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36";
const PAGE_TIMEOUT_MS = 12_000;
const IMAGE_TIMEOUT_MS = 10_000;
const MAX_HTML_BYTES = 3 * 1024 * 1024;
// Every picture the reader keeps (fifteen at most), four at a time so a full gallery stays quick.
const MAX_IMAGES_INGESTED = 15;
const INGEST_AT_ONCE = 4;
const VIDEO_TIMEOUT_MS = 30_000;
const MAX_REDIRECTS = 3;

const bodySchema = z.object({
  url: z.string().min(4).max(2000),
  /** Page source the owner pasted after clearing a challenge himself. */
  html: z.string().max(4_000_000).optional(),
  /**
   * Copy the pictures into our own bucket. OFF BY DEFAULT, and the default is
   * the whole point. lib/shop/imageRights.ts hides any listing whose primary
   * photo still sits on a supplier's CDN, because that photo is the supplier's
   * copyright and not ours. That gate reads the URL's host, so downloading a
   * supplier photo into our bucket would walk a listing straight past it while
   * changing nothing about who owns the picture. Copying is therefore a claim
   * the owner makes deliberately, and the panel ties it to the sourcing row's
   * resaleRightsConfirmed flag.
   */
  withImages: z.boolean().default(false),
  /**
   * A listing already read in his own browser: the extension hands the page to the admin page, where the
   * same reader (lib/shop/importListing.ts) runs on it, and only the product's fields come here. The page
   * itself, with whatever it holds about his account at the shop, never reaches this server (his yes,
   * 2026-12-12, docs/plans/v2.1/import-next.md). Its addresses are checked like any page's.
   */
  listing: z
    .object({
      title: z.string().max(1000).nullable(),
      description: z.string().max(20_000).nullable(),
      priceCents: z.number().int().min(0).max(100_000_000).nullable(),
      currency: z.string().max(8).nullable(),
      sku: z.string().max(200).nullable(),
      brand: z.string().max(200).nullable(),
      availability: z.string().max(200).nullable(),
      material: z.string().max(500).nullable(),
      dimensions: z.string().max(500).nullable(),
      images: z.array(z.string().max(2000)).max(40),
      videos: z.array(z.string().max(2000)).max(5),
      canonicalUrl: z.string().max(2000).nullable(),
      source: z.enum(["json-ld", "shopify", "microdata", "meta", "html", "none"]),
      warnings: z.array(z.string().max(500)).max(20),
    })
    .optional(),
});

/**
 * A fetch that follows a redirect only after checking where it goes: every hop must be an address on the
 * open internet (lib/security/outboundUrl.ts), never inward. A seller's page names its own picture
 * addresses, and a redirect can point anywhere, so no hop is followed unchecked.
 */
async function fetchChecked(
  url: string,
  accept: string,
  timeoutMs: number,
): Promise<{ res: Response; finalUrl: string } | { error: string }> {
  let at = url;
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const checked = safeOutboundUrl(at);
    if ("error" in checked) return { error: checked.error };
    const res = await fetch(checked.url, {
      redirect: "manual",
      signal: AbortSignal.timeout(timeoutMs),
      headers: { "user-agent": BROWSER_UA, accept, "accept-language": "en-US,en;q=0.9" },
    });
    const next = res.status >= 300 && res.status < 400 ? res.headers.get("location") : null;
    if (!next) return { res, finalUrl: checked.url.toString() };
    at = new URL(next, checked.url).toString();
  }
  return { error: "That address redirects too many times." };
}

async function fetchText(
  url: string,
  accept: string,
): Promise<{ text: string; status: number; finalUrl: string } | { error: string }> {
  try {
    const got = await fetchChecked(url, accept, PAGE_TIMEOUT_MS);
    if ("error" in got) return { error: got.error };
    const { res, finalUrl } = got;
    const length = Number(res.headers.get("content-length") ?? 0);
    if (length > MAX_HTML_BYTES) return { error: "That page is too big to read (over 3MB)." };
    const text = (await res.text()).slice(0, MAX_HTML_BYTES);
    return { text, status: res.status, finalUrl };
  } catch (e) {
    const msg = (e as Error).name === "TimeoutError" ? "The page took too long to answer." : "Could not reach that page.";
    return { error: msg };
  }
}

/** Pull the pictures into our own bucket so a listing cannot go blank when a
 *  distributor rotates a CDN path. Failures are reported, never fatal. */
async function ingestImages(
  urls: string[],
  warnings: string[],
): Promise<{ sourceUrl: string; url: string }[]> {
  const admin = createAdminClient();
  const wanted = urls.slice(0, MAX_IMAGES_INGESTED);
  const kept: ({ sourceUrl: string; url: string } | null)[] = new Array(wanted.length).fill(null);
  const one = async (sourceUrl: string, at: number) => {
    try {
      const got = await fetchChecked(sourceUrl, "image/*,*/*;q=0.8", IMAGE_TIMEOUT_MS);
      if ("error" in got) {
        warnings.push("A picture's address was refused, so it was left out.");
        return;
      }
      const { res } = got;
      if (!res.ok) {
        warnings.push(`A picture would not download (HTTP ${res.status}).`);
        return;
      }
      const type = res.headers.get("content-type") ?? "";
      const bytes = await readAtMost(res, SHOP_MEDIA_MAX_INPUT_BYTES);
      if (!bytes) {
        warnings.push("A picture is over 25 MB, so it was left out.");
        return;
      }
      const name = new URL(sourceUrl).pathname.split("/").pop() || "image";
      const stored = await storeShopImage(admin, bytes, type, name);
      if ("error" in stored) {
        warnings.push(`A picture was skipped: ${stored.error}`);
        return;
      }
      kept[at] = { sourceUrl, url: stored.url };
    } catch {
      warnings.push("A picture timed out while downloading.");
    }
  };
  for (let i = 0; i < wanted.length; i += INGEST_AT_ONCE) {
    await Promise.all(wanted.slice(i, i + INGEST_AT_ONCE).map((u, j) => one(u, i + j)));
  }
  // In the gallery's own order, whichever finished first.
  return kept.filter((k): k is { sourceUrl: string; url: string } => k !== null);
}

/**
 * A listing's video into our own storage (lib/shop/shopVideo.ts), on the same tick as the photos: the
 * seller lets resellers use them. Every hop is checked as the page's own link is (an address on the open
 * internet, never inward), and the file is read no further than 25 MB. Failures are said, never fatal.
 */
async function ingestVideo(sourceUrl: string, warnings: string[]): Promise<{ sourceUrl: string; url: string } | null> {
  let at = sourceUrl;
  try {
    let res: Response | null = null;
    for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
      const checked = safeOutboundUrl(at);
      if ("error" in checked) {
        warnings.push("The video's address was refused, so it was left out.");
        return null;
      }
      res = await fetch(checked.url, {
        redirect: "manual",
        signal: AbortSignal.timeout(VIDEO_TIMEOUT_MS),
        headers: { "user-agent": BROWSER_UA, accept: "video/*,*/*;q=0.8" },
      });
      const next = res.status >= 300 && res.status < 400 ? res.headers.get("location") : null;
      if (!next) break;
      at = new URL(next, checked.url).toString();
      res = null;
    }
    if (!res || !res.ok) {
      warnings.push(`The video would not download${res ? ` (HTTP ${res.status})` : ""}, so it was left out.`);
      return null;
    }
    const declared = Number(res.headers.get("content-length") ?? "0");
    if (declared > SHOP_VIDEO_MAX_BYTES) {
      warnings.push("The video is over 25 MB, so it was left out.");
      return null;
    }
    const bytes = await readAtMost(res, SHOP_VIDEO_MAX_BYTES);
    if (!bytes) {
      warnings.push("The video is over 25 MB, so it was left out.");
      return null;
    }
    const name = new URL(at).pathname.split("/").pop() || "video";
    const stored = await storeShopVideo(createAdminClient(), bytes, res.headers.get("content-type") ?? "", name);
    if ("error" in stored) {
      warnings.push(`The video was left out: ${stored.error}`);
      return null;
    }
    return { sourceUrl, url: stored.url };
  } catch {
    warnings.push("The video timed out while downloading, so it was left out.");
    return null;
  }
}

/** A response's body, or null once it passes the cap: a file is never held whole past it. */
async function readAtMost(res: Response, cap: number): Promise<ArrayBuffer | null> {
  if (!res.body) return null;
  const reader = res.body.getReader();
  const parts: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > cap) {
      await reader.cancel();
      return null;
    }
    parts.push(value);
  }
  const all = new Uint8Array(size);
  let at = 0;
  for (const p of parts) {
    all.set(p, at);
    at += p.byteLength;
  }
  return all.buffer;
}

export async function POST(req: Request) {
  const adminUser = await getAdminUser();
  if (!adminUser) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  if (await rateLimited(`shop-import:${adminUser.id}`, 60, 20)) {
    return NextResponse.json(
      { error: "That is a lot of imports in one minute. Give it a moment." },
      { status: 429 },
    );
  }

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }
  const parsed = bodySchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid request." },
      { status: 400 },
    );
  }

  const checked = safeOutboundUrl(parsed.data.url);
  if ("error" in checked) return NextResponse.json({ error: checked.error }, { status: 400 });
  const pageUrl = checked.url.toString();

  let listing: ParsedListing | null = null;
  let pastedUsed = false;
  // Where the link ended up (a share link redirects to the shop's own page); the shop is named from it.
  let landedAt = pageUrl;

  if (parsed.data.listing) {
    // Read in his own browser (the extension's hand-over): only the product's fields came, never the page.
    // Its addresses are held as the reader holds a page's: outward only, the videos https files.
    const given = parsed.data.listing;
    const outward = (u: string) => !("error" in safeOutboundUrl(u));
    listing = {
      ...given,
      images: given.images.filter(outward),
      videos: given.videos.filter((u) => /^https:\/\//i.test(u) && outward(u)),
      canonicalUrl: given.canonicalUrl && outward(given.canonicalUrl) ? given.canonicalUrl : null,
    };
  } else if (parsed.data.html && parsed.data.html.trim()) {
    // The owner's own browser did the fetching. Trust it over anything we
    // could get from here, challenge or no challenge.
    listing = parseListing(parsed.data.html, pageUrl);
    pastedUsed = true;
  } else {
    // Shopify hands over a clean product JSON at <url>.json. Worth one try
    // before parsing a page of markup.
    const jsonUrl = shopifyProductJsonUrl(pageUrl);
    if (jsonUrl) {
      const got = await fetchText(jsonUrl, "application/json");
      if (!("error" in got) && got.status === 200) {
        try {
          listing = parseShopifyProduct(JSON.parse(got.text), pageUrl);
        } catch {
          /* not Shopify after all, or a themed 200 that is really HTML */
        }
      }
    }

    if (!listing) {
      const got = await fetchText(pageUrl, "text/html,application/xhtml+xml");
      if ("error" in got) return NextResponse.json({ error: got.error }, { status: 502 });

      const challenge = challengeIn(got.text, got.status);
      if (challenge) {
        return NextResponse.json({
          ok: false,
          blocked: true,
          challenge,
          status: got.status,
          url: pageUrl,
          message: `That shop answered with ${challenge} instead of the product.`,
        });
      }
      if (got.status >= 400) {
        return NextResponse.json(
          { error: `The shop answered HTTP ${got.status}.` },
          { status: 502 },
        );
      }
      landedAt = got.finalUrl;
      listing = parseListing(got.text, got.finalUrl);
      // Temu shows a server only its page for search engines: the name is kept, the rest is Temu's own
      // (temuServerRead), and a link that lands anywhere but a product's page is said so.
      if (shopDomain(new URL(landedAt).hostname) === "temu.com") {
        if (!temuProductPage(landedAt)) {
          return NextResponse.json({
            ok: false,
            blocked: false,
            url: pageUrl,
            message: "That Temu link did not open a product. Copy the link again from the listing.",
          });
        }
        listing = temuServerRead(listing);
      }
    }
  }

  if (!listing || (!listing.title && listing.priceCents === null && listing.images.length === 0)) {
    return NextResponse.json({
      ok: false,
      blocked: false,
      url: pageUrl,
      message:
        "Nothing on that page looked like a product. Check the link points at one item, not a category.",
    });
  }

  const warnings = [...listing.warnings];
  if (pastedUsed) warnings.push("Read from the page source you pasted.");

  // TEMU'S ITEM ID IS NOT ON THE PAGE. The number its Share menu shows as the
  // Item ID never reaches a server: Temu answers a server's fetch with a
  // sign-in wall (checked 2026-09-18), and a page source pasted from a browser
  // carries the variant's sku_id as `sku`, which is a different number. Stored
  // as the Supplier SKU it was the wrong ID on every Temu import, so the field
  // is left empty and the note says where the right one lives.
  if (/(^|\.)temu\.com$/i.test(checked.url.hostname)) {
    warnings.push(
      listing.sku
        ? `Supplier SKU left empty: the ${listing.sku} on the page is Temu's variant id, not the Item ID. Copy the Item ID from Temu's Share menu.`
        : "Copy the Item ID from Temu's Share menu into Supplier SKU.",
    );
    listing = { ...listing, sku: null };
  }
  // The cost field is dollars. A distributor priced in pounds would otherwise
  // be stored as if 51.77 GBP were 51.77 USD and every margin after it would
  // be quietly wrong.
  if (listing.currency && listing.currency !== "USD") {
    warnings.push(
      `That shop prices in ${listing.currency}. The cost box is in dollars, so convert it before saving.`,
    );
  }

  const images =
    parsed.data.withImages && listing.images.length
      ? await ingestImages(listing.images, warnings)
      : [];
  // The video rides the photos' tick: copied only when the seller lets resellers use what it shows.
  const video = parsed.data.withImages && listing.videos.length ? await ingestVideo(listing.videos[0], warnings) : null;

  return NextResponse.json({
    ok: true,
    listing,
    images,
    video,
    slug: listing.title ? slugify(listing.title) : "",
    supplierHost: shopDomain(new URL(landedAt).hostname),
    supplierUrl: listing.canonicalUrl ?? pageUrl,
    warnings,
  });
}
