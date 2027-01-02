"use client";

// Who wrote each book, as the Church holds it, and what it is about in one line (data/bible/intros/facts.json), for the books'
// picker (note 4, components/bible/picker/). A book's first chapter shows its own under "Before you read"; the picker shows any
// book's as it is picked. So the whole table is fetched once, when the chapter is drawn and the phone has a moment, and no
// chapter's page carries it. English, as the facts are.

import { useSyncExternalStore } from "react";

export type BookFacts = Readonly<Record<string, { by: string; when: string; about: string }>>;

let facts: BookFacts | null = null;
let asked: Promise<void> | null = null;
const told = new Set<() => void>();

/** Fetch the table, once. Asked again after a failure. */
export function loadBookFacts(): Promise<void> {
  asked ??= import("@/data/bible/intros/facts.json").then(
    (m) => {
      facts = m.default.books;
      told.forEach((f) => f());
    },
    () => {
      asked = null;
    },
  );
  return asked;
}

const subscribe = (f: () => void) => {
  told.add(f);
  return () => void told.delete(f);
};

export function useBookFacts(): BookFacts | null {
  return useSyncExternalStore(subscribe, () => facts, () => null);
}
