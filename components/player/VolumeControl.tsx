"use client";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Volume } from "@/components/ui/icons/Volume";
import { Slider } from "@/components/ui/Slider";
import { cn } from "@/lib/cn";
import { afterMuteTap, speakerFor } from "@/lib/player/volume";
import { setVolume, usePersistentAudio } from "@/lib/prayers/persistentAudioStore";

/**
 * The volume, on a computer (2.0; his word of 2026-11-29 on a chant's page: "no
 * volume button?"). The speaker mutes and brings the level back; the line sets
 * the level, and the arrow keys move it a twentieth at a time.
 *
 * It is drawn only where a mouse points and a page may set the level (the
 * .volume-here rule in app/globals.css, so it stands in the first frame, never
 * after it): a phone has its own buttons, and an iPhone or an iPad lets no page
 * set the level at all, where it would be a control that changes nothing.
 */
export function VolumeControl({ className }: { className?: string }) {
  const { t, locale } = useTranslate();
  const { volume } = usePersistentAudio();
  const pct = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 });
  const muted = volume <= 0;
  return (
    <div data-volume="" className={cn("volume-here items-center gap-0.5", className)}>
      <button
        type="button"
        aria-pressed={muted}
        aria-label={t("player.mute")}
        onClick={() => setVolume(afterMuteTap(volume))}
        className="tap-press grid size-11 shrink-0 place-items-center rounded-full text-paper/75 hover:bg-paper/[0.06] hover:text-paper"
      >
        <Volume level={speakerFor(volume)} size={20} />
      </button>
      <Slider value={volume} max={1} step={0.05} onChange={setVolume} label={t("prayers.audio.volume")} valueText={pct.format(volume)} className="w-20" />
    </div>
  );
}
