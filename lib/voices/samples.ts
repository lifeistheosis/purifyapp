import rows from "@/data/voices/samples.json";
import { streamedUrl } from "@/lib/media/streamed";
import type { VerseSound } from "@/lib/today/verseSound";

import type { VoiceId } from "./voices";

/**
 * What each voice says of itself where it is chosen (N35): one verse, the same for all of them, cut out of that voice's own
 * reading of its chapter, so what is heard here is what will be heard there. Written by scripts/voices/samples.py, as the
 * Verse of the Day's rows are (lib/today/verseSound.ts): how long it is, its shape, and when each word is said.
 */
export const SAMPLE = { book: "matthew", chapter: 11, verse: 28, text: rows.text } as const;

type Row = VerseSound & { file: string };

const ROWS = rows.voices as Partial<Record<VoiceId, Row>>;

export function sampleOf(id: VoiceId): VerseSound | null {
  return ROWS[id] ?? null;
}

/** Its address: one of the streamed folders (lib/media/streamed.ts). */
export function sampleSrc(id: VoiceId): string | null {
  const row = ROWS[id];
  return row ? streamedUrl(`/audio/listen/voices/${row.file}.mp3`) : null;
}
