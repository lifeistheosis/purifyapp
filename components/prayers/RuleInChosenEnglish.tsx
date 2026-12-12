"use client";

import type { ComponentProps } from "react";

import { useModernRule } from "@/lib/prayers/useModernRule";

import { PrayerRuleReader } from "@/components/prayers/PrayerRuleReader";

/**
 * A rule written in English alone (the Hours, the Akathist), prayed in the
 * English the reader picked in Settings, Prayers (2.1): the traditional text,
 * or its modern English laid over it (lib/prayers/modern.ts), drawn anew when
 * it comes. The rules that have German pass through RuleInReadersLanguage,
 * which does the same over its English.
 */
export function RuleInChosenEnglish({ file, rule, ...reader }: { file: string } & ComponentProps<typeof PrayerRuleReader>) {
  const shown = useModernRule(rule, file, "en");
  return <PrayerRuleReader key={shown.modern ? "modern" : "traditional"} rule={shown.rule} {...reader} />;
}
