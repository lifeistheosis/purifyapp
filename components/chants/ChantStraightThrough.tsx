"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { availabilityOf, liveListNow, loadLiveList } from "@/lib/chants/live";
import { isChantSaved } from "@/lib/chants/offline";
import { firstVersion } from "@/lib/chants/firstVersion";
import { chantTitleKey } from "@/lib/chants/names";
import { playChant } from "@/lib/chants/play";
import { followOn } from "@/lib/chants/shelves";
import { useWordsPrefs } from "@/lib/chants/wordsPrefs";
import { loadChantIndex } from "@/lib/player/chants";
import { onTrackFinished } from "@/lib/prayers/persistentAudioStore";

/**
 * A shelf plays straight through (2.1; his word of 2026-12-12, "yes play straight through", and his
 * yes to the shelves the same evening, docs/plans/v2.1/chant-shelves/README.md). When a chant plays
 * to its own end (Repeat off, no sleep timer ending it: lib/prayers/persistentAudioStore.ts,
 * onTrackFinished), the next chant on its shelf starts, in the same language where it is sung in
 * it, and a chant's page that was open on the one that ended moves on to the next, as Next does.
 * At the shelf's end it stops, and a recording that cannot play now is not started.
 *
 * Mounted once beside the mini player (components/layout/RootFrame.tsx), so it follows on from
 * wherever the chant was started: its page, Play all on the Chants home, or the mini player.
 * Draws nothing.
 */
export function ChantStraightThrough() {
  const { t, locale } = useTranslate();
  const prefs = useWordsPrefs();
  const router = useRouter();
  // The latest of each, read when a chant ends without re-subscribing.
  const now = useRef({ t, locale, prefs, router });
  useEffect(() => {
    now.current = { t, locale, prefs, router };
  });

  useEffect(
    () =>
      onTrackFinished((src) => {
        void (async () => {
          const index = await loadChantIndex();
          if (!index) return;
          const next = followOn(index, src);
          if (!next) return;
          const { t: tr, locale: lang, prefs: words, router: nav } = now.current;
          const variant = next.variant ?? firstVersion(next.row.variants, lang);
          // Whether it may play, as a page's Play says it (lib/chants/live.ts): the list of recordings
          // read first where it is not known yet, and a copy saved on the phone counted.
          if (liveListNow() === "unknown") await loadLiveList();
          if (availabilityOf(liveListNow(), next.row.slug, variant, isChantSaved(next.row.slug, variant)) !== "playable") return;
          playChant({
            slug: next.row.slug,
            title: tr(chantTitleKey(next.row.key)),
            variant,
            coverSrc: next.row.cover?.src,
            prefs: words,
            open: false,
          });
          // The page of the chant that ended moves on with it; it shows the version playing.
          const here = window.location.pathname.replace(/\/$/, "");
          if (here === `/chants/${next.from.slug}`) nav.push(`/chants/${next.row.slug}`);
        })();
      }),
    [],
  );

  return null;
}
