import { getRuleMeta } from "@/lib/prayers/rules";
import type { Prayer, Rule } from "@/lib/prayers/types";

/**
 * The prayers in modern English (2.1, the owner's word of 2026-12-12: "add it
 * in the settings of the prayers", then "yes do the rest of the prayers").
 * Each overlay is made by scripts/modern-english.mjs from exact changes to the
 * traditional text (docs/editorial/modern-english/changes.json: You for Thee,
 * today's verb forms and word order, the plain meaning of words that have
 * left the language, and nothing else), and holds only the fields of a prayer
 * that change; an Hour's holds its borrowed prayers too, as the Hour joins
 * them (lib/prayers/hours.ts). A reader who picks Modern in Settings, Prayers
 * prays the traditional rule with its overlay laid over it; every other
 * reader, and every rule without one, prays the traditional text as before.
 *
 * Marked awaiting clergy review (docs/editorial-standards.md, Clergy /
 * theological review, item 37). lib/prayers/__tests__/modernEnglish.test.ts
 * holds every overlay to its changes, to the Church's own words, and to a
 * loader here.
 */
/** A prayer's changed fields; its cross marks change with the lines they open. */
export type ModernPrayer = Partial<Pick<Prayer, "title" | "instruction" | "text" | "refrain" | "variants" | "cross">>;

export type ModernReview = { status: "awaiting-clergy-review"; drafted: string; basis: string };

export type ModernOverlay = {
  /** The traditional file it is laid over. */
  basis: string;
  /** What a reader sees under Sources: our modern English, and the traditional text's own source. */
  source: string;
  /** The rule's About, where it said the words are the printing's own: over these it no longer does. */
  intro?: string;
  review: ModernReview;
  /** By prayer id: only the fields that change. */
  prayers: Record<string, ModernPrayer>;
};

/** Learn to pray's lessons: the prayer each quotes, by lesson id; the lessons' own words never change. */
export type ModernLessons = { basis: string; review: ModernReview; lessons: Record<string, { prayer: string }> };

const load = (m: { default: unknown }) => m.default as ModernOverlay;

/** Each prayer file with an overlay, loaded on the device when a reader has picked Modern. */
export const MODERN_FILES: Readonly<Record<string, () => Promise<ModernOverlay>>> = {
  "rules/morning.json": () => import("@/data/prayers/modern/rules/morning.json").then(load),
  "rules/evening.json": () => import("@/data/prayers/modern/rules/evening.json").then(load),
  "rules/midday.json": () => import("@/data/prayers/modern/rules/midday.json").then(load),
  "rules/upon-waking.json": () => import("@/data/prayers/modern/rules/upon-waking.json").then(load),
  "rules/before-meals.json": () => import("@/data/prayers/modern/rules/before-meals.json").then(load),
  "rules/after-meals.json": () => import("@/data/prayers/modern/rules/after-meals.json").then(load),
  "rules/before-sleep.json": () => import("@/data/prayers/modern/rules/before-sleep.json").then(load),
  "rules/protection.json": () => import("@/data/prayers/modern/rules/protection.json").then(load),
  "rules/repentance.json": () => import("@/data/prayers/modern/rules/repentance.json").then(load),
  "rules/lent-ephrem.json": () => import("@/data/prayers/modern/rules/lent-ephrem.json").then(load),
  "rules/pascha.json": () => import("@/data/prayers/modern/rules/pascha.json").then(load),
  "rules/creed.json": () => import("@/data/prayers/modern/rules/creed.json").then(load),
  "rules/lords-prayer.json": () => import("@/data/prayers/modern/rules/lords-prayer.json").then(load),
  "rules/pre-communion.json": () => import("@/data/prayers/modern/rules/pre-communion.json").then(load),
  "rules/thanksgiving.json": () => import("@/data/prayers/modern/rules/thanksgiving.json").then(load),
  "rules/departed.json": () => import("@/data/prayers/modern/rules/departed.json").then(load),
  "hours/first-hour.json": () => import("@/data/prayers/modern/hours/first-hour.json").then(load),
  "hours/third-hour.json": () => import("@/data/prayers/modern/hours/third-hour.json").then(load),
  "hours/sixth-hour.json": () => import("@/data/prayers/modern/hours/sixth-hour.json").then(load),
  "hours/ninth-hour.json": () => import("@/data/prayers/modern/hours/ninth-hour.json").then(load),
  "hours/compline.json": () => import("@/data/prayers/modern/hours/compline.json").then(load),
  "akathists/theotokos.json": () => import("@/data/prayers/modern/akathists/theotokos.json").then(load),
};

export const MODERN_LESSONS = (): Promise<ModernLessons> =>
  import("@/data/prayers/modern/learning/lessons.json").then((m) => m.default as unknown as ModernLessons);

/** The overlay file for a rule of the prayer book, by its id (a registry rule, or an Hour by its slug), if it has one. */
export function modernFileFor(ruleId: string): string | undefined {
  const file = getRuleMeta(ruleId)?.file ?? `hours/${ruleId}.json`;
  return file in MODERN_FILES ? file : undefined;
}

/**
 * The rule with its overlay laid over it: each prayer's changed fields taken
 * from the overlay, everything else (its id, its place, its cross marks, its
 * audio) kept, and the rule's source line our own, which names the
 * traditional text's. About follows where it speaks of whose words these are.
 */
export function applyModern(rule: Rule, overlay: ModernOverlay): Rule {
  return {
    ...rule,
    source: overlay.source,
    ...(overlay.intro ? { intro: overlay.intro } : {}),
    prayers: rule.prayers.map((p) => {
      const o = overlay.prayers[p.id];
      return o ? { ...p, ...o } : p;
    }),
  };
}
