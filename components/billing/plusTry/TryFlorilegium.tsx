"use client";

// Try your Florilegium (r3-07 A): a gathering's own page (components/florilegium/FlorilegiumDetail.tsx) as it is drawn from
// the update notes' new one (N12): its name, and its lines on the cards they have there (LineCard, the real one), each beside
// the face of him who said it.
//
// A reader's gatherings are their own, so this one is an example, marked so: "John 1", two of its verses in the Bible's words
// and a Father's line on it from the app's library (./TryExamples.ts), each with its source. A note can be written on a line,
// and a line taken out, for as long as the preview lasts; the reader's own gatherings are not read or written here.

import { useState } from "react";

import type { TryProps } from "@/components/billing/PlusTry";
import { LineCard } from "@/components/florilegium/LineCard";
import { LineSheet, type OpenLine } from "@/components/florilegium/LineSheet";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import type { FlorilegiumItem } from "@/lib/florilegium/florilegium";
import { linePicture } from "@/lib/florilegium/pictures";
import { useIsNative } from "@/lib/platform/native";
import { useCoversVersion } from "@/lib/readAloud/useCovers";
import { TRY_CHAPTER, TRY_GATHERING } from "@/lib/premium/plusTry";

import { exampleSaying } from "./TryExamples";
import { johnVerse, useJohnReference } from "./TryBible";
import { ExampleTag, TryWindow } from "./TryKit";

export default function TryFlorilegium({ row }: TryProps) {
  const { t, tn } = useTranslate();
  const reference = useJohnReference();
  const title = `${t(`bible.books.${TRY_CHAPTER.book}`)} ${TRY_CHAPTER.chapter}`;

  const [items, setItems] = useState<FlorilegiumItem[]>(() => {
    const [first, second] = TRY_GATHERING.verses;
    const verse = (n: number, id: string): FlorilegiumItem => ({
      id,
      addedAt: 0,
      kind: "scripture",
      text: johnVerse(n),
      reference: reference(n),
      book: TRY_CHAPTER.book,
      chapter: TRY_CHAPTER.chapter,
      verse: n,
    });
    const saying = exampleSaying(TRY_GATHERING.father);
    const father: FlorilegiumItem[] = saying
      ? [{ id: "father", addedAt: 0, kind: "father", text: saying.text, author: saying.author, work: saying.work }]
      : [];
    // Newest first, as a gathering keeps them.
    return [verse(second, "second"), ...father, verse(first, "first")];
  });

  const native = useIsNative();
  useCoversVersion();
  const [open, setOpen] = useState<OpenLine | null>(null);

  return (
    <>
      <TryWindow label={t(row.name)} tall>
        <div className="px-5 pb-16 pt-6">
          <h3 className="text-title-sm text-ink">{title}</h3>
          <p className="ui-line mt-1 flex flex-wrap items-center gap-2">
            <span className="tabular-nums">{tn("study.florilegium.lineCount", items.length)}</span>
            <ExampleTag />
          </p>
          <ul className="mt-4 grid gap-3">
            {items.map((item, i) => (
              <li key={item.id}>
                <LineCard
                  item={item}
                  textLang="en"
                  picture={linePicture(item, native)}
                  // The two verses are from one book: its saint stands large once, as on the page itself.
                  large={items.findIndex((other) => other.kind === item.kind) === i}
                  onMore={() => setOpen({ item })}
                  onNote={() => setOpen({ item, note: true })}
                />
              </li>
            ))}
          </ul>
        </div>
      </TryWindow>
      <LineSheet
        open={open}
        layer="over-all"
        onClose={() => setOpen(null)}
        onNote={(of, note) => setItems((was) => was.map((i) => (i.id === of.id ? { ...i, note: note.trim() || undefined } : i)))}
        onRemove={(of) => setItems((was) => was.filter((i) => i.id !== of.id))}
      />
    </>
  );
}
