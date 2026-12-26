import { z } from "zod";

import { NAME_HAS_TEXT, NAME_ONE_LINE, RELEASE_NAME_MAX } from "./releaseName";
import { UPDATE_CATEGORY_IDS, itemKey, itemLine } from "./updateHierarchy";

/**
 * The shape of one patch note as the admin editor, the actions route, the
 * propose script and the revision queue all pass it around. One schema, so a
 * note that the editor accepts is a note the route accepts is a note the
 * script can propose.
 *
 * No `server-only`: the client tab imports the type and the em-dash check.
 */

/** The one character the release notes may never carry. */
export const EM_DASH = /—/;

/**
 * One line: a plain string, as every note before 1.4 was written, or a line
 * filed under one of the Update Hierarchy's six categories. See
 * lib/whatsNew/updateHierarchy.ts.
 */
/**
 * A picture of what a line changed (2.0): one the note's own bucket holds
 * (whats-new, made by his SQL of 2026-11-29), or one the site serves, and its
 * words for a screen reader.
 */
export const LinePictureInput = z.object({
  src: z
    .string()
    .trim()
    .max(500)
    .regex(/^(\/[^/]|https:\/\/[a-z0-9]{20}\.supabase\.co\/storage\/v1\/object\/public\/whats-new\/)/, "a picture is the site's own or in the whats-new bucket"),
  alt: z.string().trim().min(1, "a picture says what it shows").max(300),
});

export const NoteItemInput = z.union([
  z.string().max(8000),
  z
    .object({
      category: z.enum(UPDATE_CATEGORY_IDS).optional(),
      /** A row of What's new, from 2.1: its name, the page it opens, and the keys that say it in 21 languages. */
      title: z.string().trim().min(1).max(80).optional(),
      href: z.string().max(200).regex(/^\/[^/]/, "a row opens a page of the app").optional(),
      say: z.union([z.tuple([z.string().max(80)]), z.tuple([z.string().max(80), z.string().max(80)])]).optional(),
      text: z.string().max(8000),
      before: LinePictureInput.optional(),
      after: LinePictureInput.optional(),
    })
    .refine((it) => Boolean(it.before) === Boolean(it.after), "a line takes a before and an after together, or neither")
    .refine((it) => Boolean(it.category || it.title), "a line has a category, a name, or both"),
]);

export const PatchNoteInput = z.object({
  version: z.string().trim().min(1).max(40),
  /**
   * The name the release goes by beside its number: optional, short, one line
   * of plain text. "" is no name, and so is a name of only spaces, which the
   * trim leaves empty. See lib/whatsNew/releaseName.ts.
   */
  name: z
    .string()
    .trim()
    .max(RELEASE_NAME_MAX)
    .regex(NAME_ONE_LINE, "name must be one line of plain text")
    .refine((v) => v === "" || NAME_HAS_TEXT.test(v), "name must hold a letter or a number")
    .default(""),
  kind: z.string().trim().max(200).default(""),
  /** ISO date, YYYY-MM-DD. */
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "date must be YYYY-MM-DD"),
  title: z.string().trim().max(200).default(""),
  blurb: z.string().max(8000).default(""),
  items: z.array(NoteItemInput).max(100).default([]),
});

export type PatchNoteInput = z.infer<typeof PatchNoteInput>;

/**
 * The first field carrying an em dash, or null. Named so the editor can point
 * at the field and the route can say which one it refused.
 */
export function emDashField(n: PatchNoteInput): string | null {
  if (EM_DASH.test(n.name)) return "name";
  if (EM_DASH.test(n.kind)) return "kind";
  if (EM_DASH.test(n.title)) return "title";
  if (EM_DASH.test(n.blurb)) return "blurb";
  const i = n.items.findIndex((it) => EM_DASH.test(itemLine(it)));
  if (i >= 0) return `item ${i + 1}`;
  return null;
}

/** The fields of a note, in the order the queue and the editor show them. */
export const NOTE_FIELDS = ["version", "name", "kind", "date", "title", "blurb"] as const;

/**
 * "Claude changed the blurb and item 3": which fields differ between two
 * notes, as the sentence the queue leads with. Null when nothing differs.
 */
export function describeChange(
  before: PatchNoteInput | null,
  after: PatchNoteInput,
  who = "Claude",
): string | null {
  if (!before) return `${who} proposed a new note, ${after.version}`;
  const parts: string[] = [];
  for (const f of NOTE_FIELDS) {
    if ((before[f] ?? "") !== (after[f] ?? "")) parts.push(`the ${f}`);
  }
  const max = Math.max(before.items.length, after.items.length);
  const items: number[] = [];
  for (let i = 0; i < max; i++) {
    // By key, not by `!==`: a categorised line is an object, and two equal
    // objects are never the same reference.
    if (itemKey(before.items[i]) !== itemKey(after.items[i])) items.push(i + 1);
  }
  if (items.length === 1) parts.push(`item ${items[0]}`);
  else if (items.length > 1) parts.push(`items ${items.join(", ")}`);
  if (parts.length === 0) return null;
  const list =
    parts.length === 1
      ? parts[0]
      : `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}`;
  return `${who} changed ${list} in ${after.version}`;
}
