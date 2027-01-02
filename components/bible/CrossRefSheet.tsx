"use client";

import Link from "next/link";
import { useLayoutEffect, useRef } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Sheet } from "@/components/ui/Sheet";
import { crossRefHref, crossRefNumbers, type CrossRefItem } from "@/lib/bible/crossRefShape";

/**
 * The passages a verse echoes (lib/bible/crossRefs.ts), a Purify Plus tool.
 * A sheet on a phone, a centred panel on a computer: each reference in the
 * reader's language, the words of the verse it points to, and a link that
 * opens the chapter at that verse. The data is OpenBible.info's, credited at
 * the foot as its licence asks.
 *
 * A reader goes through them one by one, so Back finds the list open again at
 * the one they left by (N66; the chapter keeps it, ./ChapterReader.tsx).
 */
export function CrossRefSheet({
  book,
  chapter,
  verse,
  items,
  from,
  onClose,
  onLeave,
}: {
  book: string;
  chapter: number;
  /** The verse whose references are open; null when closed. */
  verse: number | null;
  items: CrossRefItem[];
  /** The one the reader left by, when they have come back: the list stands at it. */
  from?: string;
  /** Put away by the reader. */
  onClose: () => void;
  /** Put away by a link of its own, to the place it opens. */
  onLeave: (ref: string) => void;
}) {
  const { t } = useTranslate();
  const reference = verse !== null ? `${t(`bible.books.${book}`)} ${chapter}:${verse}` : null;
  return (
    <Sheet
      open={reference !== null}
      onClose={onClose}
      title={reference ? t("bible.crossRefsFor", { reference }) : t("bible.crossRefs")}
      desktop
      bodyClassName="px-5 pb-6 pt-1"
    >
      <CrossRefList items={items} from={from} onLeave={onLeave} />
    </Sheet>
  );
}

const refKey = (ref: CrossRefItem) => `${ref.book}-${ref.chapter}-${ref.verse}`;

/**
 * The references themselves, the sheet's body, with the credit under them.
 * Also what the Plus page's preview of cross-references shows
 * (components/billing/plusTry/TryCrossRefs.tsx).
 */
export function CrossRefList({ items, from, onLeave }: { items: CrossRefItem[]; from?: string; onLeave?: (ref: string) => void }) {
  const { t } = useTranslate();
  const list = useRef<HTMLOListElement>(null);
  // Only the sheet's own body is moved, and before it is drawn: the page under it stands where Back has put it.
  useLayoutEffect(() => {
    const row = from ? list.current?.querySelector<HTMLElement>(`[data-linked="${from}"]`) : null;
    const body = row?.closest<HTMLElement>(".overflow-y-auto");
    if (!row || !body) return;
    body.scrollTop += row.getBoundingClientRect().top - body.getBoundingClientRect().top - Math.max(0, body.clientHeight - row.offsetHeight) / 3;
  }, [from, items]);
  return (
    <>
      <ol ref={list} className="divide-y divide-paper/10">
        {items.map((ref) => (
          <li key={refKey(ref)} data-linked={refKey(ref)}>
            <Link href={crossRefHref(ref)} onClick={() => onLeave?.(refKey(ref))} className="group block py-3.5">
              <p className="font-sans text-detail font-semibold text-premium-ink group-hover:text-premium-bright">
                {t(`bible.books.${ref.book}`)} {crossRefNumbers(ref)}
              </p>
              {/* The words are the app's own English for every reader, whatever their language or Bible
                  (lib/bible/crossRefs.ts reads them from data/bible at build time): they say so and run left
                  to right, so a right-to-left page does not set a verse's full stop at its start. */}
              {ref.text ? (
                <p lang="en" dir="ltr" className="mt-1 font-serif text-body leading-[1.6] text-paper/80">
                  {ref.text}
                </p>
              ) : null}
            </Link>
          </li>
        ))}
      </ol>
      <p className="mt-4 font-sans text-caption text-paper/45">{t("bible.crossRefsCredit")}</p>
    </>
  );
}
