"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { usePrayerAsked } from "@/components/prayers/screen/over";
import { notYetSaid, onNotYetSaid, sayNotYet } from "@/lib/prayers/notYetSaid";

/**
 * Over the first prayer of a screen opened from Today or Prayers, where its words are not in the reader's language: what the
 * prayer's own page says under Begin (service/ServiceHeader.tsx), since this reader has not seen that page. Begin at noon in
 * German opened English without a word. Said once (lib/prayers/notYetSaid.ts): it goes as the prayer closes, never while it
 * is open, so nothing moves under the eye.
 */
export function NotYetLine({ ruleId }: { ruleId: string }) {
  const { t, locale } = useTranslate();
  const open = usePrayerAsked() !== null;
  const wasOpen = useRef(false);
  const said = useSyncExternalStore(onNotYetSaid, () => notYetSaid(locale, ruleId), () => false);
  useEffect(() => {
    if (wasOpen.current && !open) sayNotYet(locale, ruleId);
    wasOpen.current = open;
  }, [open, locale, ruleId]);
  if (said) return null;
  return (
    <p role="note" data-not-yet="" className="mx-auto mt-6 max-w-[52ch] text-center font-sans text-ui leading-[1.6] text-paper/80">
      {t("prayers.reader.notInYourLanguage")}
    </p>
  );
}
