import { z } from "zod";

import { CHANT_KINDS, CHANT_RECORDINGS, CHANT_TIMING, CHANT_TRADITIONS } from "./types";

/**
 * The chant data file, checked. lib/chants/registry.server.ts reads every
 * file in data/chants through this, so a file that does not match fails the
 * build (and lib/chants/__tests__/data.test.ts fails first) instead of
 * drawing a broken page. Kept beside lib/chants/types.ts, which it mirrors.
 */

const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "a YYYY-MM-DD date");
const monthDay = z.string().regex(/^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/, "an MM-DD date");
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "a slug of lowercase words and hyphens");
const seconds = z.number().min(0);
/** A recording: in Purify's bucket (since 1.8), or a path of the website's or the bundle's. */
const recording = z
  .string()
  .refine((s) => s.startsWith("/audio/") || s.startsWith(CHANT_RECORDINGS), `a path under /audio/ or an address under ${CHANT_RECORDINGS}`);

const line = z
  .object({
    text: z.string().trim().min(1),
    translit: z.string().trim().min(1).optional(),
    en: z.string().trim().min(1).optional(),
    // Note 78: the nearest public-domain wording, not the words sung.
    nearest: z.literal(true).optional(),
    // Note 78: why the words are not confirmed against the recording yet.
    unsure: z.string().trim().min(10).optional(),
    // Build 93: why the line is not shown (lib/chants/types.ts, ChantLine).
    hidden: z.string().trim().min(20).optional(),
  })
  .strict();

const window = z.union([
  z.object({ paschal: z.tuple([z.number().int(), z.number().int()]) }).strict(),
  z.object({ fixed: z.tuple([monthDay, monthDay]) }).strict(),
]);

const variant = z
  .object({
    id: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "a short id of lowercase letters, digits and hyphens"),
    language: z.string().regex(/^[a-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/, "a BCP-47 language tag"),
    label: z.string().trim().min(1),
    tradition: z.enum(CHANT_TRADITIONS),
    setting: z.string().trim().min(1).optional(),
    performer: z.string().trim().min(1).nullable(),
    audio: z.object({ src: recording, durationSec: seconds.positive() }).strict(),
    // In the bundle (CHANT_TIMING), never asked of the website (note 78).
    timing: z.string().regex(new RegExp(`^${CHANT_TIMING}[a-z0-9-]+/[a-z0-9-]+\\.json$`), `a file under ${CHANT_TIMING}`).optional(),
    preview: z.object({ from: seconds, to: seconds }).strict(),
    underPrayer: z.boolean().optional(),
    rtl: z.boolean().optional(),
    lines: z.array(line).min(1),
    wordsSource: z.string().trim().min(1),
    translation: z
      .object({ kind: z.enum(["parallel", "public-domain", "ours"]), title: z.string().trim().min(1) })
      .strict()
      .optional(),
  })
  .strict();

export const chantSchema = z
  .object({
    slug,
    key: z.string().regex(/^[a-z][A-Za-z0-9]*$/, "a camelCase key"),
    title: z.string().trim().min(1),
    originalTitle: z.string().trim().min(1).optional(),
    kind: z.enum(CHANT_KINDS),
    tone: z.number().int().min(1).max(8).optional(),
    psalm: z.number().int().min(1).max(151).optional(),
    when: z
      .object({
        anytime: z.boolean().optional(),
        fast: z.boolean().optional(),
        windows: z.array(window).optional(),
        services: z.array(z.string().trim().min(1)).optional(),
      })
      .strict(),
    about: z
      .object({
        what: z.string().trim().min(1),
        history: z.string().trim().min(1),
        when: z.string().trim().min(1),
      })
      .strict(),
    aboutKeys: z
      .object({ what: z.string().optional(), history: z.string().optional(), when: z.string().optional() })
      .strict()
      .optional(),
    sources: z.array(
      z
        .object({
          title: z.string().trim().min(1),
          author: z.string().optional(),
          year: z.string().optional(),
          url: z.url().optional(),
          note: z.string().optional(),
        })
        .strict(),
    ),
    review: z.object({ status: z.enum(["awaiting-clergy-review", "reviewed"]), since: day }).strict(),
    related: z.array(slug).optional(),
    cover: z
      .object({
        src: z.string().startsWith("/"),
        // The same icon whole, 4 by 5, with its tile beside it (lib/chants/wholeIcon.ts).
        whole: z.string().regex(/^\/audio\/art\/whole\/[a-z0-9-]+\.v\d+\.webp$/, "a picture under /audio/art/whole/").optional(),
        alt: z.string().trim().min(1),
        credit: z.string().trim().min(1),
      })
      .strict()
      .optional(),
    status: z.enum(["live", "hidden"]),
    addedOn: day,
    variants: z.array(variant).min(1),
  })
  .strict();

const timedLine = z.object({ at: seconds, end: seconds, text: z.string().min(1) });

/**
 * A timing file: version 1 times each line (through build 86), version 2
 * each word too (note 78; lib/chants/types.ts, ChantTiming), with how its
 * word times were made.
 */
export const timingSchema = z.union([
  z
    .object({
      v: z.literal(1),
      durationSec: seconds.positive(),
      lines: z.array(timedLine.strict()).min(1),
    })
    .strict(),
  z
    .object({
      v: z.literal(2),
      durationSec: seconds.positive(),
      made: z.object({ by: z.string().trim().min(1), on: day }).strict(),
      lines: z
        .array(
          timedLine
            .extend({
              words: z.array(z.tuple([seconds, seconds])).min(1),
              unheard: z.array(z.number().int().min(0)).min(1).optional(),
            })
            .strict(),
        )
        .min(1),
    })
    .strict(),
]);

export const liveListSchema = z
  .object({
    v: z.literal(1),
    live: z.array(z.string()),
    pulled: z.array(z.string()),
  })
  .strict();
