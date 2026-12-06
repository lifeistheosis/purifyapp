import { streamedUrl } from "@/lib/media/streamed";
import { SITE_URL } from "@/lib/site";
import { LARGE_PICTURES } from "./largePictures.generated";

/**
 * The same picture at more of its pixels, for the pictures readers share (2.0; his word, 2026-12-06, on
 * shared pictures that looked about 720p: "make the fix and ensure every single option and whole system
 * pumps out high quality photos to share").
 *
 * A shared picture is 1080 wide and up to 1920 tall (verseCard.ts, PICTURE_WIDTH), and what it draws was
 * made for smaller places: a Father's cover is 600 by 750, the Trinity's tile 1114 by 870, a carried icon
 * 420 tall. The renderer never draws one past MAX_ENLARGE; where the website keeps the same view cut again
 * at more of its pixels (scripts/share-pictures.mjs: a cover cut again from its original, or a saint's page
 * picture, which his cover is made from), the renderer asks for that first and the picture fills its place
 * sharp. Every point measured on the small picture (a face, a seal) holds on the large one, since it is the
 * same view: the script checks each copy against its picture before it is listed.
 *
 * Given the address a picture is drawn from (the website's in the apps, or the page's own), the address of
 * its larger copy, asked of the website in the apps (the copies are never carried, so the apps grow by
 * nothing); null where there is none.
 */
export function largeOf(src: string, native?: boolean): string | null {
  const own = src.startsWith(SITE_URL) ? src.slice(SITE_URL.length) : src;
  const large = LARGE_PICTURES[own.split(/[?#]/)[0]];
  return large ? streamedUrl(large, native) : null;
}
