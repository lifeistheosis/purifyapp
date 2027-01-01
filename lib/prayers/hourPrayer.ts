// The prayer of an hour: its name, its minutes and where it opens. Pure.
//
// Which of the three it is, the clock says (./ruleForHour.ts). A rule of the reader's own stands before it where it has
// that half (./myRule.ts, todayRuleCard). Whatever offers the hour's prayer takes its words from here: Today's first
// screen and the script before it, the apps' rows and the widgets. Where it opens on this device is ./prayerDoor.ts.

import { MY_RULE_IDS, todayRuleCard, type MyRule } from "@/lib/prayers/myRule";
import type { HourRuleId } from "@/lib/prayers/ruleForHour";
import { getRuleMeta } from "@/lib/prayers/rules";

export type HourPrayer = {
  /** The id its marks are kept under (./storage.ts). */
  id: string;
  /** The part of the day it belongs to: a reader's own morning rule is the morning's at noon too. */
  part: HourRuleId;
  href: string;
  titleKey: string;
  minutes: number | null;
};

/** What the screens that offer a prayer of the day call it. */
export function prayerTitleKey(id: string): string {
  if (id === "morning") return "today.prayNow.morningFallback";
  if (id === "evening") return "today.prayNow.eveningFallback";
  return `prayers.rule.${id}.title`;
}

/** The day's own prayer, or the half of the reader's rule that stands in its place (`mine`, from todayRuleCard). */
export function hourPrayer(ruleId: HourRuleId, mine: { part: "morning" | "evening"; href: string; minutes: number } | null): HourPrayer {
  if (mine) {
    return {
      id: MY_RULE_IDS[mine.part],
      part: mine.part,
      href: mine.href,
      titleKey: mine.part === "evening" ? "prayers.mine.eveningTitle" : "prayers.mine.morningTitle",
      minutes: mine.minutes || null,
    };
  }
  const meta = getRuleMeta(ruleId);
  return {
    id: ruleId,
    part: ruleId,
    href: meta?.href ?? `/prayers/${ruleId}`,
    titleKey: prayerTitleKey(ruleId),
    minutes: meta?.estimatedMinutes ?? null,
  };
}

/** The same, from the reader's whole rule. */
export const prayerFor = (ruleId: HourRuleId, rule: MyRule): HourPrayer => hourPrayer(ruleId, todayRuleCard(rule, ruleId));
