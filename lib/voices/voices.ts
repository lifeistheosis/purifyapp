/**
 * Who reads the Bible aloud (N35). Ven, 2026-12-29: "bible section needs some way to change the voice selected".
 *
 * Four voices, his picks of 2026-12-11 among the open-licensed ones ("Heart is really nice, but I'd also say Charlotte is
 * one of the best. And Quen to Ryan is actually really good also. And Ming 3 George is also really good"). A computer
 * reads in each of them, and the sheet where they are chosen says so. All are recorded ahead, by scripts/voices/record.py,
 * which names each one's engine; docs/licensing/audio-provenance.md has their licences. Whether the three beside Heart are
 * every reader's or Purify Plus's is Ven's to say when he has heard them: nothing here asks yet.
 *
 * A TAKE is one voice reading one Bible's words: a recording is a take of a chapter. Heart reading the King James is where
 * the recordings began, so it keeps their first addresses; every other take has a folder of its own beside them
 * (lib/readAloud/chapters.ts).
 */
export type VoiceId = "heart" | "charlotte" | "george" | "ryan";

export type Voice = {
  id: VoiceId;
  /** As its makers named it: a name, so the same in every language. */
  name: string;
  /** Catalog key of the one line that says whose voice it is like. Ryan's makers name no accent, and neither does it. */
  line: string;
};

export const VOICES: readonly Voice[] = [
  { id: "heart", name: "Heart", line: "voices.heart" },
  { id: "charlotte", name: "Charlotte", line: "voices.charlotte" },
  { id: "george", name: "George", line: "voices.george" },
  { id: "ryan", name: "Ryan", line: "voices.ryan" },
];

/** The voice a reader has who has not chosen one. */
export const FIRST_VOICE: VoiceId = "heart";

export function voiceOf(id: VoiceId): Voice {
  return VOICES.find((v) => v.id === id) ?? VOICES[0];
}

export function isVoice(id: unknown): id is VoiceId {
  return VOICES.some((v) => v.id === id);
}

/** A Bible whose words are read aloud: the King James, and the World English Bible. */
export type BibleText = "kjv" | "web";

export type Take = { voice: VoiceId; text: BibleText };

/** The recordings there have always been. */
export const FIRST_TAKE: Take = { voice: FIRST_VOICE, text: "kjv" };

/** A take's folder among the recordings, "" for the first: "web", "george", "george/web". */
export function takeFolder({ voice, text }: Take): string {
  return [voice === FIRST_VOICE ? "" : voice, text === "kjv" ? "" : text].filter(Boolean).join("/");
}

/** The take a folder holds, or null where it is none. */
export function takeOfFolder(folder: string): Take | null {
  const parts = folder.split("/").filter(Boolean);
  const voice = isVoice(parts[0]) ? (parts.shift() as VoiceId) : FIRST_VOICE;
  const text: BibleText = parts[0] === "web" ? (parts.shift() as "web") : "kjv";
  const take = { voice, text };
  return parts.length || takeFolder(take) !== folder ? null : take;
}

export function sameTake(a: Take | null, b: Take | null): boolean {
  return a?.voice === b?.voice && a?.text === b?.text;
}

/** The words a page shows, as a voice may read them: the King James, the World English Bible, or no voice's (null). */
export function textShown(bible: { id: string } | null | undefined): BibleText | null {
  return !bible ? "kjv" : bible.id === "en-web" ? "web" : null;
}
