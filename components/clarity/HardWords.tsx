"use client";

import Link from "next/link";
import { createContext, use, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { usePlainWords } from "@/lib/clarity/level";
import { textDir } from "@/lib/i18n/textDir";
import { movePage, partsAfter } from "@/lib/ui/inPageMove";

import "./clarity.css";

/** A note as a page carries it. */
export type OpenNote = { id: string; name: string; note: string; door?: string };

type Reading = { plain: boolean; open: string | null; room: string; tap: (id: string) => void };
const Here = createContext<Reading | null>(null);

/**
 * A paragraph, or one line of a list, with its hard words (2.1, N39): a word with dots under it opens its note under the
 * paragraph, one at a time, and what stood below glides down to make room. The text itself never moves, so the reader keeps
 * their place in it. Without the plain words (lib/clarity/level.ts) there is the text alone, with no mark.
 *
 * All of it is phrasing, so it stands inside the paragraph's own <p> or <li>. What is marked, and the notes: explained.tsx.
 */
export function HardWords({ notes, children }: { notes: OpenNote[]; children: ReactNode }) {
  const { t, locale } = useTranslate();
  const plain = usePlainWords();
  const [open, setOpen] = useState<string | null>(null);
  const id = useId();
  const room = useRef<HTMLSpanElement>(null);
  const note = plain ? notes.find((n) => n.id === open) : undefined;
  const tap = (word: string) =>
    movePage(() => setOpen((was) => (was === word ? null : word)), { grows: [room.current], glides: partsAfter(room.current) });

  return (
    <Here value={{ plain, open, room: id, tap }}>
      {children}
      <span id={id} ref={room} data-note-room="" aria-live="polite" className="note-room">
        {note ? (
          <span key={note.id} className="ui-card hard-note">
            <span className="hard-note-name">{note.name}</span>
            <span>{note.note}</span>
            {note.door ? (
              <Link href={note.door} prefetch={false} lang={locale} dir={textDir(locale)} className="ui-quiet ui-small hit-44">
                {t("common.readMore")}
                <ChevronRight size={14} />
              </Link>
            ) : null}
          </span>
        ) : null}
      </span>
    </Here>
  );
}

/** One hard word in its own line. Not a <button>, which cannot run on from one line to the next. */
export function HardWord({ id, children }: { id: string; children: ReactNode }) {
  const here = use(Here);
  if (!here?.plain) return <>{children}</>;
  const tap = () => here.tap(id);
  const press = (e: KeyboardEvent) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    tap();
  };
  return (
    <span
      role="button"
      tabIndex={0}
      aria-expanded={here.open === id}
      aria-controls={here.room}
      data-hard-word={id}
      data-mock-allow="target"
      data-mock-why="a word in its own line of the text"
      onClick={tap}
      onKeyDown={press}
      className="hard-word"
    >
      {children}
    </span>
  );
}
