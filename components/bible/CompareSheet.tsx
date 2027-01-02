"use client";

// Compare (1.9, the sheet's 14; PLAN.md row 21b): the verse in each Bible the
// app may show, and its Greek, from the verse's Study (a Plus tool).
//
// The English as the page reads it; the Greek beside the app's English
// (Nestle 1904, the Septuagint), where the chapter pairs verse for verse; then
// each Bible that can be downloaded, at the place it numbers the verse (the
// Synodal's Psalm 50:3 for the English's 50:1), read from the phone in the
// apps and from the website in a browser. A Bible not on the phone downloads
// from its own row (N65; until then the row only said where to get it, and on
// a new phone seven of nine said so), and its words stand there as soon as it
// has come; a verse that could not be placed surely in a Bible's
// numbering says that, rather than show a verse that may be the wrong one
// (lib/bible/compare.ts). Licensed translations are not compared: their terms
// are not settled for it.
//
// The reader's own Bible comes first, then those on the phone and those in
// their language (compareOrder). The order is settled as the sheet opens: a
// Bible that has just come stays where it was asked for.
//
// Drawn as the cross-references are (components/bible/CrossRefSheet.tsx): each
// edition's name in the Plus ink over its words, the credit under the list.

import { useEffect, useMemo, useState } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { SaveOfflineMark } from "@/components/player/SaveOffline";
import { Sheet } from "@/components/ui/Sheet";
import { SkeletonText } from "@/components/ui/Skeleton";
import { getBook } from "@/lib/bible/books";
import { loadInterlinear } from "@/lib/bible/chapterData";
import { compareOrder, loadCompareMap, placeIn, placeLabel, sameNumber, wordsAt } from "@/lib/bible/compare";
import { DOWNLOADABLE_BIBLES, hasBook, megabytes, type DownloadableBible } from "@/lib/bible/downloads/catalog";
import { readBibleChoice } from "@/lib/bible/downloads/choice";
import { cancelBibleDownload, downloadBible, FAILED_WORDS, readBibleBook, savedBibles, useBibles } from "@/lib/bible/downloads/store";
import { TRANSLATIONS } from "@/lib/bible/translations";
import { isNativeClient } from "@/lib/platform/native";
import { textDir } from "@/lib/i18n/textDir";

/** What a Bible's row shows. */
export type CompareRow =
  | { state: "loading" }
  | { state: "words"; words: string; at: string | null }
  | { state: "unplaced" }
  | { state: "unread" };

const GREEK = { fontFamily: "var(--font-greek), serif" } as const;

export function CompareSheet({
  open,
  onClose,
  book,
  chapter,
  verse,
  reference,
  words,
}: {
  open: boolean;
  onClose: () => void;
  book: string;
  chapter: number;
  verse: number;
  reference: string;
  /** The verse as the page shows it in English. */
  words: string;
}) {
  const { t, locale } = useTranslate();
  const { saved } = useBibles();
  const testament = getBook(book)?.testament === "NT" ? "NT" : "OT";
  const english = TRANSLATIONS.find((x) => x.id === (getBook(book)?.source === "brenton-lxx-pd" ? "lxx-brenton" : "kjv"));
  const [own] = useState(() => ({ chosen: readBibleChoice(), saved: Object.keys(savedBibles()), language: locale }));
  const bibles = useMemo(() => compareOrder(DOWNLOADABLE_BIBLES.filter((b) => hasBook(b, book)), own), [book, own]);
  // Each result is kept with the verse it belongs to, so a sheet opened on
  // another verse shows its own as loading until they come.
  const key = `${book}:${chapter}:${verse}`;
  const [greek, setGreek] = useState<{ key: string; text: string | null } | null>(null);
  const [found, setFound] = useState<{ key: string; rows: Record<string, CompareRow> }>({ key: "", rows: {} });
  const native = isNativeClient();
  const onPhone = (b: DownloadableBible) => !native || Boolean(saved[b.id]?.books.includes(book));

  useEffect(() => {
    if (!open) return;
    let live = true;
    void loadInterlinear(book, chapter).then((g) => {
      if (live) setGreek({ key, text: g?.text[verse] ?? null });
    });
    for (const b of bibles) {
      if (native && !saved[b.id]?.books.includes(book)) continue;
      void Promise.all([loadCompareMap(b.id), readBibleBook(b.id, book)]).then(([map, file]) => {
        if (!live) return;
        let row: CompareRow;
        if (!map || !file) row = { state: "unread" };
        else {
          const place = placeIn(map, book, chapter, verse);
          const words = place ? wordsAt(file, place) : null;
          row = place && words ? { state: "words", words, at: sameNumber(place, chapter, verse) ? null : placeLabel(place) } : { state: "unplaced" };
        }
        setFound((was) => ({ key, rows: { ...(was.key === key ? was.rows : {}), [b.id]: row } }));
      });
    }
    return () => {
      live = false;
    };
  }, [open, key, book, chapter, verse, bibles, saved, native]);

  const greekWords = greek?.key === key ? greek.text : null;
  const rowOf = (b: DownloadableBible): CompareRow => (found.key === key ? (found.rows[b.id] ?? { state: "loading" }) : { state: "loading" });

  return (
    <Sheet open={open} onClose={onClose} title={t("bible.compareFor", { reference })} desktop bodyClassName="px-5 pb-6 pt-1">
      <ol className="divide-y divide-paper/10" data-compare="">
        <CompareEnglishRow label={english?.fullLabel ?? ""} words={words} />
        {greekWords ? (
          <li className="py-3.5" data-compare-row="greek">
            <p className="font-sans text-detail font-semibold text-premium-ink">
              {t("bible.strip.greek")} · {testament === "NT" ? "Nestle 1904" : t("bible.wordStudyOT")}
            </p>
            <p lang="grc" dir="ltr" className="mt-1 text-body leading-[1.6] text-paper/80" style={GREEK}>
              {greekWords}
            </p>
          </li>
        ) : null}
        {bibles.map((b) => (onPhone(b) ? <CompareBibleRow key={b.id} bible={b} row={rowOf(b)} /> : <CompareDownloadRow key={b.id} bible={b} />))}
      </ol>
      <p className="mt-4 font-sans text-caption text-paper/45">{t("bible.compareCredit")}</p>
    </Sheet>
  );
}

