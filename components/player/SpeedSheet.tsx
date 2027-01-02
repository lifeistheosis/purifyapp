"use client";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Sheet } from "@/components/ui/Sheet";
import { Check } from "@/components/ui/icons/Check";
import { cn } from "@/lib/cn";
import { SPEEDS, saveSpeed, speedText } from "@/lib/player/speed";
import { setRate, usePersistentAudio } from "@/lib/prayers/persistentAudioStore";

/**
 * How fast the Bible is read aloud, as a sheet (N68): all five speeds in a list, as the sleep timer's minutes are
 * (./SleepTimerSheet.tsx), where one tap on Speed used to go one step up and round again, so that a reader who wanted to go
 * from 1 to 0.75 passed 1.25, 1.5 and 2 on the way, with the voice running.
 *
 * Opened from the full player (`layer="over-player"`) and from the reader's dock. Both offer it for a chapter read aloud alone:
 * a chant is never sped up (lib/player/speed.ts).
 */
export function SpeedSheet({ open, onClose, layer }: { open: boolean; onClose: () => void; layer?: "over-player" }) {
  const { t, locale } = useTranslate();
  const { rate } = usePersistentAudio();
  return (
    <Sheet open={open} onClose={onClose} title={t("player.speed")} desktop layer={layer}>
      <div role="group" aria-label={t("player.speed")} className="divide-y divide-paper/10">
        {SPEEDS.map((speed) => {
          const on = speed === rate;
          return (
            <button
              key={speed}
              type="button"
              data-speed={speed}
              aria-pressed={on}
              onClick={() => {
                saveSpeed(speed);
                setRate(speed);
                onClose();
              }}
              className={cn(
                "flex min-h-12 w-full items-center justify-between gap-3 text-start font-sans text-ui tabular-nums hover:text-ink",
                on ? "font-semibold text-ink" : "text-paper/75",
              )}
            >
              {speedText(speed, locale)}
              {on ? <Check size={18} className="shrink-0" /> : null}
            </button>
          );
        })}
      </div>
    </Sheet>
  );
}
