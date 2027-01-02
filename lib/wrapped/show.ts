// The pictures a story may show, fetched before it begins (N85): who the day belonged to, the patron, the Nativity. Each is
// an icon as the app shows it elsewhere, whole. The wall is laid round it, so how large it is has to be known first. What
// cannot be had in time is left out, and the story is told without it.

import { avifFor } from "@/lib/media/streamed";
import { largeOf } from "@/lib/share/largePictures";
import { FEAST_PICTURES } from "@/lib/today/firstScreen";
import { saintPicture } from "@/lib/today/saintFaces";
import type { Pictures, Shown } from "./story";
import type { ReaderYear, SaintSeen } from "./year";

const WAIT_MS = 4000;

const load = (src: string): Promise<Shown> =>
  new Promise((done, fail) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => done({ src, w: img.naturalWidth, h: img.naturalHeight });
    img.onerror = () => fail(new Error(src));
    img.src = src;
  });

/** The first of these addresses that answers, in this order. */
async function first(addresses: readonly (string | null | undefined)[]): Promise<Shown | undefined> {
  for (const src of addresses) {
    const got = src ? await load(src).catch(() => null) : null;
    if (got) return got;
  }
  return undefined;
}

/** A saint's picture, the largest first, and last the small one the app carries itself. */
export function addressesOf({ slug, icon }: SaintSeen, native: boolean): (string | null)[] {
  const picture = slug ? saintPicture({ slug, iconUrl: icon ?? undefined }, native) : null;
  if (!picture || picture.kind === "icon") return [icon];
  const large = largeOf(picture.src, native);
  return [large && avifFor(large, native), large, picture.avif, picture.src, icon];
}

const SMALL = "/saints/icons/";

/** What a film shows of a saint: the icon the app carries itself, where that may leave the phone (./film/leaves.ts). */
async function leavingOf({ icon }: SaintSeen, mayLeave: readonly string[]): Promise<Shown | undefined> {
  return icon?.startsWith(SMALL) && mayLeave.includes(icon.slice(SMALL.length)) ? load(icon).catch(() => undefined) : undefined;
}

export async function picturesOf(year: ReaderYear | null, native: boolean, mayLeave: readonly string[]): Promise<Pictures> {
  if (!year) return {};
  const wanted: Record<keyof Pictures, (string | null)[] | null> = {
    came: year.came?.saint && !year.came.feast ? addressesOf(year.came.saint, native) : null,
    patron: year.patron ? addressesOf(year.patron, native) : null,
    nativity: year.feasts.includes("nativity-of-christ") ? [FEAST_PICTURES["nativity-of-christ"].src] : null,
  };
  const late = new Promise<undefined>((done) => setTimeout(() => done(undefined), WAIT_MS));
  const out: Pictures = {};
  await Promise.all(
    (Object.keys(wanted) as (keyof Pictures)[]).map(async (key) => {
      const addresses = wanted[key];
      if (!addresses) return;
      const got = (await Promise.race([first(addresses), late])) ?? (await first(addresses.slice(-1)).catch(() => undefined));
      if (!got) return;
      // The Nativity is a painting of the Royal Collection's, free, and on record (docs/licensing/SHOP_MEDIA.md).
      const leaves = key === "nativity" ? got : await leavingOf(key === "patron" ? year.patron! : year.came!.saint!, mayLeave);
      out[key] = { ...got, leaves };
    }),
  );
  return out;
}
