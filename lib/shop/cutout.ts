import "server-only";

import { SHOP_MEDIA_BUCKET } from "@/lib/shop/shopMedia";

/**
 * Remove background, on the import card (his word, 2026-12-12: "there should be a button that automatically
 * removes the background for a certain picture ... the white one, would actually look better if the background
 * was removed", and his pick the same day: "paid service").
 *
 * The cut is made by Photoroom's Remove Background API: one photo in, a PNG with a clear background out. The
 * shop's gallery stands every photo in its vitrine with a shadow under it (components/shop/ProductGallery.tsx,
 * drop-shadow), and a shadow follows a cut-out's own edge, so a cut-out piece stands in the vitrine as the shop's
 * own pieces do (public/shop/media/*.png), where a photo on white stands as a white box.
 *
 * ONLY A PHOTO IN OUR OWN STORAGE IS CUT. A seller's photo comes into our storage only with the import's
 * "Copy the photos and video" tick, which is his claim that the seller lets resellers use them
 * (lib/shop/imageRights.ts). Cutting a photo still on the seller's server would copy it in without that claim.
 *
 * The key is PHOTOROOM_API_KEY, on the server only (Render). One that starts with sandbox_ is Photoroom's free
 * test key, whose cut-outs carry a watermark; the card says so. What it sends is a seller's product photo,
 * never anything about a reader.
 */

export const CUTOUT_ENDPOINT = "https://sdk.photoroom.com/v1/segment";
export const CUTOUT_KEY_ENV = "PHOTOROOM_API_KEY";
/** Photoroom takes up to 50 MB; ours are a few hundred KB (lib/shop/imageNormalize.ts), so this is a fence. */
export const CUTOUT_MAX_BYTES = 12 * 1024 * 1024;
const CUTOUT_TIMEOUT_MS = 45_000;

/**
 * The storage path of a photo in our own photos' bucket, or null for any other address: https, on our
 * storage's host, in the photos' bucket, under products/ where both writers put them (lib/shop/shopMedia.ts).
 */
export function ourPhotoPath(url: string, supabaseUrl: string | undefined): string | null {
  if (!supabaseUrl) return null;
  try {
    const base = new URL(supabaseUrl);
    const u = new URL(url);
    if (u.protocol !== "https:" || u.host !== base.host || u.search || u.hash) return null;
    const prefix = `/storage/v1/object/public/${SHOP_MEDIA_BUCKET}/`;
    if (!u.pathname.startsWith(prefix)) return null;
    const path = decodeURIComponent(u.pathname.slice(prefix.length));
    if (!/^products\/[A-Za-z0-9._-]+$/.test(path) || path.includes("..")) return null;
    return path;
  } catch {
    return null;
  }
}

export type Cutout = { bytes: ArrayBuffer; sandbox: boolean } | { error: string };

/** What Photoroom's answer means, in his words. */
function refusal(status: number): string {
  if (status === 402) return "The cut-out service is out of credit. Top it up in Photoroom.";
  if (status === 401 || status === 403) return "The cut-out key was refused. Check PHOTOROOM_API_KEY in Render.";
  if (status === 429) return "Too many cut-outs at once. Try again in a minute.";
  if (status === 400 || status === 413 || status === 415) return "The cut-out service could not read that photo.";
  return `The cut-out service did not answer (${status}). Try again.`;
}

/** Sends one photo to Photoroom and hands back the cut-out, a PNG with a clear background. */
export async function cutOut(
  bytes: ArrayBuffer,
  contentType: string,
  key: string,
  fetcher: typeof fetch = fetch,
): Promise<Cutout> {
  if (!key) return { error: "The cut-out service is not set up yet. Add PHOTOROOM_API_KEY in Render." };
  if (bytes.byteLength === 0 || bytes.byteLength > CUTOUT_MAX_BYTES) return { error: "That photo is too big to cut out." };
  const form = new FormData();
  form.append("image_file", new Blob([bytes], { type: contentType || "image/jpeg" }), "photo");
  // A PNG keeps the clear background; the frame stays the photo's own (no crop), so the piece sits where it sat.
  form.append("format", "png");
  let res: Response;
  try {
    res = await fetcher(CUTOUT_ENDPOINT, {
      method: "POST",
      headers: { "x-api-key": key },
      body: form,
      signal: AbortSignal.timeout(CUTOUT_TIMEOUT_MS),
    });
  } catch (e) {
    return { error: (e as Error).name === "TimeoutError" ? "The cut-out took too long. Try again." : "Could not reach the cut-out service." };
  }
  if (!res.ok) return { error: refusal(res.status) };
  const type = (res.headers.get("content-type") ?? "").split(";")[0]?.trim().toLowerCase();
  if (type !== "image/png") return { error: "The cut-out service answered with something that is not a picture." };
  const out = await res.arrayBuffer();
  if (out.byteLength === 0) return { error: "The cut-out came back empty. Try again." };
  return { bytes: out, sandbox: key.startsWith("sandbox_") };
}
