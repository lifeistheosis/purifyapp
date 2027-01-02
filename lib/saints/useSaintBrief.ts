"use client";

// A saint in brief by slug, read from the library's brief list (data/calendar/profiled-saints.json)
// only once a screen asks for one: the feed's saint of the day (2.0). So the list is not in that
// screen's first load. The icon it names is drawn over the house's plate
// (components/saints/SaintIcon.tsx), which stands from the first frame, so nothing moves when the
// list comes. The icon is read from the list, never built from the slug: 86 of the saints' files
// carry a version in their name (john-chrysostom.v2.jpg).

import { useEffect, useState } from "react";

import type { SaintBrief } from "@/lib/saints/brief";

let briefs: Promise<ReadonlyMap<string, SaintBrief>> | null = null;
/** The list once it has come: what asks after that has its saint in its first drawing, so the icon that was tapped has its place in the page it opens. */
let known: ReadonlyMap<string, SaintBrief> | null = null;

function loadBriefs(): Promise<ReadonlyMap<string, SaintBrief>> {
  briefs ??= import("@/data/calendar/profiled-saints.json").then(
    (m) => (known = new Map((m.default as unknown as SaintBrief[]).map((s) => [s.slug, s]))),
    (e: unknown) => {
      // Asked again on the next screen that wants it.
      briefs = null;
      throw e;
    },
  );
  return briefs;
}

/** The saint `slug` names, in brief: at once where the list has been read, else once it has come; null before, and for no saint. */
export function useSaintBrief(slug: string | null | undefined): SaintBrief | null {
  const [found, setFound] = useState<{ slug: string; brief: SaintBrief | null } | null>(() => (slug && known ? { slug, brief: known.get(slug) ?? null } : null));
  useEffect(() => {
    if (!slug) return;
    let live = true;
    loadBriefs().then(
      (map) => {
        if (live) setFound({ slug, brief: map.get(slug) ?? null });
      },
      () => {},
    );
    return () => {
      live = false;
    };
  }, [slug]);
  return found && found.slug === slug ? found.brief : null;
}
