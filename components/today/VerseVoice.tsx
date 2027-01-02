import { useEffect, useRef, useSyncExternalStore, type CSSProperties } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { clock } from "@/components/player/Transport";
import { Pause } from "@/components/ui/icons/Pause";
import { Play } from "@/components/ui/icons/Play";
import { wordsOf } from "@/lib/player/captions";
import { clockNow, subscribeClock } from "@/lib/player/clock";
import { halfWave, shareSaid, waveImage, wordsSaid, type VerseSound } from "@/lib/today/verseSound";
import type { VersePhase } from "@/lib/today/verseVoice";

/**
 * The Verse of the Day's own small player (2.2, N50), first in the row under the verse: Play, the shape of the voice
 * reading this very verse, and how long it is. All of it is one button. As it is read the shape fills with the voice, on the
 * player's own clock, and at the end it empties from its first bar to its last: nothing is left half done.
 *
 * A verse with no recording of its own (`sound` null) is heard out of its chapter, and the button says Listen in the
 * shape's place.
 */
export function VerseVoice({ phase, sound, onTap, warm }: { phase: VersePhase; sound: VerseSound | null; onTap: () => void; warm?: () => void }) {
  const { t } = useTranslate();
  const button = useRef<HTMLButtonElement>(null);

  // The recording is asked for as the row comes into sight, so the tap is answered by the voice.
  useEffect(() => {
    const el = button.current;
    if (!el || !warm || typeof IntersectionObserver === "undefined") return;
    const seen = new IntersectionObserver((rows) => {
      if (!rows.some((r) => r.isIntersecting)) return;
      seen.disconnect();
      warm();
    });
    seen.observe(el);
    return () => seen.disconnect();
  }, [warm]);

  return (
    <button ref={button} type="button" data-phase={phase} onClick={onTap} aria-label={t(phase === "reading" ? "readAloud.pause" : "readAloud.listen")} className="vod-voice tap-press">
      <span aria-hidden className="vod-play">
        {/* The triangle's weight sits left of its box: a pixel right centres it. It points right in every language, as media
            controls do, so the pixel stays right in Arabic too. */}
        <Play
          size={18}
          className="translate-x-px"
          data-mock-allow="mirror"
          data-mock-why="a play mark points right in every language, as media controls do; its pixel centres it by eye"
        />
        <Pause size={18} />
      </span>
      {sound ? (
        <>
          <Wave sound={sound} phase={phase} />
          <bdi dir="ltr" className="vod-long">
            {clock(sound.s)}
          </bdi>
        </>
      ) : (
        <span className="vod-hear">{t("readAloud.listen")}</span>
      )}
    </button>
  );
}

/** What the words and the shape are lit by: the app's one player, or a sound that plays on an element of its own (lib/voices/sayIt.ts). */
export type Clock = { subscribe: (told: () => void) => () => void; now: () => number };
const PLAYER: Clock = { subscribe: subscribeClock, now: clockNow };

/** The voice's shape, and how much of it has been said. It runs from left to right in every language, as the time in a player does. */
export function Wave({ sound, phase, by = PLAYER }: { sound: VerseSound; phase: VersePhase; by?: Clock }) {
  const said = useRef<HTMLSpanElement>(null);
  const live = phase === "reading" || phase === "paused";
  useEffect(() => {
    const el = said.current;
    if (!el || !live) return;
    const off = by.subscribe(() => {
      el.style.transform = `translateX(${((shareSaid(sound, by.now()) - 1) * 102).toFixed(2)}%)`;
    });
    return () => {
      off();
      // What it does next is the stylesheet's: it empties at the end, or is at rest.
      el.style.transform = "";
    };
  }, [live, sound, by]);
  return (
    <span aria-hidden dir="ltr" className="vod-wave" style={{ "--wave": waveImage(sound.wave), "--wave-half": waveImage(halfWave(sound.wave)) } as CSSProperties}>
      <span ref={said} className="vod-wave-said" />
    </span>
  );
}

const quiet = () => () => {};

/** The verse's words, each turning from quiet to ink as it is said. At rest every one is ink, to be read. */
export function VerseWords({ text, sound, phase, by = PLAYER }: { text: string; sound: VerseSound; phase: VersePhase; by?: Clock }) {
  const live = phase === "reading" || phase === "paused";
  const said = useSyncExternalStore(
    live ? by.subscribe : quiet,
    () => (live ? wordsSaid(sound, by.now()) : Infinity),
    () => Infinity,
  );
  return wordsOf(text).map((word, i) => [
    i ? " " : null,
    <span key={i} className="vod-word" data-waits={i < said ? undefined : ""}>
      {word}
    </span>,
  ]);
}
