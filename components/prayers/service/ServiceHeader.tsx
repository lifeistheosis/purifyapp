"use client";

import { useState } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { PrayWith } from "@/components/player/PrayWith";
import { ArtPlate } from "@/components/prayers/ArtPlate";
import { Sheet } from "@/components/ui/Sheet";
import { ShareButton } from "@/components/ui/ShareButton";
import { Bookmark } from "@/components/ui/icons/Bookmark";
import { Check } from "@/components/ui/icons/Check";
import { Info } from "@/components/ui/icons/Info";
import type { Rule } from "@/lib/prayers/types";
import { textDir } from "@/lib/i18n/textDir";
import { serviceHeadArt } from "@/lib/prayers/serviceArt";

/**
 * The head of a prayer page (1.7, the owner's note 16): the prayer's icon on
 * its dark plate, its name, how long it is, and the way in, on the first
 * screen of a phone, as a chant's page and a walked book's page begin.
 *
 *  - Begin goes to the first prayer. It always begins: a prayer page keeps
 *    no place and offers no "continue" (the owner, 2026-10-16: no retention
 *    loops inside prayers).
 *  - Share, and the bookmark that keeps the whole rule in Saved, drawn as
 *    the app's icons, never as characters.
 *
 * Redrawn for 1.9 (build 89 note 7, his words: "I don't like the share
 * button like that. I don't like the bookmark button like that. And I don't
 * like the beginning button looking like that"): one way in, Begin, wide and
 * plain, and on either side of it the two quiet marks as one pair, Save and
 * Share, round, 44px, alike.
 *
 * Redrawn again for 2.1 (designs-2, his yes of 2026-12-18: "yes to both"): on
 * a phone the icon fills the head from the screen's top, under the clear bar
 * the route mounts (MobileTopBar overlay), and melts into the page, the name
 * standing on its foot; a tablet and a computer keep the plate. Begin stands
 * alone and wide, and under it the page's quiet actions as equal tiles, each
 * its mark over its word: Save, Share and, on a phone, About (on a computer
 * the words stand under the head). The count says "parts": one service made
 * of its parts, not prayers to choose from.
 *  - Pray with: chant for everyone, ambience with Plus (components/player/
 *    PrayWith.tsx).
 *  - What the prayer is and how it is prayed: on a phone in a sheet, so the
 *    head stays one screen; beside it on a computer.
 *
 * The page's one h1 is here; the slim bar above (MobileTopBar, mounted by
 * the route) takes the name once it has scrolled away.
 */
