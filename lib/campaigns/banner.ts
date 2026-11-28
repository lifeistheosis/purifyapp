import { PRAYER_ICONS } from "@/lib/prayers/icons";

/**
 * A campaign's own picture, chosen by its creator (2.0; his word, 2026-11-28:
 * "allow me to edit my prayer campaign whenever i open it on pc and mobile.
 * allow me to change the photos and banner"). Until it is chosen a campaign
 * wears its kind's icon (./words.ts, campaignIcon); the creator may give it
 * any icon of the prayer book's own (lib/prayers/icons.ts, all public domain),
 * and nothing they upload: their own photographs wait for the pictures'
 * locks (./parts.ts, ./pictureCheck.ts).
 *
 * It is kept in the campaign's image_url, the column July's one picture was
 * kept in, as "icon:" and the icon's name. Only that shape is ever read back
 * as a choice: a July row's address names a file nobody checked, and is no
 * picture of the campaign's.
 */
export const BANNER_ICON = "icon:";

/** The icons a creator may give their campaign. */
export const BANNER_ICONS: readonly string[] = Object.keys(PRAYER_ICONS);

/** The icon a stored picture names, or null for none or for anything else. */
export function bannerOf(stored: unknown): string | null {
  if (typeof stored !== "string" || !stored.startsWith(BANNER_ICON)) return null;
  const slug = stored.slice(BANNER_ICON.length);
  return BANNER_ICONS.includes(slug) ? slug : null;
}

/** What the row keeps for a chosen icon, or null to wear its kind's again. */
export function storedBanner(slug: string | null): string | null {
  return slug && BANNER_ICONS.includes(slug) ? `${BANNER_ICON}${slug}` : null;
}
