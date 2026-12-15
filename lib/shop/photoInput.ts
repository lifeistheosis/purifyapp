import { SUPPLIER_IMAGE_HOSTS } from "@/lib/shop/imageRights";

/**
 * The product photo editor's arithmetic (components/admin/ProductMediaManager.tsx; his word, 2026-12-15: "allow
 * me to easily paste in photos or drag in photos (multiple if available) and a simple reorganize image system and
 * a easy photo as a cover"), apart from the browser so it can be tested on its own.
 */

/** The photo types the upload takes: SHOP_MEDIA_TYPES in lib/shop/shopMedia.ts (server-only), held equal by a test. */
export const PHOTO_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/avif"] as const;

/** The upload's size cap: SHOP_MEDIA_MAX_INPUT_BYTES in lib/shop/shopMedia.ts, held equal by a test. */
export const PHOTO_MAX_BYTES = 25 * 1024 * 1024;

const PHOTO_EXTENSION = /\.(jpe?g|png|webp|avif)$/i;

/**
 * The files among those pasted, dropped or picked that the upload takes, in their order, and the names of the
 * rest (a PDF, a HEIC from a Mac, a photo over the cap), so the editor can say what it left out.
 */
export function photoFiles<F extends { name: string; type: string; size: number }>(
  files: ArrayLike<F>,
): { photos: F[]; refused: string[] } {
  const photos: F[] = [];
  const refused: string[] = [];
  for (let i = 0; i < files.length; i++) {
    const f = files[i]!;
    const type = f.type.split(";")[0]!.trim().toLowerCase();
    const ok = (PHOTO_TYPES as readonly string[]).includes(type) && f.size > 0 && f.size <= PHOTO_MAX_BYTES;
    if (ok) photos.push(f);
    else refused.push(f.name || "a pasted file");
  }
  return { photos, refused };
}

/**
 * A pasted or dropped link that is a photo: one http(s) address, and of a photo file or on a seller's photo
 * server (lib/shop/imageRights.ts). Anything else (a sentence, two links, a product page) is not a photo, and a
 * paste of it is left alone.
 */
export function photoLink(text: string): string | null {
  const t = text.trim();
  if (!t || /\s/.test(t)) return null;
  let u: URL;
  try {
    u = new URL(t);
  } catch {
    return null;
  }
  if (u.protocol !== "https:" && u.protocol !== "http:") return null;
  const onSeller = SUPPLIER_IMAGE_HOSTS.some((h) => u.hostname === h || u.hostname.endsWith(`.${h}`));
  return PHOTO_EXTENSION.test(u.pathname) || onSeller ? u.href : null;
}

/** The list with the item at `from` put at `to`, the rest in their order. Out of range, the list as it was. */
export function moveItem<T>(list: readonly T[], from: number, to: number): T[] {
  const out = [...list];
  if (from < 0 || from >= out.length || to < 0 || to >= out.length || from === to) return out;
  const [item] = out.splice(from, 1);
  out.splice(to, 0, item as T);
  return out;
}

/** A key for each photo while it stays: its address, and a count after it when the same address is there twice. */
export function photoKeys(urls: readonly string[]): string[] {
  const seen = new Map<string, number>();
  return urls.map((u) => {
    const n = (seen.get(u) ?? 0) + 1;
    seen.set(u, n);
    return n === 1 ? u : `${u}#${n}`;
  });
}
