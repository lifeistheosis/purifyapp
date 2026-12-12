import type { Prayer, Rule } from "@/lib/prayers/types";

/**
 * The prayers in modern English (2.1, the owner's word of 2026-12-12: "add it
 * in the settings of the prayers"). Each overlay is made by
 * scripts/modern-english.mjs from exact changes to the traditional text
 * (docs/editorial/modern-english/changes.json: Thee to You, the old verb
 * forms, meet, wroth, unto, and nothing else), and holds only the fields of
 * a prayer that change. A reader who picks Modern in Settings, Prayers prays
 * the traditional rule with its overlay laid over it; every other reader, and
 * every rule without one, prays the traditional text as before.
 *
 * Marked awaiting clergy review (docs/editorial-standards.md, Clergy /
 * theological review, item 37). lib/prayers/__tests__/modernEnglish.test.ts
 * holds every overlay to its changes, to the Church's own words, and to a
 * loader here.
 */
export type ModernOverlay = {
  /** The traditional file it is laid over. */
  basis: string;
  /** What a reader sees under Sources: our modern English, and the traditional text's own source. */
  source: string;
  review: { status: "awaiting-clergy-review"; drafted: string; basis: string };
  /** By prayer id: only the fields that change. */
  prayers: Record<string, Partial<Pick<Prayer, "title" | "instruction" | "text">>>;
};

/** Each rule file with an overlay, loaded on the device when a reader has picked Modern. */
export const MODERN_FILES: Readonly<Record<string, () => Promise<ModernOverlay>>> = {
  "rules/morning.json": () => import("@/data/prayers/modern/rules/morning.json").then((m) => m.default as ModernOverlay),
  "rules/evening.json": () => import("@/data/prayers/modern/rules/evening.json").then((m) => m.default as ModernOverlay),
};

/**
 * The rule with its overlay laid over it: each prayer's changed fields taken
 * from the overlay, everything else (its id, its place, its cross marks, its
 * audio) kept, and the rule's source line our own, which names the
 * traditional text's.
 */
export function applyModern(rule: Rule, overlay: ModernOverlay): Rule {
  return {
    ...rule,
    source: overlay.source,
    prayers: rule.prayers.map((p) => {
      const o = overlay.prayers[p.id];
      return o ? { ...p, ...o } : p;
    }),
  };
}