export function ServiceHeader({
  rule,
  title,
  titleId,
  artId,
  kept,
  bookmarked,
  onBookmark,
  onBegin,
  onReset,
  contentLang,
  notInYourLanguage,
}: {
  rule: Rule;
  title: string;
  titleId: string;
  artId: string;
  /** Kept today, on this device or another: the quiet done mark, never a count. */
  kept: boolean;
  bookmarked: boolean;
  /** Absent where the page cannot be kept whole in Saved. */
  onBookmark?: () => void;
  onBegin: () => void;
  /**
   * Takes back the day's mark, beside the mark itself: it stood under "The rule is complete for
   * today", where a thumb rests after the last prayer, one stray tap from undoing the day (2.1, the
   * fifty, 7, his yes of 2026-12-14). Absent before the page knows the day's marks.
   */
  onReset?: () => void;
  /** The language the prayers' words are in. */
  contentLang: string;
  /** The reader's language has no wording of these prayers yet. */
  notInYourLanguage: boolean;
}) {
  const { t, tn } = useTranslate();
  const [about, setAbout] = useState(false);
  const head = serviceHeadArt(artId);
  const meta = [
    t("prayers.reader.aboutMin", { min: rule.estimatedMinutes }),
    tn("prayers.reader.partCount", rule.prayers.length),
    rule.jurisdiction,
  ].filter(Boolean);

  return (
    <header className="flex flex-col items-center text-center">
      {/* The phone's head: the icon from the screen's top, under the clear bar (.under-topbar), melting into the
          page (.picture-melt), as a chant's page does. The section's own padding is taken back so it runs edge
          to edge. A tablet and a computer keep the plate. */}
      <div data-prayer-head-picture="" className="under-topbar relative -mx-5 -mt-8 w-[calc(100%+2.5rem)] md:hidden">
        {/* eslint-disable-next-line @next/next/no-img-element -- the app's own file, as ArtPlate draws it */}
        <img src={head.src} alt="" fetchPriority="high" decoding="async" style={{ objectPosition: head.focus }} className="picture-melt aspect-[4/5] max-h-[62svh] w-full object-cover" />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-night/80 to-transparent" />
      </div>
      <ArtPlate id={artId} size="md" className="hidden shadow-[0_24px_60px_-24px_rgba(0,0,0,0.75)] md:block" />
      <h1
        id={titleId}
        className="doctrine-shadow relative -mt-16 text-title font-bold leading-[1.12] tracking-[-0.01em] text-paper text-balance md:mt-6 md:text-heading"
      >
        {title}
      </h1>
      {rule.subtitle ? (
        <p lang={contentLang} dir={textDir(contentLang)} className="doctrine-shadow relative mt-2 max-w-[44ch] font-serif text-detail italic leading-[1.55] text-paper/70">
          {rule.subtitle}
        </p>
      ) : null}
      <p className="mt-2 font-sans text-caption text-paper/50">{meta.join(" · ")}</p>
      {kept ? (
        <p className="mt-2 inline-flex items-center gap-1.5 font-sans text-caption font-semibold text-paper/80">
          <Check size={14} className="shrink-0" />
          {t("shop.prayedToday")}
          {onReset ? (
            <>
              <span aria-hidden className="text-paper/55">·</span>
              <button
                type="button"
                onClick={onReset}
                data-rule-reset=""
                className="tap-press hit-44 font-medium text-paper/55 hover:text-paper"
              >
                {t("prayers.rope.reset")}
              </button>
            </>
          ) : null}
        </p>
      ) : null}

      {/* Begin alone, wide, the one white thing on the screen; under it the quiet actions as equal tiles
          (.prayer-tile), each its mark over its word. Two or three, they share the row evenly: About is the
          phone's (and a tablet's in the apps), as the words stand under the head on a computer. */}
      <div data-service-actions="" className="mt-7 w-full max-w-[360px]">
        <button
          type="button"
          onClick={onBegin}
          className="tap-press inline-flex min-h-[52px] w-full items-center justify-center rounded-[16px] bg-paper px-6 font-sans text-ui font-semibold text-night shadow-[0_14px_30px_-14px_rgba(0,0,0,0.7)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper"
        >
          {t("today.prayNow.begin")}
        </button>
        <div data-service-tiles="" className="mt-3 flex gap-2.5">
          {onBookmark ? (
            <button
              type="button"
              onClick={onBookmark}
              aria-pressed={bookmarked}
              className="prayer-tile tap-press"
            >
              <Bookmark size={20} filled={bookmarked} />
              <span>{bookmarked ? t("prayers.reader.bookmarked") : t("common.save")}</span>
            </button>
          ) : null}
          <ShareButton title={title} tile />
          {rule.intro ? (
            <button
              type="button"
              onClick={() => setAbout(true)}
              aria-haspopup="dialog"
              className="prayer-tile tap-press md:hidden native-md-flex"
            >
              <Info size={20} />
              <span>{t("chants.tab.about")}</span>
            </button>
          ) : null}
        </div>
      </div>

      <PrayWith className="mt-5 justify-center" />

      {notInYourLanguage ? (
        <p className="mt-3 font-sans text-caption text-paper/50">{t("prayers.reader.notInYourLanguage")}</p>
      ) : null}

      {rule.intro ? (
        <>
          {/* A computer has the room: the words stand under the head. A
              tablet in the apps keeps the phone's sheet. */}
          <p
            lang={contentLang} dir={textDir(contentLang)}
            className="mt-8 hidden max-w-[60ch] text-start font-serif text-body leading-[1.75] text-paper/70 md:block native-md-hidden"
          >
            {rule.intro}
          </p>
          <Sheet open={about} onClose={() => setAbout(false)} title={t("prayers.reader.aboutThis")}>
            <p lang={contentLang} dir={textDir(contentLang)} className="font-serif text-body leading-[1.75] text-paper/80">
              {rule.intro}
            </p>
          </Sheet>
        </>
      ) : null}
    </header>
  );
}
