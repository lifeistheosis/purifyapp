"use client";

import { useState } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { PrayWith } from "@/components/player/PrayWith";
import { StageIcon } from "@/components/prayers/StageIcon";
import { Sheet } from "@/components/ui/Sheet";
import { ShareButton } from "@/components/ui/ShareButton";
import { Bookmark } from "@/components/ui/icons/Bookmark";
import { Check } from "@/components/ui/icons/Check";
import { Info } from "@/components/ui/icons/Info";
import { textDir } from "@/lib/i18n/textDir";
import { headIcon } from "@/lib/prayers/headIcon";
import type { Rule } from "@/lib/prayers/types";

/**
 * The head of a prayer's page, drawn anew for 2.1 (N25, Ven's word for the whole Prayers section: "i want a full redesign").
 * From the top: the prayer's icon whole on the page, its name, one quiet line (how long it is, its parts and, once prayed,
 * "Prayed today"), Begin, and under it what else can be done, each thing once. It is one still screen on a phone; where
 * everything stands and how it fits: components/prayers/prayer-pages.css.
 *
 *  - The icon is the one its row wears in the prayer book (lib/prayers/headIcon.ts), and it is what flies here from there
 *    (lib/ui/routeMotion.ts). Until 2.1 an icon lay under the clear bar and the name over its foot, so the buttons of the bar
 *    and the letters stood on faces.
 *  - Begin always begins: a prayer's page keeps no place and never says "continue" (the owner, 2026-10-16: no retention loops
 *    inside prayers). Prayed today, it says "Pray again" and steps back; it clears today's ticks, so the prayer begins from
 *    its top, and the day stays kept (his word of 2026-12-20: "Reset" read like undo).
 *  - Save, Share and About are plain, each its mark beside its word, with no box (his yes of 2026-12-20: "the page has one
 *    thing to do").
 *  - Pray with: a chant for everyone, ambience with Plus (components/player/PrayWith.tsx).
 *  - What the prayer is stands behind About on every screen (his note, 2026-12-23).
 *
 * The page's one h1 is here; the bar above (MobileTopBar, mounted by the route) takes the name once it has scrolled away.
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
  /** Whose icon it is (lib/prayers/headIcon.ts). */
  artId: string;
  /** Kept today, on this device or another: said once, never a count. */
  kept: boolean;
  bookmarked: boolean;
  /** Absent where the page cannot be kept whole in Saved. */
  onBookmark?: () => void;
  onBegin: () => void;
  /** Takes back today's ticks, for a prayer prayed again. Absent before the page knows the day's marks. */
  onReset?: () => void;
  /** The language the prayers' words are in. */
  contentLang: string;
  /** The reader's language has no wording of these prayers yet. */
  notInYourLanguage: boolean;
}) {
  const { t, tn } = useTranslate();
  const [about, setAbout] = useState(false);
  const icon = headIcon(artId);
  const again = kept && Boolean(onReset);
  const facts = [
    t("today.minRead", { count: rule.estimatedMinutes }),
    // One prayer is no service made of parts.
    rule.prayers.length > 1 ? tn("prayers.reader.partCount", rule.prayers.length) : "",
  ].filter(Boolean);

  return (
    <header className="prayer-head">
      <div className="prayer-stage">
        <StageIcon icon={icon} data-prayer-head-picture="" data-carry-into="" />
      </div>
      <div className="prayer-head-words">
        <h1 id={titleId} className="prayer-name">
          {title}
        </h1>
        <p data-service-line="" className="prayer-line">
          {facts.join(" · ")}
          {kept ? (
            <>
              {" · "}
              <span data-rule-kept="" className="prayer-kept">
                <Check size={15} />
                {t("shop.prayedToday")}
              </span>
            </>
          ) : null}
        </p>

        <div data-service-actions="">
          <button
            type="button"
            onClick={() => {
              if (again) onReset?.();
              onBegin();
            }}
            data-kept={again || undefined}
            className="ui-full tap-press prayer-begin focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper"
          >
            {t(again ? "prayers.prayAgain" : "today.prayNow.begin")}
          </button>
          <div data-service-quiet="" className="prayer-head-quiet">
            {onBookmark ? (
              <button type="button" onClick={onBookmark} aria-pressed={bookmarked} className="prayer-action tap-press">
                <Bookmark size={18} filled={bookmarked} />
                {/* Save and Saved, the Bible's own pair (ChapterBookmarkButton): near enough in width in every
                    language that the mark and its word stay where the finger left them. "Bookmarked" ran 48px
                    wider in English, and the two, centred in their share of the row, jumped 24px sideways at
                    the tap (gate 2.1-4, the motion walk on six prayer pages). */}
                <span>{bookmarked ? t("common.saved") : t("common.save")}</span>
              </button>
            ) : null}
            <ShareButton title={title} action />
            {rule.intro ? (
              <button
                type="button"
                onClick={() => setAbout(true)}
                aria-haspopup="dialog"
                className="prayer-action tap-press"
              >
                <Info size={18} />
                <span>{t("prayers.reader.about")}</span>
              </button>
            ) : null}
          </div>
        </div>

        <PrayWith className="prayer-head-with" />

        {notInYourLanguage ? <p className="prayer-head-tongue">{t("prayers.reader.notInYourLanguage")}</p> : null}
      </div>

      {rule.intro ? (
        <Sheet open={about} onClose={() => setAbout(false)} title={t("prayers.reader.aboutThis")} desktop>
          <p lang={contentLang} dir={textDir(contentLang)} className="font-serif text-body leading-[1.75] text-ink">
            {rule.intro}
          </p>
        </Sheet>
      ) : null}
    </header>
  );
}
