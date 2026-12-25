import manifest from "@/data/library/new.json";
import { ART, DOOR_ART, type Art } from "@/lib/art/art";
import { HISTORY_EVENTS, type HistoryEventMeta } from "@/lib/history/events";
import { SAINTS } from "@/lib/saints/saints";

import { boardOf, type NoteItem } from "./updateHierarchy";
import { featureRelease } from "./version";

/** What a library row of What's new wears: the thing's own picture where it has one, else its section's. */
export type RowPicture = { event: HistoryEventMeta } | { art: Art } | { faces: string[] };

/** Faces on the saints' row: the first, and three small beside it. */
const FACES = 4;

/**
 * The pictures of a note's library rows, by the page each opens. Read on the server: the lists of saints and of events
 * are long, and the page is handed the few pictures it draws (AGENTS.md, "A page carries what it shows").
 */
export function rowPictures(version: string, items: readonly NoteItem[]): Record<string, RowPicture> {
  const out: Record<string, RowPicture> = {};
  for (const { href } of boardOf(items)?.library ?? []) {
    if (!href) continue;
    const [, section, slug] = href.split("/");
    const event = section === "history" && slug ? HISTORY_EVENTS.find((e) => e.slug === slug) : undefined;
    const door = DOOR_ART[`/${section}`];
    if (event?.media) out[href] = { event };
    else if (href === "/saints" && featureRelease(version) === manifest.release) {
      const icon = new Map(SAINTS.map((s) => [`/saints/${s.slug}`, s.iconUrl]));
      const faces = [...new Set(manifest.sections.saints.flatMap((h) => icon.get(h) ?? []))].slice(0, FACES);
      if (faces.length === FACES) out[href] = { faces };
    }
    if (!out[href] && door) out[href] = { art: ART[door] };
  }
  return out;
}
