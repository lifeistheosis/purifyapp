// Akathist registry: one corpus so far, room for more. Each akathist is a
// Rule (kind "akathist") whose stanzas carry their own refrains: "Hail, O
// Bride Unwedded!" (or its other wordings) closes the first kontakion and the
// ikoi, "Alleluia" the other kontakia, so no refrain is set for the whole
// hymn. The prayer page names each stanza by the Church's own word for it in
// the reader's language (prayers.akathist.kontakion, prayers.akathist.ikos).

import type { Rule } from "@/lib/prayers/types";
import theotokos from "@/data/prayers/akathists/theotokos.json";

export type AkathistMeta = {
  slug: string;
  title: string;
  subtitle?: string;
  feastDays?: string[];
  intro: string;
  estimatedMinutes: number;
  stanzas: number;
};

const REGISTRY: { slug: string; data: Rule }[] = [
  { slug: "theotokos", data: theotokos as Rule },
];

/**
 * Where "the akathists" open (2.1; his word, 2026-12-11: "No single page for
 * single item stuff ... if it's a prayer, it's going to go in the prayer
 * section, and then it's going to have the individual prayer, not 2 separate
 * pages of the prayer of the same prayer"): the one akathist's own page while
 * the registry holds one, and their list once it holds two or more. Prayers'
 * tile, the prayer book's row and search all open this; the list page sends a
 * reader on to it while there is one (app/(app)/prayers/akathists/page.tsx).
 */
export const AKATHISTS_HREF: string = REGISTRY.length === 1 ? `/prayers/akathists/${REGISTRY[0].slug}` : "/prayers/akathists";

export function listAkathists(): AkathistMeta[] {
  return REGISTRY.map(({ slug, data }) => ({
    slug,
    title: data.title,
    subtitle: data.subtitle,
    intro: data.intro,
    estimatedMinutes: data.estimatedMinutes,
    stanzas: data.prayers.length,
  }));
}

export function getAkathist(slug: string): Rule | null {
  return REGISTRY.find((r) => r.slug === slug)?.data ?? null;
}

/** The akathist's name in the catalogs, in the reader's language. */
export function akathistTitleKey(slug: string): string {
  return `prayers.akathist.${slug}.title`;
}
