"use client";

// Pray with chant (1.7): music under a prayer. The owner, 2026-10-15:
// "allow you to play it while you're praying ... if they're not listening to
// it while they're praying, have a small little pop-up ... would you like to
// listen to this with the chant ... they can choose which chants, and
// there's like previews, right? So you just click each chant and it previews
// like the best, most popular section".
//
// Three parts. A prayer screen mounts one thing, its Pray with control
// (components/player/PrayWith.tsx, 1.7), which brings in the two that live
// here:
//   - the way in, the Chant half of that control, always there;
//   - the question, a small card at the foot of the screen, once a day at
//     most, only while nothing plays, not once the reader has opened the
//     picker (lib/player/chantAsk.ts), and not where it would lie over the
//     page's own buttons (2.1); it follows the finger down to go away;
//   - the picker, a sheet: each chant with a preview of the part it is known
//     by, and "Play while I pray", which plays it on a loop with the mini
//     player above the tabs. Since 2026-10-16 its chants are the Chants
//     library's own (the owner: Pray with chant opens the same library).

import { useCallback, useEffect, useRef, useState } from "react";

import { PlusLock } from "@/components/billing/PlusMark";
import { Chip } from "@/components/chants/Chip";
import { ArrivingImage } from "@/components/ui/ArrivingImage";
import { CrossPlate } from "@/components/ui/CrossPlate";
import { Sheet } from "@/components/ui/Sheet";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { availabilityKey } from "@/components/chants/ChantPlay";
import { PreviewButton } from "@/components/player/PreviewButton";
import { Check } from "@/components/ui/icons/Check";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { Note } from "@/components/ui/icons/Note";
import { Sound } from "@/components/ui/icons/Sound";
import { cn } from "@/lib/cn";
import { useChantAvailability } from "@/lib/chants/live";
import { chantMediaUrl, formatDuration, sameRecording } from "@/lib/chants/media";
import { chantSrc } from "@/lib/chants/offline";
import { chantTitleKey } from "@/lib/chants/names";
import { playChant } from "@/lib/chants/play";
import type { ChantIndexRow } from "@/lib/chants/types";
import { useWordsPrefs } from "@/lib/chants/wordsPrefs";
import { useOverlayOpen } from "@/lib/ui/overlay";
import { useIsoLayoutEffect } from "@/lib/ui/useIsoLayoutEffect";
import { chantAskLater, liesOver, markAsked, setAskBeforePrayers, useAskBeforePrayers } from "@/lib/player/chantAsk";
import { choiceId, loadChantIndex, prayerChoices, prayerVersion } from "@/lib/player/chants";
import { usePreview } from "@/lib/player/preview";
import { usePersistentAudio } from "@/lib/prayers/persistentAudioStore";
import { PRAYER_SCREEN } from "@/lib/prayers/screen";

/** How long the page is read before the question comes, and how long it waits. */
const ASK_AFTER_MS = 1600;
const ASK_FOR_MS = 15000;

/**
 * The picker: the same library as Chants (the owner, 2026-10-16), every chant
 * in it once, a preview of each, and "Play while I pray". It reads the
 * library's index as the prayer opens (app/chants-index.json, in the apps'
 * bundle), so it opens whole. A version that cannot play now says why where
 * its preview would be.
 *
 * Build 102 note 6 (his word, 2026-12-04: "make sure you show all the prayers,
 * not just the prayer rope anthem ... or even the ambiance or the bells ...
 * when you click all chants, it sends you to the chant screen, which ... ruins
 * the flow because you're supposed to still be on the actual prayer itself").
 * So: each chant is one row, its versions small choices under its name (the
 * Chants home's own), the one in the reader's language chosen first; the
 * ambience and its bells are the last row, and open over the prayer; and
 * nothing here leaves the prayer for the Chants page.
 */
