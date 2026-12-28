"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { PrayerRuleReader } from "@/components/prayers/PrayerRuleReader";
import { WhileOpen, useOverThis } from "@/components/prayers/screen/over";
import { RecordPrayerOpened } from "@/components/prayers/RecordPrayerOpened";
import { goToPrayer } from "@/components/prayers/service/useLitLine";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { libraryRules } from "@/lib/prayers/library";
import { applyModern, modernFileFor } from "@/lib/prayers/modern";
import { MY_RULE_IDS, composeRule, type MyRulePart } from "@/lib/prayers/myRule";
import { useModernOverlays } from "@/lib/prayers/useModernRule";
import { PRAYER_SCREEN } from "@/lib/prayers/screen";
import { useMyRule } from "@/lib/prayers/useMyRule";
import { useIntentions } from "@/lib/prayers/storage";
import { useMounted } from "@/lib/useMounted";

const TITLE_KEY: Record<MyRulePart, string> = {
  morning: "prayers.mine.morningTitle",
  evening: "prayers.mine.eveningTitle",
};

/**
 * A part of the reader's own rule, prayed (1.7): composed on the device from
 * the reader's choice and the prayer book's own words (lib/prayers/myRule.ts),
 * and read in the prayer reader like any rule, with its icon, Begin, Pray
 * with, each prayer line by line under its own source, and Mark prayed.
 * Marking every prayer keeps the day under mine-morning or mine-evening, so
 * the streak counts it as it counts the Morning Rule. An empty part says so
 * and leads back to the builder.
 */
export function MyRuleReader({ part }: { part: MyRulePart }) {
  const { t, locale } = useTranslate();
  const mounted = useMounted();
  const mine = useMyRule();
  const living = useIntentions("living");
  const departed = useIntentions("departed");
  const titleKey = TITLE_KEY[part];
  // A prayer brought from a rule in English is prayed in the English the
  // reader picked in Settings, Prayers (2.1, lib/prayers/modern.ts).
  const overlays = useModernOverlays(mine[part].map((item) => (item.kind === "prayer" ? modernFileFor(item.rule) : undefined)));

  const composed = useMemo(
    () =>
      composeRule(
        part,
        mine[part],
        (id) => {
          const entry = libraryRules(locale).find((r) => r.id === id);
          if (!entry) return null;
          const file = entry.lang === "en" ? modernFileFor(id) : undefined;
          const overlay = file ? overlays[file] : undefined;
          return overlay ? applyModern(entry.rule, overlay) : entry.rule;
        },
        { living, departed },
        {
          title: t(titleKey),
          namesTitle: t("prayers.mine.names"),
          namesInstruction: t("prayers.mine.namesInstruction"),
          namesNone: t("prayers.mine.namesNone"),
          living: t("prayers.diptychs.livingHeading"),
          departed: t("prayers.diptychs.reposedHeading"),
        },
      ),
    [part, mine, locale, overlays, living, departed, t, titleKey],
  );

  // Your rule today on Prayers (components/prayers/RuleToday.tsx, 1.8) opens
  // a part at one of its prayers, /prayers/personal/<part>#<step>. Until the
  // page has read the rule there is nothing to go to, so it goes once it has,
  // at once, as Begin goes (goToPrayer): the prayer's first line at the
  // reading place, lit there, and its name, just above, takes the focus. It
  // stood the prayer at the very top, under the bar, until build 81. Where the
  // prayer stands in a screen of its own (2.1), the screen opens there itself
  // (components/prayers/screen/PrayerScreen.tsx).
  const over = useOverThis();
  const landed = useRef(false);
  const steps = composed.rule.prayers.length;
  useEffect(() => {
    if (PRAYER_SCREEN || !mounted || steps === 0 || landed.current) return;
    landed.current = true;
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (id) goToPrayer(id, { smooth: false });
  }, [mounted, steps]);

  // The rule lives on the device: nothing to show until the page has read it.
  if (!mounted) return over ? null : <div aria-hidden className="min-h-[60vh]" />;

  if (composed.rule.prayers.length === 0) {
    if (over) return null;
    return (
      <div className="mx-auto flex max-w-[640px] flex-col items-center py-16 text-center">
        <h1 id="prayer-title" className="text-title font-bold leading-[1.12] text-paper">
          {t(titleKey)}
        </h1>
        <p className="mt-3 max-w-[40ch] font-sans text-detail leading-[1.6] text-paper/65">{t("prayers.mine.partEmpty")}</p>
        <Link
          href="/prayers/personal"
          className="tap-press mt-6 inline-flex min-h-12 items-center gap-1.5 rounded-pill bg-paper px-7 font-sans text-ui font-semibold text-night"
        >
          {t("prayers.mine.build")}
          <ChevronRight size={15} className="shrink-0 rtl:-scale-x-100" />
        </Link>
      </div>
    );
  }

  return (
    <>
      <WhileOpen>
        <RecordPrayerOpened id={MY_RULE_IDS[part]} titleKey={titleKey} href={`/prayers/personal/${part}`} />
      </WhileOpen>
      <PrayerRuleReader
        rule={composed.rule}
        ruleHref={`/prayers/personal/${part}`}
        titleKey={titleKey}
        artId={MY_RULE_IDS[part]}
        contentLocale={locale === "de" ? "de" : "en"}
        // When Your rule is today's step of a reader's first week (2.0, off for readers), saying a
        // rule of their own through keeps the day (the owner's "do all" of 2026-11-23).
        dayStep="yourRule"
      />
      {composed.missing > 0 && !over ? (
        <p className="mx-auto mt-6 max-w-[640px] font-sans text-caption text-paper/50">{t("prayers.mine.missingNote")}</p>
      ) : null}
    </>
  );
}
