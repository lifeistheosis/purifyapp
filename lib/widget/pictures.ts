import { saintPictureCredit } from "@/lib/credits/saintPictures";
import { ICONS_URL_PREFIX, iconRightsFor } from "@/lib/saints/iconRights";
import { FEAST_PICTURES } from "@/lib/today/firstScreen";

/**
 * The pictures a home screen widget may show, each as the path the app's
 * bundle carries it at (Android reads its assets from public/). Only files the
 * app already has: a widget adds none (docs/WIDGETS.md, section 4).
 */

/** An icon and, where the file begins with an empty headroom (Today's first screen), how much of its height to leave out. */
export type WidgetPicture = { icon: string; from?: number };

/**
 * The icon a widget may draw: only a file whose rights are settled in
 * lib/saints/iconRights.ts. Otherwise null, and the widget draws the saint's
 * name alone. Never a picture whose licence asks that its maker be named
 * (lib/credits/saintPictures.ts): a widget opens nothing and has no room to
 * name them (the arbiter, 2026-11-11).
 */
export function saintIcon(iconUrl: string | undefined): string | null {
  if (!iconUrl?.startsWith(ICONS_URL_PREFIX) || !iconRightsFor(iconUrl) || saintPictureCredit(iconUrl)) return null;
  return `public${iconUrl}`;
}

/**
 * The two icons cut for Today's first screen carry a headroom that melts into
 * the board (docs/licensing/SHOP_MEDIA.md): 150 and 110 of 1310 rows, 250 and
 * 72 of 1450. A widget's frame begins where the board stands clear.
 */
const HEADROOM: Readonly<Record<string, number>> = { pascha: 0.18, dormition: 0.2 };

/** A great feast's icon, where the app has one (FEAST_PICTURES), by the feast's key in lib/shop/feasts.ts. */
export function feastIcon(key: string | undefined): WidgetPicture | null {
  const picture = key ? FEAST_PICTURES[key] : undefined;
  if (!key || !picture) return null;
  return { icon: `public${picture.src}`, ...(HEADROOM[key] ? { from: HEADROOM[key] } : {}) };
}
