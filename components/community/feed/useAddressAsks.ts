"use client";

import { useCallback, useEffect, useEffectEvent, useState } from "react";

import { validChapterRef } from "@/lib/community/chapterRef";
import { ASK_HASH } from "@/lib/community/halves";
import { postIdOfHash, postOnPath } from "@/lib/community/postAddress";

/** The address without what it has just said, and with everything else. */
function drop(change: (url: URL) => void): void {
  const url = new URL(window.location.href);
  change(url);
  window.history.replaceState(null, "", url.pathname + url.search + url.hash);
}

/**
 * What the address of Community asks for besides a post's page, each once,
 * and dropped once it has been heard: so Back and a reload do not say it
 * again.
 *
 *   ?gift=sent       Back from Stripe after giving Plus: said once.
 *   ?about=john/3    From a chapter's "Start a conversation": the writing page
 *                    opens on it.
 *   #ask-a-priest    A verified priest's welcome, and its email.
 *   #post-<id>       A post's older address, which every push and the apps in
 *                    the stores know: it becomes the post's page
 *                    (lib/community/postAddress.ts).
 *
 * Read as the page comes, and a tick after: a tap inside the app writes the
 * address only as the page is first drawn.
 */
export function useAddressAsks(onAskPriest: () => void) {
  const [giftSent, setGiftSent] = useState(false);
  const [about, setAbout] = useState<string | null>(null);
  // The writing page has opened on it: it is not asked for again when the feed is drawn anew, back from Pray together.
  const aboutHeard = useCallback(() => setAbout(null), []);
  const askPriest = useEffectEvent(onAskPriest);
  useEffect(() => {
    const hear = () => {
      const { hash } = window.location;
      const search = new URLSearchParams(window.location.search);
      if (search.get("gift") === "sent") {
        setGiftSent(true);
        drop((url) => url.searchParams.delete("gift"));
      }
      const chapter = validChapterRef(search.get("about"));
      if (chapter) {
        setAbout(chapter);
        drop((url) => url.searchParams.delete("about"));
      }
      if (hash === ASK_HASH) {
        askPriest();
        drop((url) => (url.hash = ""));
      }
      const postId = postIdOfHash(hash);
      if (postId) window.history.replaceState(null, "", postOnPath(window.location.pathname, postId, null));
    };
    hear();
    const again = window.setTimeout(hear, 0);
    window.addEventListener("hashchange", hear);
    return () => {
      window.clearTimeout(again);
      window.removeEventListener("hashchange", hear);
    };
  }, []);
  return { giftSent, about, aboutHeard };
}
