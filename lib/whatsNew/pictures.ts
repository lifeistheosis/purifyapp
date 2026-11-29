/**
 * The pictures a note's lines carry (2.0): where they are kept and what is taken.
 * The bucket is his SQL of 2026-11-29 (supabase/migrations/*_whats_new_bucket.sql).
 */
export const WHATS_NEW_BUCKET = "whats-new";

/** 4 MB: a screen at a phone's or a computer's size, as a JPEG or WebP, is well under. */
export const WHATS_NEW_MAX_BYTES = 4 * 1024 * 1024;

export const WHATS_NEW_TYPES: Readonly<Record<string, string>> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};
