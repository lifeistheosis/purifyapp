"use client";

import { useEffect, useMemo, useState } from "react";

import { modernFileFor, type ModernOverlay } from "@/lib/prayers/modern";
import { useModernOverlays } from "@/lib/prayers/useModernRule";

import { campaignPrayer, type PrayerRef } from "./model";
import type { CampaignPrayerText } from "./prayerTexts";

/**
 * A campaign's prayer with its modern words over its own (2.1,
 * lib/prayers/modern.ts), and our line before its printing's. An overlay's
 * line is ours and then the whole of its rule's; under a campaign's prayer
 * stand the rule's words about that prayer alone (./prayerTexts.ts), so it is
 * cut where they begin.
 */
export function inModernEnglish(found: CampaignPrayerText, overlay: ModernOverlay | undefined): CampaignPrayerText {
  const words = overlay?.prayers[found.prayer.id];
  if (!overlay || !words) return found;
  const at = overlay.source.indexOf(found.source);
  return { ...found, prayer: { ...found.prayer, ...words }, source: at < 0 ? overlay.source : overlay.source.slice(0, at) + found.source };
}

/**
 * A campaign's psalm with its words, fetched as a piece of the app's code
 * only when a campaign that names one is on the screen (./prayerTexts.ts). Null
 * while it loads and when the campaign names none. A prayer of the prayer book
 * comes in the English the reader picked in Settings, Prayers; a psalm from
 * the Bible keeps the Bible's, as in the prayers (CampaignPrayerSteps.tsx).
 */
export function useCampaignPrayer(ref: PrayerRef | null | undefined): CampaignPrayerText | null {
  const known = campaignPrayer(ref);
  const key = known ? `${known.rule}/${known.id}` : null;
  const file = known && known.rule !== "psalter" ? modernFileFor(known.rule) : undefined;
  const overlays = useModernOverlays([file]);
  const [loaded, setLoaded] = useState<{ key: string; psalm: CampaignPrayerText | null } | null>(null);
  useEffect(() => {
    if (!key || !known) return;
    let live = true;
    void import("./prayerTexts").then((m) => {
      if (live) setLoaded({ key, psalm: m.campaignPrayerText(known) });
    });
    return () => {
      live = false;
    };
    // `known` is derived from `key`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  const psalm = key && loaded?.key === key ? loaded.psalm : null;
  const overlay = file ? overlays[file] : undefined;
  return useMemo(() => (psalm ? inModernEnglish(psalm, overlay) : null), [psalm, overlay]);
}
