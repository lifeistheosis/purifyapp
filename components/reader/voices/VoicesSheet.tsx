"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { VerseWords, Wave } from "@/components/today/VerseVoice";
import { Sheet } from "@/components/ui/Sheet";
import { localBookNames, referenceIn } from "@/lib/bible/books";
import { useChosenVoice } from "@/lib/voices/chosen";
import { useTakeFor, voicesOffered } from "@/lib/voices/reads";
import { SAMPLE, sampleOf } from "@/lib/voices/samples";
import { leaveVoices, readyVoices, sampleClock, tapVoice, useSpeaking } from "@/lib/voices/sayIt";
import { closeVoices, useVoicesSheet, type VoicesAt } from "@/lib/voices/sheet";
import { voiceOf, type Voice, type VoiceId } from "@/lib/voices/voices";

import "@/components/today/verse-card.css";
import "./voices.css";

/**
 * Where the voice that reads the Bible is chosen (N35). Ven, 2026-12-29: "bible section needs some way to change the voice
 * selected".
 *
 * A voice is chosen by its sound and not by its name, so all of them say one and the same verse, which stands over them:
 * a tap is heard at once, each word lights as it is said, and that voice is the reader's from then on. There is nothing to
 * save and nothing to confirm. What was playing waits meanwhile, and goes on in the new voice as the sheet closes
 * (lib/voices/sayIt.ts).
 *
 * Mounted once in the root frame and opened from wherever a voice is met (lib/voices/sheet.ts).
 */
export function VoicesSheet() {
  const { t } = useTranslate();
  const { open, overPlayer, at } = useVoicesSheet();

  // A step to another page leaves it behind, as the ambience's sheet.
  const pathname = usePathname();
  const firstPath = useRef(pathname);
  useEffect(() => {
    if (pathname === firstPath.current) return;
    firstPath.current = pathname;
    closeVoices();
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    readyVoices(voicesOffered().map((v) => v.id));
    return leaveVoices;
  }, [open]);

  return (
    <Sheet
      open={open}
      onClose={closeVoices}
      title={t("voices.title")}
      desktop
      // It fits the screen whole, so it rises to its own height at once.
      openFull
      layer={overPlayer ? "over-player" : undefined}
      // On a computer the four stand side by side.
      panelClassName="md:max-w-[640px]"
    >
      <Voices at={at} />
    </Sheet>
  );
}

/** Drawn only while the sheet is up, so nothing of it is asked on any other screen. */
function Voices({ at }: { at: VoicesAt | null }) {
  const { t } = useTranslate();
  const chosen = useChosenVoice();
  const speaking = useSpeaking();
  const voices = voicesOffered();
  const saying = speaking.voice ? sampleOf(speaking.voice) : null;
  return (
    <div className="vs">
      <figure className="vs-verse">
        <blockquote lang="en" dir="ltr" className="vs-words">
          {saying ? <VerseWords text={SAMPLE.text} sound={saying} phase={speaking.phase} by={sampleClock} /> : SAMPLE.text}
        </blockquote>
        <figcaption className="ui-line">{referenceIn("Matthew 11:28", SAMPLE.book, localBookNames(t))}</figcaption>
      </figure>
      <div role="group" aria-label={t("voices.title")} className="vs-voices">
        {voices.map((v) => (
          <VoiceTile key={v.id} voice={v} chosen={v.id === chosen} phase={speaking.voice === v.id ? speaking.phase : "rest"} />
        ))}
      </div>
      <Foot at={at} />
    </div>
  );
}

function VoiceTile({ voice, chosen, phase }: { voice: Voice; chosen: boolean; phase: ReturnType<typeof useSpeaking>["phase"] }) {
  const { t } = useTranslate();
  const sound = sampleOf(voice.id);
  return (
    <button type="button" aria-pressed={chosen} data-voice={voice.id} data-phase={phase} onClick={() => tapVoice(voice.id)} className="vs-voice tap-press">
      {sound ? <Wave sound={sound} phase={phase} by={sampleClock} /> : null}
      <bdi className="vs-name">{voice.name}</bdi>
      <span className="vs-line">{t(voice.line)}</span>
    </button>
  );
}

/** What is to be known of these voices here: that a computer reads, or that this chapter waits for the one chosen. */
function Foot({ at }: { at: VoicesAt | null }) {
  const { t } = useTranslate();
  const chosen = useChosenVoice();
  const take = useTakeFor(at?.book ?? "", at?.chapter ?? 0, at?.text ?? null);
  const notBy = (voice: VoiceId, reader: VoiceId) => t("voices.notBy", { voice: voiceOf(voice).name, reader: voiceOf(reader).name });
  const line = !at || take?.voice === chosen ? t("voices.computer") : take ? notBy(chosen, take.voice) : t("voices.notRecorded");
  return (
    <p className="ui-caption vs-foot">
      <span role="status">{line}</span>
      <span aria-hidden>{notBy("charlotte", "heart")}</span>
    </p>
  );
}
