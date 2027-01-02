import { useMemo, useSyncExternalStore } from "react";

import { TEST_BUILD } from "@/lib/build/testBuild";
import { isNativeClient } from "@/lib/platform/native";
import { chaptersRead, hasReadAloud, onChaptersRead, takeOfSrc, wasCarried } from "@/lib/readAloud/chapters";
import { savedSrc } from "@/lib/readAloud/offline";

import { chosenVoice, onVoiceChosen, useChosenVoice } from "./chosen";
import { FIRST_TAKE, FIRST_VOICE, sameTake, takeFolder, takeOfFolder, voiceOf, VOICES, type BibleText, type Take, type Voice, type VoiceId } from "./voices";

/** The New Testament's chapters: a take is whole with them. */
const WHOLE = 260;

/**
 * Whether a take may be met at all. Heart's King James always; another voice's, or another Bible's, once its New Testament
 * is whole, so no reader changes to a voice that reads two chapters. In a build for Ven's own phone, from its first
 * chapter: that is how he hears them.
 */
export function isOffered(take: Take): boolean {
  return sameTake(take, FIRST_TAKE) || chaptersRead(take) >= (TEST_BUILD ? 1 : WHOLE);
}

/** The voices a reader may choose among: one alone means there is nothing to choose, and no door to this is drawn. */
export function voicesOffered(): readonly Voice[] {
  return VOICES.filter((v) => isOffered({ voice: v.id, text: "kjv" }) || isOffered({ voice: v.id, text: "web" }));
}

/**
 * Who reads a chapter, in the words the page shows: the reader's own voice where it has read it, else Heart, else whoever
 * has; null where nobody has, or where no voice reads those words at all. With no connection, a chapter saved on the
 * phone is heard in the voice it was saved in, which is Heart's.
 */
export function takeFor(book: string, chapter: number, text: BibleText | null, voice: VoiceId = chosenVoice()): Take | null {
  if (!text) return null;
  const alone = text === "kjv" && isNativeClient() && typeof navigator !== "undefined" && navigator.onLine === false && savedSrc(book, chapter) !== null;
  if (alone) return FIRST_TAKE;
  for (const id of [voice, ...VOICES.map((v) => v.id)]) {
    const take: Take = { voice: id, text };
    if (isOffered(take) && hasReadAloud(book, chapter, take)) return take;
  }
  return null;
}

/** Be told when who reads may have changed: another voice chosen, or another chapter read. */
function onReads(changed: () => void): () => void {
  const off = [onVoiceChosen(changed), onChaptersRead(changed)];
  return () => {
    for (const stop of off) stop();
  };
}

/** takeFor, for a component. */
export function useTakeFor(book: string, chapter: number, text: BibleText | null): Take | null {
  const folder = useSyncExternalStore(
    onReads,
    () => {
      const take = takeFor(book, chapter, text);
      return take ? takeFolder(take) : null;
    },
    // As the page was made: in Heart's King James, where this build lists it.
    () => (text === "kjv" && wasCarried(book, chapter) ? "" : null),
  );
  return useMemo(() => (folder === null ? null : takeOfFolder(folder)), [folder]);
}

/** Whether there is a choice of voices (voicesOffered): false on the server and as a page is first drawn. */
export function useVoicesOffered(): boolean {
  return useSyncExternalStore(onReads, () => voicesOffered().length > 1, () => false);
}

/**
 * The name to say for the voice, or null where there is none to choose: who is reading what the player holds (`src`), when
 * that is a chapter of the Bible, else the one the reader has chosen.
 */
export function useVoiceName(src: string | null = null): string | null {
  const offered = useVoicesOffered();
  const chosen = useChosenVoice();
  if (!offered) return null;
  return voiceOf(takeOfSrc(src)?.voice ?? chosen ?? FIRST_VOICE).name;
}
