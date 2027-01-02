"use client";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { useVoiceName } from "@/lib/voices/reads";
import { openVoices, type VoicesAt } from "@/lib/voices/sheet";

/**
 * Who reads aloud, in the reader's settings (N35): the phone's sheet and the computer's panel. Nothing where there is no
 * choice. In the sheet it is among what is seen before the sheet is pulled up (components/reader/settings/rest.ts).
 */
export function VoiceRow({ at, onLeave }: { at: VoicesAt; onLeave: () => void }) {
  const { t } = useTranslate();
  const name = useVoiceName();
  if (!name) return null;
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      data-rs-rest=""
      // The settings go first, so one never opens over another.
      onClick={() => {
        onLeave();
        openVoices({ at });
      }}
      className="ui-row w-full text-start"
    >
      <span className="ui-words">{t("voices.title")}</span>
      <bdi className="shrink-0 text-quiet">{name}</bdi>
      <ChevronRight size={16} className="shrink-0 text-quiet rtl:-scale-x-100" />
    </button>
  );
}
