import type { JournalKind } from "@/lib/journal/entries";

/** Each kind's name. A closed map, so every key is a literal the key test reads. */
export const KIND_KEY: Record<JournalKind, string> = {
  reflection: "journal.kind.reflection",
  prayer: "journal.kind.prayer",
  question: "journal.kind.question",
};

/** A page's cover on its way: from its leaf in the journal's list to the head of the page, and back (lib/ui/routeMotion.ts). */
export const coverCarry = (cover: string) => `page:${cover}`;
