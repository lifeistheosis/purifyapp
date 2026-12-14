import type { FastKind } from "./orthodox";

/**
 * What a fast day leaves out, said plainly beside what it allows.
 *
 * Every fast rule line already says what is allowed ("Wine and oil allowed",
 * "Fish allowed on weekdays") or, on a strict day, what is not ("No meat,
 * dairy, fish, wine, or oil"). Readers asked for the other half on the days
 * that only say what is allowed: which foods are kept from. The owner said
 * yes to it for 1.7 on 2026-10-15.
 *
 * So a line is returned only where the rule line does not already say it:
 * a strict day already names everything it keeps from, and a day with no
 * fast keeps from nothing. Eggs are named, as they are part of the dairy
 * that a fast keeps from and a reader new to fasting may not know it. The
 * reader's priest still guides the rest, as every fast line in the app says.
 */
export type FastNotAllowedKey = "calendar.fast.not.wineOil" | "calendar.fast.not.fish" | "calendar.fast.not.fast";

export function fastNotAllowedKey(kind: FastKind): FastNotAllowedKey | null {
  switch (kind) {
    case "wine-oil":
      return "calendar.fast.not.wineOil";
    case "fish":
      return "calendar.fast.not.fish";
    case "fast":
      return "calendar.fast.not.fast";
    default:
      // strict and meat-free: the rule line names it already; fast-free and
      // normal: nothing is kept from.
      return null;
  }
}

/**
 * The fast days whose title says all their line would (2.1, the fifty, found on the export; his word "do
 * recommended"): "Apostles' Fast, wine and oil" over "Wine and oil allowed.", "No fast" over "No fast
 * scheduled for this day." No line is drawn under them, on Today, the Fast screen or the calendar. Every
 * other day's line says only what its title does not, in every catalog (lib/calendar/__tests__/fastFoods.test.ts).
 */
export const TITLE_SAYS_ALL: ReadonlySet<string> = new Set(["apostlesWedFri", "dormitionWineOil", "lentWineOil", "noFast"]);

/** The key of the line under a fast day's title, or null where the title says it all. */
export function fastRuleKey(ruleId: string): `calendar.fast.${string}.rule` | null {
  return TITLE_SAYS_ALL.has(ruleId) ? null : `calendar.fast.${ruleId}.rule`;
}

/**
 * Whether a fast's rule line opens by saying its label again ("Nativity Fast.
 * Fish allowed on weekdays..." under "Nativity Fast, fish allowed"): the day's
 * card then shows the label alone, since the day's own rule is the label (his
 * yes of 2026-12-14 to the minimalist batch, 5: the fast said once). Read in
 * the reader's language: the label's words before its first comma against the
 * rule's first sentence.
 */
export function ruleRestatesLabel(label: string, rule: string): boolean {
  const lead = label.split(/[,،，]/)[0]?.trim().toLocaleLowerCase() ?? "";
  const first = rule.split(/[.。]\s/)[0]?.replace(/[.。]$/, "").trim().toLocaleLowerCase() ?? "";
  return lead.length > 0 && lead === first;
}

