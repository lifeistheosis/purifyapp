import { isCarried } from "@/lib/media/carried";
import { SITE_URL } from "@/lib/site";

import type { HistoryEventMeta } from "./events";
import { HISTORY_MEDIA_PREVIEW } from "./mediaPreviews";

/**
 * An event's picture, and where it is loaded from (1.7).
 *
 * The owner wants photos for History (note 20 of 2026-10-16), one for every
 * event and free for every reader. The apps' bundle is at its 85 MB packed
 * ceiling, so the pictures live on the website alone, under /history/media/,
 * the way the chants and the read-aloud covers do (lib/media/streamed.ts lists
 * every such folder): the native build sets the folder aside
 * (scripts/native-build.mjs), the website lets the apps' origins read it
 * (next.config.ts), and the apps ask SITE_URL for it. With no signal the
 * picture is simply absent and the account stands alone
 * (components/history/EventPlate.tsx).
 *
 * The folder is public/history/media/. A replaced picture gets a new name
 * (nicaea.v2.jpg): the website lets the apps keep a picture for a day.
 *
 * Each JPEG has an AVIF beside it, about 40% lighter, which a plate offers
 * first, and a preview 24px wide that the plate draws blurred until the
 * picture has arrived whole (1.7.2: the owner saw the pictures load
 * "spiratically", a band at a time). Both are made by
 * scripts/history-media.mjs; run it after adding or replacing a picture.
 */
export const HISTORY_MEDIA_ROOT = "/history/media/";

/** What a plate draws: the picture's address, its shape and pixels, and its credit. */
export type EventPicture = {
  src: string;
  /** The same picture as AVIF, offered first; the JPEG is the rest's. */
  avif?: string;
  /** The picture 24px wide, as a data address, drawn blurred while it loads. */
  preview?: string;
  shape: "wide" | "whole";
  width: number;
  height: number;
  focus?: string;
  alt: string;
  /** "work · artist · licence", printed inside the plate's foot. */
  credit: string;
  /** The date line of the step this picture shows, where it shows one (lib/history/events.ts, media.gallery). */
  step?: string;
  /** How near each part of it is (bright is near), for the journey's Plus look, where DEPTH_MAPS has one: the website's file, which the apps ask the website for as they ask for the picture. */
  depth?: string;
};

/**
 * The pictures given their depth for the Plus look of the Step by step journey
 * (docs/plans/v2.0/history-journey.md): as the reader scrolls through a step,
 * its picture moves as a scene, the near parts a little more than the far.
 * scripts/history/depth_maps.py writes each one's map beside it
 * (<name>.depth.webp), in public/history/media, which the apps do not carry:
 * from 2.1 they ask the website for it, as for the picture (historyMediaSrc),
 * under the same headers that let a page draw it (next.config.ts).
 * Paintings and photographs that show a scene in depth; a flat map and a
 * church's fresco are not here, and stay still.
 */
export const DEPTH_MAPS: ReadonlySet<string> = new Set([
  "/history/media/fall-of-constantinople-bellini.v1.jpg",
  "/history/media/fall-of-constantinople-rumeli-hisar.v1.jpg",
  "/history/media/fall-of-constantinople-zonaro-gun.v1.jpg",
  "/history/media/fall-of-constantinople-land-walls.v1.jpg",
  "/history/media/fall-of-constantinople-tavernier.v1.jpg",
  "/history/media/fall-of-constantinople-zografos.v1.jpg",
]);

/** A picture's depth map, beside it. */
export const depthOf = (path: string) => path.replace(/\.jpg$/, ".depth.webp");

/**
 * The width of a whole picture's frame (components/history/EventPlate.tsx),
 * the same before the picture arrives as after (1.7.1): the column's, the
 * picture's own, or the width that holds its height to min(58svh, 440px),
 * whichever is least. The picture fills it at its own proportions, so nothing
 * under the plate moves when it comes. Before, the frame waited for the
 * picture to learn its size: a line 24px tall, then 464px. An iPad keeps no
 * place when a page grows above it (WebKit has no scroll anchoring), so a part
 * of the account tapped to in that moment fell 440px down the screen.
 */
export function wholePlateWidth(picture: { width: number; height: number }, tallest = "min(58svh, 440px)"): string {
  return `min(100%, ${picture.width}px, calc(${tallest} * ${picture.width} / ${picture.height}))`;
}

/**
 * The address to load, decided by the build on the server: the website's own
 * file on the website, the website's address in the apps (`native` is
 * IS_STATIC_EXPORT, which only a server file can read). Deciding it at build
 * time writes the same address into the page and its payload, so nothing
 * changes between the first paint and hydration. On the client, where the
 * device is known, lib/media/streamed.ts's streamedUrl gives the same answer;
 * lib/history/__tests__/media.test.ts holds the two together.
 */
export function historyMediaSrc(path: string, native: boolean): string {
  // A picture the apps carry (the seven Ecumenical Councils' AVIFs, lib/media/carried.ts) is the bundle's own.
  return native && path.startsWith(HISTORY_MEDIA_ROOT) && !isCarried(path) ? `${SITE_URL}${path}` : path;
}

/** The AVIF beside a JPEG, and the preview of it, when scripts/history-media.mjs has made them. */
function lighter(path: string, native: boolean): Pick<EventPicture, "avif" | "preview"> {
  const preview = HISTORY_MEDIA_PREVIEW[path];
  if (!preview || !path.endsWith(".jpg")) return {};
  return { avif: historyMediaSrc(path.replace(/.jpg$/, ".avif"), native), preview };
}

/** The credit line every picture carries, in the form the plates print. */
export function creditLine(m: { work: string; artist: string; license: string }): string {
  return `${m.work} · ${m.artist} · ${m.license}`;
}

/**
 * Who made a picture and its standing, from its credit line: its last two
 * parts. The journey's stage prints this under a picture it sets beside its
 * place (components/history/EventJourney.tsx), where the whole line would be
 * cut short; the whole line stays on the picture's own plate in the gallery.
 * lib/history/__tests__/journey.test.ts holds it to every picture's artist and
 * licence, so a work's title with the separator in it cannot pass unseen.
 */
export function creditByline(credit: string): string {
  return credit.split(" · ").slice(-2).join(" · ");
}

/** The event's one picture as a plate draws it, or null when it has none. */
export function eventPicture(meta: Pick<HistoryEventMeta, "media">, native: boolean): EventPicture | null {
  const m = meta.media;
  if (!m) return null;
  return {
    src: historyMediaSrc(m.hero, native),
    ...lighter(m.hero, native),
    shape: m.shape,
    width: m.width,
    height: m.height,
    ...(m.focus ? { focus: m.focus } : {}),
    alt: m.alt,
    credit: creditLine(m),
  };
}

/** The event's further pictures (Immersive History, Plus), each shown whole. */
export function eventGallery(meta: HistoryEventMeta, native: boolean): EventPicture[] {
  return (meta.media?.gallery ?? []).map((g) => ({
    src: historyMediaSrc(g.src, native),
    ...lighter(g.src, native),
    shape: "whole",
    width: g.width,
    height: g.height,
    alt: g.alt,
    credit: creditLine(g),
    ...(g.step ? { step: g.step } : {}),
    ...(DEPTH_MAPS.has(g.src) ? { depth: historyMediaSrc(depthOf(g.src), native) } : {}),
  }));
}
