"use client";

import { useMemo } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { MetanyLine } from "@/components/prayers/MetanyLine";
import { PrayerRuleReader } from "@/components/prayers/PrayerRuleReader";
import { RecordPrayerOpened } from "@/components/prayers/RecordPrayerOpened";
import { MyRuleReader } from "@/components/prayers/mine/MyRuleReader";
import { PrayerAsked, PrayerOver, WhileOpen, type Asked } from "@/components/prayers/screen/over";
import { readPrayerEnglish } from "@/lib/prayers/english";
import { libraryRule, libraryRules } from "@/lib/prayers/library";
import { modernFileFor } from "@/lib/prayers/modern";
import type { PrayerDoor } from "@/lib/prayers/screenDoors";
import { holdModern, modernHeld, useModernRule } from "@/lib/prayers/useModernRule";
import { readMyRule } from "@/lib/prayers/useMyRule";

/** The files whose modern English the prayer needs, for a reader who prays in it (lib/prayers/modern.ts). */
function modernFiles(door: PrayerDoor): string[] {
  if (readPrayerEnglish() !== "modern") return [];
  if (door.kind !== "mine") return [door.file];
  return readMyRule()[door.part].flatMap((item) => (item.kind === "prayer" ? (modernFileFor(item.rule) ?? []) : []));
}

/** Reads what the prayer book does not hold itself, so that a prayer opens with its words already right. */
export const readWords = (door: PrayerDoor): Promise<void> => holdModern(modernFiles(door));

/** Whether every word of this door is here. A part of the reader's own rule may also hold nothing. */
export function hasWords(door: PrayerDoor): boolean {
  if (!modernHeld(modernFiles(door))) return false;
  if (door.kind !== "mine") return libraryRule(door.id, "en") !== null;
  return readMyRule()[door.part].some((item) => item.kind === "names" || Boolean(libraryRule(item.rule, "en")?.prayers.some((p) => p.id === item.prayer)));
}

/**
 * A prayer over Today or Prayers (2.1): what its own page would draw (app/(app)/prayers/), but its head. Until it is asked for
 * it waits, closed, and nothing is said of it: not opened, not counted. The words come
 * from the prayer book the reader's own rule is made from, in their language where it has it.
 */
export function OverPage({ door, open }: { door: PrayerDoor; open: Asked | null }) {
  const here = useMemo(() => ({ href: door.href }), [door.href]);
  // Kept as it is while only the asking changes, so the tap does not draw the words again.
  const prayer = useMemo(() => (door.kind === "mine" ? <MyRuleReader part={door.part} /> : <OfTheBook door={door} />), [door]);
  return (
    <PrayerOver value={here}>
      <PrayerAsked value={open}>{prayer}</PrayerAsked>
    </PrayerOver>
  );
}

function OfTheBook({ door }: { door: Exclude<PrayerDoor, { kind: "mine" }> }) {
  const { locale } = useTranslate();
  const entry = libraryRules(locale).find((r) => r.id === door.id)!;
  const shown = useModernRule(entry.rule, door.file, entry.lang);
  return (
    <>
      <WhileOpen>
        <RecordPrayerOpened id={door.id} titleKey={door.openedKey} href={door.href} />
      </WhileOpen>
      <PrayerRuleReader
        rule={shown.rule}
        ruleHref={door.href}
        titleKey={door.titleKey}
        contentLocale={entry.lang}
        afterHead={door.kind === "hour" ? <MetanyLine hour={door.id} /> : undefined}
      />
    </>
  );
}