export function ChantPicker({
  open,
  onClose,
  ambience,
}: {
  open: boolean;
  onClose: () => void;
  /** Ambience beside the chants: its sheet, or the upgrade sheet named for it where there is no Plus (./PrayWith.tsx). */
  ambience: { open: () => void; locked: boolean; lockPlace: boolean };
}) {
  const { t, locale } = useTranslate();
  const ask = useAskBeforePrayers();
  const audio = usePersistentAudio();
  const availabilityFor = useChantAvailability();
  const prefs = useWordsPrefs();
  const [index, setIndex] = useState<ChantIndexRow[] | null>(null);
  // A read of the index that came back with nothing: the sheet then opens
  // with what it has, so a tap is still answered.
  const [missed, setMissed] = useState(false);
  // The chant chosen, by its slug, and the version picked for each chant.
  const [chosen, setChosen] = useState<string>("");
  const [picked, setPicked] = useState<Record<string, string>>({});
  const { playingId, progress, start, stop } = usePreview();

  // Read as the prayer opens, not at the tap, and the sheet rises only once
  // its chants are in it: read at the tap, the sheet rose with none and grew
  // 251px as they came, its top drawn at 520 and then at 269 (Gate 6c, the
  // motion walk at CPU 4x, 2026-11-17). Opening reads it again after a miss.
  useEffect(() => {
    if (index) return;
    let alive = true;
    void loadChantIndex().then((rows) => {
      if (!alive) return;
      if (rows) setIndex(rows);
      else setMissed(true);
    });
    return () => {
      alive = false;
    };
  }, [open, index]);

  const rows = (index ? prayerChoices(index) : []).map((c) => ({ ...c, v: prayerVersion(c, picked[c.chant.slug], locale) }));
  const playable = rows.filter(({ chant, v }) => availabilityFor(chant.slug, v) === "playable");
  // The first that may play is chosen until the reader picks another.
  const selected = playable.find(({ chant }) => chant.slug === chosen) ?? playable[0] ?? null;

  // A version picked is the chant chosen too; a preview of its other version stops.
  const pick = (slug: string, id: string) => {
    if (playingId?.startsWith(`${slug}/`) && playingId !== `${slug}/${id}`) stop();
    setPicked((cur) => ({ ...cur, [slug]: id }));
    setChosen(slug);
  };

  const close = () => {
    stop();
    setMissed(false);
    onClose();
  };

  const playChosen = () => {
    if (!selected) return;
    stop();
    // Under a prayer it goes round until the reader stops it.
    playChant({
      slug: selected.chant.slug,
      title: t(chantTitleKey(selected.chant.key)),
      variant: selected.v,
      coverSrc: selected.chant.cover?.src,
      prefs,
      loop: true,
    });
    onClose();
  };

  return (
    <Sheet open={open && (index !== null || missed)} onClose={close} title={t("chant.button")} openFull desktop>
      <p className="font-sans text-detail leading-snug text-paper/65">{t("chant.sheet.body")}</p>

      <div role="radiogroup" aria-label={t("chant.button")} className="mt-4 space-y-2">
        {rows.map(({ chant, variants, v }) => {
          const id = choiceId(chant, v);
          const availability = availabilityFor(chant.slug, v);
          const can = availability === "playable";
          const why = availabilityKey(availability);
          const isSelected = can && selected != null && selected.chant.slug === chant.slug;
          const previewing = playingId === id;
          // Its copy on the phone, when saved (1.9): a preview plays with no signal too.
          const src = chantSrc(chant.slug, v);
          const now = Boolean(sameRecording(audio.src, v.audio.src) && audio.playing);
          const title = t(chantTitleKey(chant.key));
          // Several versions: each is a choice under the name, so the line says only how long it is.
          const many = variants.length > 1;
          const lead = many ? (
            <span className="tabular-nums">{formatDuration(v.audio.durationSec)}</span>
          ) : (
            <>
              <span dir="auto">{v.label}</span> · <span className="tabular-nums">{formatDuration(v.audio.durationSec)}</span>
            </>
          );
          return (
            <div
              key={chant.slug}
              data-prayer-chant={chant.slug}
              className={cn(
                "rounded-[16px] border p-2.5 motion-safe:transition-colors",
                isSelected ? "border-paper/30 bg-paper/[0.07]" : "border-paper/10 bg-paper/[0.02]",
              )}
            >
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  disabled={!can}
                  onClick={() => setChosen(chant.slug)}
                  className="tap-press flex min-h-11 min-w-0 flex-1 items-center gap-3 text-start disabled:cursor-default"
                >
                  {chant.cover ? (
                    // The website's cover, whole or not yet at all (build 85, note 52).
                    <ArrivingImage src={chantMediaUrl(chant.cover.src)} className="h-11 w-11 shrink-0 rounded-[10px] object-cover" />
                  ) : (
                    <CrossPlate size="thumb" className="h-11 w-11 shrink-0 rounded-[10px]" />
                  )}
                  <span className="min-w-0 flex-1">
                    {/* The chant's name whole, on two lines where a phone 320 wide needs
                        them ("The Prayer Rope Anthem" was cut to an ellipsis there in
                        English and Arabic; Updates 2, walking the gate's third run,
                        2026-11-11). It is there from the first frame, so it moves nothing. */}
                    <span className="block font-sans text-ui font-semibold leading-snug text-paper text-balance break-words">{title}</span>
                    {/* The version (where there is one alone) and its length, then whether
                        it plays now or why it cannot, whole, wrapping where a phone needs
                        it (the arbiter, 2026-11-11). Its room is kept from the first
                        frame, so a word that arrives late moves nothing (1.7.1: a line
                        that arrived late pushed the whole sheet down): under it, unseen
                        in the same place, the line with each word that can follow, so
                        the row stands as tall as the longest of them before any comes. */}
                    <span className="mt-0.5 grid font-sans text-caption leading-snug text-paper/55">
                      {[t("chants.needsConnection"), t("chants.unavailable"), t("prayers.nowPlaying")].map((word, i) => (
                        <span key={i} aria-hidden data-line-room="" className="invisible col-start-1 row-start-1 break-words">
                          {lead} · {word}
                        </span>
                      ))}
                      <span className="col-start-1 row-start-1 break-words">
                        {lead}
                        {now ? <> · {t("prayers.nowPlaying")}</> : null}
                        {why ? <span className="text-paper/70"> · {t(why)}</span> : null}
                      </span>
                    </span>
                  </span>
                  {/* The chosen one carries a check, drawn in as it is picked; the
                      rest carry nothing (1.7.1: the white dot in a white disc
                      read as stock UI). The slot stays, so nothing shifts. */}
                  <span aria-hidden className="grid size-5 shrink-0 place-items-center text-paper">
                    {isSelected ? <Check size={20} strokeWidth={2.2} className="check-draw" /> : null}
                  </span>
                </button>
                {/* Always in its place: dimmed while the recordings are checked
                    and while this one cannot play. */}
                <PreviewButton
                  playing={previewing}
                  progress={progress}
                  disabled={!can}
                  label={previewing ? t("chant.stopPreview") : t("chant.preview", { title: `${title} (${v.label})` })}
                  onToggle={() => (previewing ? stop() : start({ id, src, ...v.preview }))}
                />
              </div>
              {/* The versions, under the name, from the first frame: a choice of
                  what this row plays, as on the Chants home. */}
              {many ? (
                <div role="group" aria-label={t("chants.tab.versions")} className="mt-1.5 flex flex-wrap gap-2 ps-14">
                  {variants.map((x) => (
                    <Chip key={x.id} active={x.id === v.id} onClick={() => pick(chant.slug, x.id)} dir="auto">
                      {x.label}
                    </Chip>
                  ))}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>

      <button
        type="button"
        onClick={playChosen}
        disabled={!selected}
        className="tap-press mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-pill bg-paper font-sans text-ui font-semibold text-night disabled:opacity-40"
      >
        <Note size={18} />
        {t("chant.play")}
      </button>

      <button
        type="button"
        role="switch"
        aria-checked={ask}
        onClick={() => setAskBeforePrayers(!ask)}
        className="mt-3 flex min-h-11 w-full items-center justify-between gap-3 text-start"
      >
        <span className="font-sans text-detail text-paper/75">{t("chant.askBefore")}</span>
        <span
          aria-hidden
          className={cn("relative h-6 w-10 shrink-0 rounded-full motion-safe:transition-colors", ask ? "bg-paper" : "bg-paper/20")}
        >
          {/* The knob from the start of its track, and it moves toward the end:
              in Arabic and Urdu the track's start is its right (the gate's third
              run, 2026-11-11, found it placed by physical sides, out of its
              track there). */}
          <span
            className={cn(
              "absolute start-0 top-0.5 h-5 w-5 rounded-full motion-safe:transition-transform",
              ask ? "translate-x-[18px] bg-night rtl:-translate-x-[18px]" : "translate-x-0.5 bg-paper/80 rtl:-translate-x-0.5",
            )}
          />
        </span>
      </button>

      {/* The ambience and its bells, beside the chants (build 102 note 6). It opens
          over the prayer as the chants do; nothing here leaves the prayer. */}
      <button
        type="button"
        data-prayer-ambience=""
        aria-haspopup="dialog"
        aria-label={ambience.locked ? t("prayers.prayWith.ambienceLocked") : undefined}
        onClick={() => {
          close();
          ambience.open();
        }}
        className="tap-press mt-3 flex min-h-11 w-full items-center gap-3 rounded-[16px] border border-paper/10 bg-paper/[0.02] p-2.5 text-start"
      >
        <span aria-hidden className="grid h-11 w-11 shrink-0 place-items-center rounded-[10px] bg-paper/[0.06] text-paper">
          <Sound size={20} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-sans text-ui font-semibold leading-snug text-paper">{t("ambience.title")}</span>
          <span className="mt-0.5 block font-sans text-caption leading-snug text-paper/55 break-words">
            {t("ambience.peal")} · {t("ambience.bell")} · {t("ambience.rain")}
          </span>
        </span>
        {ambience.lockPlace ? <PlusLock size={12} className={cn("shrink-0", ambience.locked ? "opacity-70" : "opacity-0")} /> : null}
        <ChevronRight size={15} className="shrink-0 text-paper/50 rtl:-scale-x-100" />
      </button>
    </Sheet>
  );
}

/**
 * Whether the question's card lies over one of the page's own buttons, or all but touches it, where it comes to stand. A
 * prayer's page is one still screen (2.1, lib/prayers/screen.ts), so nobody can scroll them out from under it, and on most
 * phones the card would cover the very control it asks about. Asked of the card itself, laid out and not yet seen, so any width, any letters and
 * whatever stands under it are counted.
 */
function onAButton(card: HTMLElement): boolean {
  const from = card.offsetParent?.getBoundingClientRect();
  if (!from) return false;
  const left = from.left + card.offsetLeft;
  const top = from.top + card.offsetTop;
  const place = { left, top, right: left + card.offsetWidth, bottom: top + card.offsetHeight };
  return [...document.querySelectorAll<HTMLElement>("main :is(a[href], button, input, select, summary, [role=button])")].some(
    (b) => !card.contains(b) && getComputedStyle(b).visibility !== "hidden" && liesOver(place, b.getBoundingClientRect()),
  );
}

/** The question at the foot of the screen, where there is room for it. It follows the finger down. */
export function AskCard({ onChoose, onDismiss }: { onChoose: () => void; onDismiss: () => void }) {
  const { t } = useTranslate();
  // A sheet or a hold's pill over the page: the question steps aside, as the
  // tab bar and the reader's pills do (lib/ui/overlay.ts). The hold's pill
  // rose over it at the foot of a prayer page (build 89 note 7's walk).
  const covered = useOverlayOpen();
  const [shown, setShown] = useState(false);
  const card = useRef<HTMLDivElement>(null);
  const drag = useRef<{ y: number; dy: number } | null>(null);

  // Before it is painted: with no room it does not come, and the day's one question waits for a prayer that has some.
  useIsoLayoutEffect(() => {
    if (PRAYER_SCREEN && card.current && onAButton(card.current)) onDismiss();
    else markAsked();
  }, [onDismiss]);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setShown(true));
    const away = window.setTimeout(onDismiss, ASK_FOR_MS);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(away);
    };
  }, [onDismiss]);

  const move = (dy: number) => {
    if (card.current) card.current.style.transform = `translateY(${Math.max(0, dy)}px)`;
  };

  return (
    <div
      aria-hidden={covered || undefined}
      className={cn(
        "now-playing-lift pointer-events-none fixed inset-x-0 bottom-0 z-[55] px-3 pb-[calc(env(safe-area-inset-bottom)+0.375rem)] motion-safe:transition-opacity motion-safe:duration-200 md:pb-4",
        covered && "opacity-0",
      )}
    >
      <div
        ref={card}
        role="dialog"
        aria-label={t("chant.ask.title")}
        onPointerDown={(e) => {
          drag.current = { y: e.clientY, dy: 0 };
          if (card.current) card.current.style.transition = "none";
        }}
        onPointerMove={(e) => {
          if (!drag.current) return;
          drag.current.dy = e.clientY - drag.current.y;
          move(drag.current.dy);
        }}
        onPointerUp={() => {
          const dy = drag.current?.dy ?? 0;
          drag.current = null;
          if (card.current) card.current.style.transition = "";
          if (dy > 56) onDismiss();
          else move(0);
        }}
        onPointerCancel={() => {
          drag.current = null;
          if (card.current) card.current.style.transition = "";
          move(0);
        }}
        className={cn(
          "mx-auto flex max-w-md touch-none flex-wrap items-center gap-2.5 rounded-[18px] bg-night-soft p-3 shadow-[0_14px_34px_rgba(0,0,0,0.5)] ring-1 ring-inset ring-paper/10",
          // Faded, not unmounted, as the tab bar is; and no taps while it is.
          covered ? "pointer-events-none" : "pointer-events-auto",
          "transition-[transform,translate,scale,opacity] duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] [:where([data-motion=reduce])_&]:transition-none",
          shown ? "opacity-100" : "translate-y-6 opacity-0",
        )}
      >
        <span aria-hidden className="grid h-10 w-10 shrink-0 place-items-center rounded-[12px] bg-paper/[0.08] text-paper">
          <Note size={19} />
        </span>
        <span className="flex-1">
          <span className="block font-sans text-ui font-semibold leading-tight text-paper">{t("chant.ask.title")}</span>
          <span className="mt-0.5 block font-sans text-caption leading-snug text-paper/60">{t("chant.ask.body")}</span>
        </span>
        {/* The two together: where a phone's larger letters leave a word of the question no room, both go down a line. */}
        <span className="ms-auto flex items-center gap-2.5">
          <button
            type="button"
            onClick={onDismiss}
            className="tap-press min-h-11 shrink-0 px-1.5 font-sans text-caption font-semibold text-paper/60"
          >
            {t("chant.ask.notNow")}
          </button>
          <button
            type="button"
            onClick={onChoose}
            className="tap-press h-11 shrink-0 rounded-pill bg-paper px-4 font-sans text-caption font-semibold text-night"
          >
            {t("chant.ask.choose")}
          </button>
        </span>
      </div>
    </div>
  );
}

/**
 * When to ask (the question at the foot of the screen): once the prayer has
 * been on the screen a moment, once a day at most, never while something
 * already plays, and not at all once the reader has opened the picker
 * themselves (lib/player/chantAsk.ts, chantAskLater). Returns whether the
 * card is up and how to put it away. Mounted once per prayer screen, by its
 * Pray with control (components/player/PrayWith.tsx), which puts it away as
 * it opens the picker.
 */
export function useChantAsk(playing: boolean, enabled = true): { asking: boolean; dismiss: () => void } {
  const [asking, setAsking] = useState(false);
  const playingRef = useRef(playing);
  /** Calls the question off before it comes. */
  const callOff = useRef<() => void>(() => {});
  useEffect(() => {
    playingRef.current = playing;
  }, [playing]);

  useEffect(() => {
    // A screen that keeps the question away never schedules it, so the day's one question is not spent there.
    if (!enabled) return;
    const off = chantAskLater(ASK_AFTER_MS, () => playingRef.current, () => setAsking(true));
    callOff.current = off;
    return off;
  }, [enabled]);

  // Put away, or answered before it came: it does not come on this screen.
  const dismiss = useCallback(() => {
    callOff.current();
    setAsking(false);
  }, []);
  return { asking: asking && !playing, dismiss };
}