/** The verse in the app's English, its edition's name over it: the list's first row (and the Plus screen's preview's, components/billing/plusTry/TryCompare.tsx). */
export function CompareEnglishRow({ label, words }: { label: string; words: string }) {
  return (
    <li className="py-3.5" data-compare-row="english">
      <p className="font-sans text-detail font-semibold text-premium-ink">
        <span lang="en" dir="ltr">{label}</span>
      </p>
      <p lang="en" dir="ltr" className="mt-1 font-serif text-body leading-[1.6] text-paper/80">
        {words}
      </p>
    </li>
  );
}

/** A downloadable Bible's row: its name, the place it numbers the verse when that differs, and its words or why there are none. */
export function CompareBibleRow({ bible, row }: { bible: DownloadableBible; row: CompareRow }) {
  const { t } = useTranslate();
  const greek = bible.textLang === "grc";
  return (
    <li className="py-3.5" data-compare-row={bible.id}>
      <p className="font-sans text-detail font-semibold text-premium-ink">
        <span lang={bible.textLang} dir={textDir(bible.textLang)}>
          {bible.title}
        </span>
        {row.state === "words" && row.at ? <span className="font-normal tabular-nums text-paper/60"> · {row.at}</span> : null}
      </p>
      {row.state === "loading" ? (
        <SkeletonText lines={2} className="mt-2" />
      ) : row.state === "words" ? (
        <p lang={bible.textLang} dir={textDir(bible.textLang)} className={greek ? "mt-1 text-body leading-[1.6] text-paper/80" : "mt-1 font-serif text-body leading-[1.6] text-paper/80"} style={greek ? GREEK : undefined}>
          {row.words}
        </p>
      ) : (
        <p className="mt-1 font-sans text-detail leading-[1.5] text-paper/60">
          {row.state === "unplaced" ? t("bible.compare.unplaced") : t("bible.compare.unread")}
        </p>
      )}
    </li>
  );
}

/** A Bible that is not on the phone yet: what it is and how big, and it downloads where the finger is, as in the list of Bibles (./BibleRow.tsx). */
function CompareDownloadRow({ bible }: { bible: DownloadableBible }) {
  const { t, locale } = useTranslate();
  const { downloads } = useBibles();
  const progress = downloads[bible.id] ?? null;
  const downloading = progress?.state === "downloading";
  const size = megabytes(bible.bytes, locale);
  const say = t("bible.downloads.downloadAria", { name: bible.title, size });
  const note = downloading
    ? t("bible.downloads.downloading", { percent: Math.floor((progress.done / Math.max(progress.total, 1)) * 100) })
    : progress?.state === "failed"
      ? t(FAILED_WORDS[progress.reason])
      : `${t(`bible.translationNote.${bible.id}`)} · ${size}`;
  const download = () => void downloadBible(bible.id);
  return (
    <li className="flex items-center gap-1" data-compare-row={bible.id} data-compare-download={progress?.state ?? "rest"}>
      <button type="button" disabled={downloading} aria-label={say} onClick={download} className="tap-press min-w-0 flex-1 py-3.5 text-start">
        <span className="block font-sans text-detail font-semibold text-premium-ink">
          <span lang={bible.textLang} dir={textDir(bible.textLang)}>
            {bible.title}
          </span>
        </span>
        <span aria-live={downloading ? "polite" : undefined} className="mt-1 block font-sans text-detail leading-[1.5] text-quiet">
          {note}
        </span>
      </button>
      {downloading ? (
        <button type="button" onClick={() => cancelBibleDownload(bible.id)} aria-label={t("bible.downloads.stop")} className="-me-2 shrink-0">
          <SaveOfflineMark look="saving" share={progress.done / Math.max(progress.total, 1)} label={t("bible.downloads.stop")} />
        </button>
      ) : (
        <SaveOfflineMark look="save" onClick={download} label={say} className="-me-2" />
      )}
    </li>
  );
}
