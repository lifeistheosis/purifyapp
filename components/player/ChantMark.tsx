"use client";

import { useEffect, useState } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ChantPicker } from "@/components/player/PrayWithChant";
import { useAmbienceBeside } from "@/components/player/PrayWith";
import { TOP_ICON } from "@/components/nav/topPlate";
import { Note } from "@/components/ui/icons/Note";
import { cn } from "@/lib/cn";
import { openNowPlaying } from "@/lib/player/sheet";
import { usePersistentAudio } from "@/lib/prayers/persistentAudioStore";
import { haptic } from "@/lib/ui/motion";

/**
 * The chant, in the bar of the prayer's own screen (2.1, components/prayers/screen/PrayerScreen.tsx): the two beamed
 * notes, at the end of the bar where a prayer page has had them since 1.9 (ChantInBar.tsx), opening the same picker.
 *
 * It stands there always. A prayer begun from Today never passes Pray with, so this is its one door to a chant. The mini
 * player stands behind the screen, so while a chant sounds the mark is whole ink and opens the player itself, where it is
 * put out: the picker has no way to stop what plays.
 *
 * `ready` once the screen stands still: the picker reads the chants then, so that a tap finds them.
 */
export function ChantMark({ ready, className }: { ready: boolean; className?: string }) {
  const { t } = useTranslate();
  const audio = usePersistentAudio();
  const beside = useAmbienceBeside();
  const [picker, setPicker] = useState(false);
  const [read, setRead] = useState(false);
  useEffect(() => {
    if (!ready || read) return;
    const id = window.setTimeout(() => setRead(true), 200);
    return () => window.clearTimeout(id);
  }, [ready, read]);

  const name = audio.playing ? t("prayers.nowPlaying") : t("chant.button");
  return (
    <>
      <button
        type="button"
        data-chant-mark=""
        aria-haspopup="dialog"
        aria-label={name}
        title={name}
        onClick={() => {
          haptic("light");
          if (audio.playing) {
            openNowPlaying();
            return;
          }
          setRead(true);
          setPicker(true);
        }}
        className={cn(className, audio.playing ? "text-paper" : "text-paper/70")}
      >
        <Note {...TOP_ICON} />
      </button>
      {read ? <ChantPicker open={picker} onClose={() => setPicker(false)} ambience={beside} /> : null}
    </>
  );
}
