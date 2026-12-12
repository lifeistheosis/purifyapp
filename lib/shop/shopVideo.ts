/**
 * A listing's video, kept in our own storage (docs/plans/v2.1/listing-video.md).
 *
 * His word, 2026-12-12: "the second system is to also import the video that's included in the listing.
 * And yes, we will be including videos, if applicable, to the listings."
 *
 * Its own bucket: the photos' bucket takes pictures alone (lib/shop/shopMedia.ts, allowedMimeTypes), and
 * a video is a file of another size. 25 MB at most: a product clip runs a few seconds, and the page loads it
 * only when a reader taps play, so a view costs nothing until then.
 *
 * The shop shows only a video it holds. A seller's address can vanish or be blocked at any time, so
 * nothing but our own storage is ever saved as a product's video (isOurVideo, app/api/admin/shop/products).
 */

import type { SupabaseClient } from "@supabase/supabase-js";

import { shopMediaStem, type StoreResult } from "./shopMedia";

export const SHOP_VIDEO_BUCKET = "shop-video";
export const SHOP_VIDEO_MAX_BYTES = 25 * 1024 * 1024;
export const SHOP_VIDEO_TYPES: Record<string, string> = { "video/mp4": "mp4", "video/webm": "webm", "video/quicktime": "mov" };

/** The file's kind by the type the server gave, or by its own name when the server said only "bytes". */
export function shopVideoExtension(contentType: string, name: string): string | null {
  const type = contentType.split(";")[0].trim().toLowerCase();
  if (SHOP_VIDEO_TYPES[type]) return SHOP_VIDEO_TYPES[type];
  if (type === "" || type === "application/octet-stream" || type === "binary/octet-stream") {
    const m = /\.(mp4|webm|mov)$/i.exec(name);
    return m ? m[1].toLowerCase() : null;
  }
  return null;
}

/** Whether a video is one of ours: https, on our storage's host, in the videos' bucket. */
export function isOurVideo(url: string, supabaseUrl: string | undefined): boolean {
  if (!supabaseUrl) return false;
  try {
    const base = new URL(supabaseUrl);
    const u = new URL(url);
    return u.protocol === "https:" && u.host === base.host && u.pathname.startsWith(`/storage/v1/object/public/${SHOP_VIDEO_BUCKET}/`);
  } catch {
    return false;
  }
}

export async function storeShopVideo(admin: SupabaseClient, bytes: ArrayBuffer, contentType: string, name: string): Promise<StoreResult> {
  const extension = shopVideoExtension(contentType, name);
  if (!extension) return { error: "Use an MP4, WebM or MOV video." };
  if (bytes.byteLength === 0 || bytes.byteLength > SHOP_VIDEO_MAX_BYTES) return { error: "A video must be between 1 byte and 25 MB." };
  const mime = Object.keys(SHOP_VIDEO_TYPES).find((t) => SHOP_VIDEO_TYPES[t] === extension) ?? "video/mp4";

  const { error: bucketError } = await admin.storage.createBucket(SHOP_VIDEO_BUCKET, {
    public: true,
    fileSizeLimit: SHOP_VIDEO_MAX_BYTES,
    allowedMimeTypes: Object.keys(SHOP_VIDEO_TYPES),
  });
  if (bucketError && !/already exists/i.test(bucketError.message)) return { error: bucketError.message };

  const path = `products/${Date.now()}-${Math.random().toString(36).slice(2, 7)}-${shopMediaStem(name)}.${extension}`;
  const { error: uploadError } = await admin.storage.from(SHOP_VIDEO_BUCKET).upload(path, bytes, { contentType: mime, upsert: false });
  if (uploadError) return { error: uploadError.message };

  const { data } = admin.storage.from(SHOP_VIDEO_BUCKET).getPublicUrl(path);
  return { url: data.publicUrl };
}
