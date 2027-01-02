// What the pages of a Church's line show of a man, and of the line itself, read from the lists and from what is told of him
// (lib/history/men.ts), as plain data. Server only: the website draws a man's page from it there, and the apps carry one file of
// it for each Church (app/history-data/) and draw it on the phone.

import { IS_STATIC_EXPORT } from "@/lib/platform/buildTarget";

import { churchHref, CHURCHES, type Church } from "./churches";
import { eventBySlug } from "./events";
import { smallCut } from "./ages";
import { iconOf } from "./linePictures";
import { firstOf, nearHim, sourcesOf } from "./lines";
import { whole } from "./lineWords";
import type { DoorView, ManView, NearView, Years } from "./man";
import { historyMediaSrc } from "./media";
import { isWritten, MEN } from "./men";
import type { Bishop } from "./succession";
import { TILE_PREVIEW } from "./tilePreviews";

const churchOf = (b: Bishop) => CHURCHES.find((c) => c.id === b.see)!;

/** "St." before a name the list marks with its cross. */
export const shownName = (b: Bishop) => whole(b.saint ? `St. ${b.name}` : b.name);

/**
 * A man's own page: among the saints where the app has it there (Paul IV, whom the list does not mark), or in History. The apps
 * carry a page of its own for each man whose life is written, and for every other one page that reads him from the bundle
 * (components/history/line/ManFromQuery.tsx): a thousand pages more would not fit in them.
 */
export const doorOf = (b: Bishop) =>
  b.page ? `/saints/${b.page}` : IS_STATIC_EXPORT && !isWritten(b.see, b.id) ? `${churchHref(b.see)}/man?who=${b.id}` : `${churchHref(b.see)}/${b.id}`;

/** A Church's one line: the first of its bishops, and the last. */
export const ledeOf = (c: Church) => ({ first: firstOf(c), last: c.last?.name ?? c.today!, until: c.last?.year });

/** The door to his Church's line, in the words the line's own page opens with. */
export function doorView(b: Bishop): DoorView {
  const c = churchOf(b);
  return { id: c.id, name: c.name, ...(c.land ? { land: true } : {}), ...ledeOf(c) };
}

const years = (b: Bishop): Years => ({ served: b.served, ...(b.within ? { within: b.within } : {}), ...(b.today ? { since: b.start } : {}) });

const near = (b: Bishop | undefined): NearView | undefined => {
  if (!b) return undefined;
  const icon = iconOf(b);
  return { name: shownName(b), href: doorOf(b), ...years(b), ...(icon ? { icon } : {}) };
};

export function manView(b: Bishop): ManView {
  const told = MEN[b.see]?.[b.id];
  const { before, after } = nearHim(b);
  return {
    id: b.id,
    name: b.name,
    ...years(b),
    tradition: b.traditional,
    ...(told?.judged ? { judged: told.judged } : {}),
    facts: (told?.facts ?? []).map(({ event, ...fact }) => {
      const e = event ? eventBySlug(event) : undefined;
      const at = (kind: string) => historyMediaSrc(`${smallCut(event!)}.${kind}`, IS_STATIC_EXPORT);
      return { ...fact, ...(e ? { event: { slug: e.slug, title: e.title, ...(e.media ? { picture: { src: at("webp"), avif: at("avif"), preview: TILE_PREVIEW[`small/${e.slug}`] } } : {}) } } : {}) };
    }),
    before: near(before),
    after: near(after),
    door: doorView(b),
    sources: [...(told?.sources ?? []), ...sourcesOf(b.see)],
  };
}
