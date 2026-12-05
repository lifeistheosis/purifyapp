// The heresies archive (v8.5). A companion to the Topics index and the
// Councils registry: where Topics confess what the Fathers taught and the
// Councils define what the Church received, this layer profiles the chief
// errors the Ecumenical Councils condemned.
//
// Like Topics, this is a *thin index*. The `definition` and `response` of
// each heresy are editorial in-house prose, written for an enquirer in plain
// English, exactly like the council `condemned` bullets and the topic
// definitions. No heretical text is hosted. Every *quotation* is a verbatim
// deep-link (via `refutedBy`) into a patristic work that already lives in
// data/saints/{slug}/{work}.json, reusing the same TopicCitation shape and
// the same "drop unresolvable, never fake" discipline as the Topics page.
//
// Cross-references are by slug and are verified at build time:
//   - condemnedBy → a council slug in lib/councils/councils.ts
//   - relatedTopic → a topic slug in data/topics/
//   - relatedHeresies → a heresy slug in data/heresies/
//   - refutedBy → a (saintSlug, workSlug, sectionN) that resolves to a real
//     section of a hosted work.
//
// The first batch is the seven conciliar heresies, one per Ecumenical
// Council. Refutation coverage is uneven and honest: where the corpus
// already holds a Father's verbatim answer to the error, it is cited; where
// it does not (Macedonianism, Origenism, Monothelitism, Iconoclasm), the
// profile ships with its definition, its condemning council, and its
// orthodox mirror, and the "Refuted by the Fathers" column is simply absent.
// A later patch can add citations as the relevant works are confirmed hosted.

import "server-only";

import type { TopicCitation } from "@/lib/topics/topics";

import { allHeresyFiles } from "./load";

export type Heresy = {
  /** URL slug, e.g. "arianism". */
  slug: string;
  /** Display name, e.g. "Arianism". */
  name: string;
  /** Alternate names, shown as a subtitle when present. */
  alsoCalled?: string[];
  /** Century descriptor, shown in the hero and used for archive grouping. */
  era: string;
  /** The heresiarch or principal teacher, e.g. "Arius, presbyter of Alexandria". */
  heresiarch: string;
  /** One-line summary for the archive card. */
  shortBio: string;
  /**
   * Plain-English account of the error, written for an enquirer. Editorial
   * in-house prose, descriptive and non-polemical, like the council
   * `condemned` bullets.
   */
  definition: string;
  /**
   * The Church's answer to the error, editorial in-house prose (the analogue
   * of a topic's `tradition`). Points the reader to the orthodox confession.
   */
  response: string;
  /** Council slugs that condemned it → /councils/{slug}. Must exist in COUNCILS. */
  condemnedBy: string[];
  /** The orthodox mirror → /topics/{slug}. Must exist in data/topics/. */
  relatedTopic?: string;
  /** Other heresy slugs in this registry, for "see also". */
  relatedHeresies?: string[];
  /**
   * Verbatim deep-links into hosted patristic works that refute the error.
   * Reuses the TopicCitation shape; stance is always "refutes" here. May be
   * empty when the corpus does not yet hold a verbatim refutation.
   */
  refutedBy: TopicCitation[];
  curatedBy?: string;
  curatedOn?: string;
};

// From 2.0 every heresy is a file in data/heresies, read by ./load.ts: the
// seven of v8.5, every other error a received council names (1.8), and those
// added since. The archive is ordered by the century each arose.
export const HERESIES: Heresy[] = allHeresyFiles().map((f) => ({
  slug: f.slug,
  name: f.name,
  ...(f.alsoCalled ? { alsoCalled: f.alsoCalled } : {}),
  era: f.era,
  heresiarch: f.heresiarch,
  shortBio: f.shortBio,
  definition: f.definition,
  response: f.response,
  condemnedBy: f.condemnedBy,
  ...(f.relatedTopic ? { relatedTopic: f.relatedTopic } : {}),
  ...(f.relatedHeresies ? { relatedHeresies: f.relatedHeresies } : {}),
  refutedBy: f.refutedBy,
  ...(f.curatedBy ? { curatedBy: f.curatedBy } : {}),
  ...(f.curatedOn ? { curatedOn: f.curatedOn } : {}),
}));

export function getHeresy(slug: string): Heresy | null {
  return HERESIES.find((h) => h.slug === slug) ?? null;
}
