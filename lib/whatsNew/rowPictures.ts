import manifest from "@/data/library/new.json";
import { ART, DOOR_ART, type Art } from "@/lib/art/art";
import { HISTORY_EVENTS, type HistoryEventMeta } from "@/lib/history/events";
import { tileCrop, type Crop } from "@/lib/prayers/iconCrops";
import { bookPlate, bookPlates } from "@/lib/prayers/plates";
import { serviceArt } from "@/lib/prayers/serviceArt";
import { SAINTS } from "@/lib/saints/saints";

import { boardOf, type NoteItem } from "./updateHierarchy";
import { featureRelease } from "./version";

/** What a library row of What's new wears: the thing's own picture where it has one, else its section's. */
export type RowPicture = { event: HistoryEventMeta } | { art: Art } | { icon: string; crop?: Crop };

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
      const icons = new Map(SAINTS.map((s) => [`/saints/${s.slug}`, s.iconUrl]));
      const icon = manifest.sections.saints.map((h) => icons.get(h)).find(Boolean);
      if (icon) out[href] = { icon };
    } else if (section === "prayers" && slug) {
      // A prayer of the prayer book wears its row's icon there; an Hour, a prayer of the day or an akathist the one at its head.
      const id = href.replace(/^\/prayers\/(?:hours\/)?/, "").replace(/^akathists\//, "akathist-");
      const icon = serviceArt(id);
      out[href] = bookPlates().some(([row]) => row === id) ? { icon: bookPlate(id) } : { icon: icon.src, crop: tileCrop(icon.slug) };
    }
    if (!out[href] && door) out[href] = { art: ART[door] };
  }
  return out;
}
