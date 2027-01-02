"use client";

import { useState } from "react";
import Link from "next/link";
import { Reference } from "@/components/bible/Reference";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Cross } from "@/components/ui/icons/Cross";
import { getBook, localBookNames, referenceIn } from "@/lib/bible/books";
import { useToday } from "@/lib/calendar/useToday";
import { useVerseTable } from "@/lib/packs/usePacks";
import { machineShown, machineVerseLanguage } from "@/lib/today/machineVerse";
import { useMachineVerseFile } from "@/lib/today/useMachineVerse";
import { useVerseVoice } from "@/lib/today/verseVoice";
import {
  verseDayKey,
  type VerseOfDayEntry,
} from "@/lib/today/verseOfDay.types";
import { VerseCardActions } from "./VerseCardActions";
import { VerseWords } from "./VerseVoice";

import "./verse-card.css";
import { T } from "@/components/i18n/T";
import { textDir } from "@/lib/i18n/textDir";

/** The reading the verse is from, as the card's line names it. */
const KIND_KEY = { gospel: "bible.kindGospelLong", epistle: "bible.kindEpistleLong", ot: "bible.kindOtLong" } as const;

/**
 * The Verse of the Day card itself. Client-side so it can read the
 * reader's own calendar day; the verse TEXT still comes from the server
 * (or, on Android, from the build), because it is loaded out of
 * data/bible through `server-only` code that cannot run on a device.
 *
 * `table` is a date-keyed window produced by the parent. See
 * lib/today/verseOfDay.ts for why it is a window rather than one entry.
 *
 * Since 2.1's Today (docs/plans/update-notes/system/today/) it stands on the
 * page itself, at the page's own edge and in no card: the three-bar cross and
 * "Verse of the Day" with the reading it is from in one quiet line, the whole
 * verse in the reading serif, its reference, and its actions in one row
 * (VerseCardActions). No light lies behind it. The verse is never cut short:
 * a long one takes the room it needs. A tap on the verse or its reference
 * still opens the chapter, as it has since 1.7.
 *
 * It is read alone (2.2, N50): the small player under it reads this very
 * verse, out of a recording of its own, and here each word turns to ink as it
 * is said (lib/today/verseVoice.ts, VerseVoice.tsx).
 */
export function VerseOfDayView({
  table: bundled,
  headingId,
}: {
  table: Record<string, VerseOfDayEntry>;
  /** See VerseOfDayCard: promotes the label to a named `<h2>`. */
  headingId?: string;
}) {
  // In the apps, the days a content pack carries stand in front of the
  // build's own (lib/packs): a verse chosen after this build was made, or a
  // build that has outlived its window. Everywhere else this is `bundled`.
  const table = useVerseTable(bundled);
  const today = useToday();
  const { t, locale } = useTranslate();
  const books = localBookNames(t);
  const key = today ? verseDayKey(today) : null;
  // Before hydration, and if a long-installed build runs past the end of
  // its window, fall back to the first entry rather than an empty card.
  const keys = Object.keys(table);
  const vod = (key && table[key]) || (keys.length ? table[keys[0]] : null);
  const stale = Boolean(key && keys.length && !table[key]);
  // Which Bible the words are from (1.8), said quietly after the reference.
  const edition = vod ? `, ${t(getBook(vod.book)?.source === "brenton-lxx-pd" ? "reading.collection.brenton" : "reading.collection.kjv")}` : null;
  // The reading the verse is from, after the card's name: a chosen verse
  // from outside the day's reading, and the rotation's, name none.
  const kind = vod && vod.source !== "rotation" && vod.source !== "related" && !stale ? t(KIND_KEY[vod.source]) : null;
  const Label = headingId ? "h2" : "p";

  // TEMPORARY (lib/today/machineVerse.ts): in a language with no Bible of
  // its own, the verse machine-translated, never without its label, and the
  // English one tap away. Every other language gets null here, and the card
  // below is exactly what it was.
  const machineLanguage = machineVerseLanguage(locale);
  const machineFile = useMachineVerseFile(machineLanguage);
  const machine = machineShown(machineLanguage, machineFile, vod, books);
  const [english, setEnglish] = useState(false);
  const translated = machine && !english ? machine : null;
  // The verse's own language: the translation's when one is shown, else the app's English (build 90
  // note 4: English, marked, reads left to right under Arabic and Urdu); none while it loads, when
  // the words in its place are the reader's.
  const verseLang = translated ? translated.language : vod?.text ? "en" : undefined;

  const voice = useVerseVoice(
    vod?.text && vod.sound
      ? { book: vod.book, chapter: vod.chapter, verse: vod.verse, text: vod.text, sound: vod.sound, title: referenceIn(vod.label, vod.book, books), artist: t("today.verseOfDay") }
      : null,
  );

  return (
    <article className="vod">
      <Label id={headingId} className="ui-line vod-label">
        <span aria-hidden className="vod-cross">
          <Cross size={20} />
        </span>
        <span>
          <T k="today.verseOfDay" />
          {kind ? ` · ${kind}` : null}
        </span>
      </Label>

      {/* The verse whole and its reference open the chapter. */}
      <Link href={vod?.href ?? "/bible"} className="vod-open tap-press">
        <p lang={verseLang} dir={textDir(verseLang)} className="vod-verse">
          {/* Its words light only where they are the words that are heard. */}
          {voice.sound && vod?.text && !translated ? (
            <VerseWords text={vod.text} sound={voice.sound} phase={voice.phase} />
          ) : translated ? translated.text : vod?.text ?? (
            <span className="ui-line">
              <T k="today.loadingVerse" />
            </span>
          )}
        </p>
        {/* The book in the reader's language, as the day's readings are,
            then which Bible the words are from (1.8), more quietly. */}
        <p className="ui-line">
          {vod ? (
            <span className="vod-place">
              <Reference>{referenceIn(vod.label, vod.book, books)}</Reference>
            </span>
          ) : (
            " "
          )}
          {vod ? edition : null}
        </p>
      </Link>

      {/* The label sits outside the link, so a tap on it is never a tap
          into the chapter. */}
      {machine && (
        <div lang={machine.language} dir={textDir(machine.language)} className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <p className="ui-line">{translated ? machine.note : machine.original}</p>
          <button type="button" onClick={() => setEnglish((open) => !open)} className="hit-44 -my-2 py-2 font-sans text-detail font-semibold text-paper">
            {english ? machine.showTranslation : machine.showOriginal}
          </button>
        </div>
      )}

      {vod && (
        <VerseCardActions
          refLabel={vod.label}
          href={vod.href}
          shareText={vod.text ?? vod.label}
          shareUrl={vod.href}
          book={vod.book}
          bookName={vod.bookName}
          chapter={vod.chapter}
          verse={vod.verse}
          translated={translated ?? undefined}
          listen={{ title: referenceIn(vod.label, vod.book, books), by: t("today.verseOfDay"), shown: vod.text }}
          voice={voice}
        />
      )}
    </article>
  );
}
