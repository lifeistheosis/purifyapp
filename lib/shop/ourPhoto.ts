/**
 * Whether a photo is one of ours, in our own storage's photos bucket: the editors offer Remove background only on
 * such a photo (components/admin/ProductMediaManager.tsx, the import card), since cutting a seller's photo would
 * copy it in without the import's rights claim (lib/shop/cutter.ts makes the cut). Free of the server's own modules, so a browser
 * can ask too. The bucket is lib/shop/shopMedia.ts's SHOP_MEDIA_BUCKET; a test holds the two the same.
 */
export const OUR_PHOTOS_BUCKET = "shop-media";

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
    const prefix = `/storage/v1/object/public/${OUR_PHOTOS_BUCKET}/`;
    if (!u.pathname.startsWith(prefix)) return null;
    const path = decodeURIComponent(u.pathname.slice(prefix.length));
    if (!/^products\/[A-Za-z0-9._-]+$/.test(path) || path.includes("..")) return null;
    return path;
  } catch {
    return null;
  }
}
