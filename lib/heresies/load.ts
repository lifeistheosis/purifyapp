import "server-only";

import fs from "node:fs";
import path from "node:path";

import { z } from "zod";

import type { Cite } from "@/lib/citations/cite";
import { THEOLOGY_SUBJECTS } from "@/lib/theology/subjects";
import type { TopicCitation } from "@/lib/topics/topics";

/**
 * The heresies archive, read from data/heresies/<slug>.json (2.0).
 *
 * Until 2.0 the archive was written into the code (heresies.ts held the seven
 * of v8.5, conciliar.ts the errors the councils name, accountQuotes.ts the
 * quotations in their accounts). The owner, 2026-12-05: "I want you to ensure
 * their own systems is set up". Now a heresy is one file in that folder and
 * nothing here changes: the file carries the profile, the council's own
 * words against it, any council outside the Seven, the quotations in its
 * account, its place in the archive and, where the words are ours, its mark
 * for a priest. Each file is checked as it is read, and its name must be its
 * slug, so a file that does not fit stops the build with its name.
 *
 * Server only, like the chants (lib/chants/registry.server.ts): every page
 * that shows a heresy is built on the server and hands its client what it
 * shows. lib/heresies/__tests__/data.test.ts holds the folder's shape.
 */

/** Where a council's own words stand: a hosted council document's section, or a history page's quotation. */
export type Condemnation =
  | { kind: "council"; council: string; document: string; section: number; label: string; words: string }
  | { kind: "history"; event: string; label: string; source: string; words: string };

/** A council outside the Seven: named with the history page or the hosted document that tells of it. */
export type OtherCouncil = { name: string; year: string; history?: string; href?: string };

/** A quotation inside the claim or the response, with where it stands. */
export type AccountQuote = { words: string; cite: Cite };

export type HeresyReview = { status: "awaiting-clergy-review"; drafted: string };

export type HeresyFile = {
  slug: string;
  name: string;
  alsoCalled?: string[];
  era: string;
  heresiarch: string;
  shortBio: string;
  definition: string;
  response: string;
  condemnedBy: string[];
  relatedTopic?: string;
  relatedHeresies?: string[];
  refutedBy: TopicCitation[];
  curatedBy?: string;
  curatedOn?: string;
  /** Its place in the archive within its century: lower first. */
  order: number;
  condemnations: Condemnation[];
  otherCouncils?: OtherCouncil[];
  quotes?: AccountQuote[];
  /** Quotations said in our words instead, kept with where we looked. Never shown. */
  hiddenQuotes?: AccountQuote[];
  /** The subject of the faith it is filed under on Theology's map (lib/theology/subjects.ts), for an entry the 1.8 map does not list. */
  subject?: string;
  /** Ours, written as canonically as we can and waiting for a priest (docs/editorial-standards.md, item 8). */
  review?: HeresyReview;
};

const citation = z
  .object({
    saintSlug: z.string().min(1),
    workSlug: z.string().min(1),
    sectionN: z.number().int().positive(),
    paragraphIndex: z.number().int().nonnegative().optional(),
    stance: z.enum(["affirms", "refutes"]),
    gloss: z.string().optional(),
  })
  .strict();

const condemnation = z.union([
  z
    .object({
      kind: z.literal("council"),
      council: z.string().min(1),
      document: z.string().min(1),
      section: z.number().int().positive(),
      label: z.string().min(1),
      words: z.string().min(1),
    })
    .strict(),
  z
    .object({
      kind: z.literal("history"),
      event: z.string().min(1),
      label: z.string().min(1),
      source: z.string().min(1),
      words: z.string().min(1),
    })
    .strict(),
]);

const quote = z.object({ words: z.string().min(1), cite: z.object({ kind: z.string() }).passthrough() }).strict();

export const heresyFileSchema = z
  .object({
    slug: z.string().regex(/^[a-z0-9-]+$/),
    name: z.string().min(1),
    alsoCalled: z.array(z.string().min(1)).optional(),
    era: z.string().regex(/^\d{1,2}(st|nd|rd|th)(–\d{1,2}(st|nd|rd|th))? century$/),
    heresiarch: z.string().min(1),
    shortBio: z.string().min(1),
    definition: z.string().min(40),
    response: z.string().min(40),
    condemnedBy: z.array(z.string().min(1)),
    relatedTopic: z.string().min(1).optional(),
    relatedHeresies: z.array(z.string().min(1)).optional(),
    refutedBy: z.array(citation),
    curatedBy: z.string().optional(),
    curatedOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    order: z.number().int(),
    condemnations: z.array(condemnation).min(1),
    otherCouncils: z
      .array(z.object({ name: z.string().min(1), year: z.string().min(1), history: z.string().optional(), href: z.string().optional() }).strict())
      .optional(),
    quotes: z.array(quote).optional(),
    hiddenQuotes: z.array(quote).optional(),
    subject: z
      .string()
      .refine((id) => THEOLOGY_SUBJECTS.some((x) => x.id === id), "is not a subject on Theology's map")
      .optional(),
    review: z.object({ status: z.literal("awaiting-clergy-review"), drafted: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) }).strict().optional(),
  })
  .strict();

const DIR = path.join(process.cwd(), "data", "heresies");

/** The century an era begins in: "8th–9th century" is the eighth. */
export function centuryOf(era: string): number {
  return Number(era.match(/^\d+/)?.[0] ?? 99);
}

let cache: HeresyFile[] | null = null;

/** Every heresy file, in the archive's order: by the century each arose, then by `order`. */
export function allHeresyFiles(): HeresyFile[] {
  if (cache) return cache;
  const files = fs.existsSync(DIR) ? fs.readdirSync(DIR).filter((f) => f.endsWith(".json")).sort() : [];
  const read = files.map((file) => {
    const raw = JSON.parse(fs.readFileSync(path.join(DIR, file), "utf8")) as unknown;
    const parsed = heresyFileSchema.safeParse(raw);
    if (!parsed.success) {
      const first = parsed.error.issues[0];
      throw new Error(`data/heresies/${file}: ${first?.path.join(".") ?? ""} ${first?.message ?? "does not match the heresy shape"}`);
    }
    const h = parsed.data as HeresyFile;
    if (`${h.slug}.json` !== file) throw new Error(`data/heresies/${file}: its slug is "${h.slug}", so the file must be ${h.slug}.json`);
    return h;
  });
  cache = read.sort((a, b) => centuryOf(a.era) - centuryOf(b.era) || a.order - b.order || a.slug.localeCompare(b.slug));
  return cache;
}
