"use client";

// Everything a reader can do with a line they kept, behind its one button (update notes, N12: under every line stood three
// buttons, and a long name dropped them to a second row). In the order it is wanted: read it where it stands, write a note
// beside it, write a page on it, share it. Taking it out is last, in red, and can be undone.
//
// The note is written in the same sheet, in the place of the rows, over the keyboard.

import Link from "next/link";
import { useState } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Book } from "@/components/ui/icons/Book";
import { Flower } from "@/components/ui/icons/Flower";
import { Pen } from "@/components/ui/icons/Pen";
import { Quill } from "@/components/ui/icons/Quill";
import { Share } from "@/components/ui/icons/Share";
import { Sheet } from "@/components/ui/Sheet";
import type { FlorilegiumItem } from "@/lib/florilegium/florilegium";
import { lineHref } from "@/lib/florilegium/href";

import { LineWords, sourceOf } from "./LineBand";

/** A note is opened to be added to: the writing mark stands after its last letter, where the browser would put it before the first. */
const toItsEnd = (field: HTMLTextAreaElement | null) => field?.setSelectionRange(field.value.length, field.value.length);

/** A line opened from the page: whether its note is to be written at once, and the gathering it is kept in where the page is not that gathering's own. */
export type OpenLine = { item: FlorilegiumItem; note?: boolean; gathering?: { title: string; href: string } };

export function LineSheet({
  open,
  whole = false,
  layer,
  onClose,
  onNote,
  onWrite,
  onShare,
  onRemove,
}: {
  open: OpenLine | null;
  /** Say the words too: the card it was opened from may have folded them. */
  whole?: boolean;
  /** Over what stands on a layer of its own: the preview of it on the page of Purify Plus. */
  layer?: "over-all";
  onClose: () => void;
  onNote: (item: FlorilegiumItem, note: string) => void;
  /** Each of these is a row where the page can do it, and no row where it cannot. */
  onWrite?: (item: FlorilegiumItem) => void;
  onShare?: (item: FlorilegiumItem) => void;
  onRemove?: (item: FlorilegiumItem) => void;
}) {
  // What the sheet shows stays while it goes down.
  const [shown, setShown] = useState<OpenLine | null>(open);
  const [was, setWas] = useState(open);
  const [writing, setWriting] = useState(Boolean(open?.note));
  const [draft, setDraft] = useState(open?.item.note ?? "");
  if (open !== was) {
    setWas(open);
    if (open) {
      setShown(open);
      setWriting(Boolean(open.note));
      setDraft(open.item.note ?? "");
    }
  }
  const { t } = useTranslate();
  if (!shown) return null;
  const { item, gathering } = shown;
  const { name, work } = sourceOf(item);
  // In the preview of it a tap leads nowhere else.
  const href = layer ? null : lineHref(item);
  const act = (what: () => void) => () => {
    onClose();
    what();
  };
  return (
    <Sheet open={open !== null} onClose={onClose} title={name} layer={layer} desktop keyboard bodyClassName="pt-0" lead={work ? <p lang="en" dir="ltr" className="ui-line -mt-2.5">{work}</p> : undefined}>
      {whole && !writing ? <LineWords item={item} wide className="mt-4" /> : null}
      {whole && !writing && item.note ? (
        <p dir="auto" className="ui-card mt-4 text-ui leading-[1.5] text-ink">
          {item.note}
        </p>
      ) : null}
      {writing ? (
        <form
          className="mt-4"
          data-line-noting=""
          onSubmit={(e) => {
            e.preventDefault();
            onClose();
            onNote(item, draft);
          }}
        >
          <textarea
            ref={toItsEnd}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={4}
            // eslint-disable-next-line jsx-a11y/no-autofocus -- it stands here because the reader asked to write
            autoFocus
            dir="auto"
            aria-label={t("bible.yourNote")}
            placeholder={t("study.florilegium.notePlaceholder")}
            className="ui-field w-full py-3.5 text-body leading-[1.5]"
          />
          <button type="submit" className="ui-full tap-press mt-3 w-full">
            {t("study.florilegium.saveNote")}
          </button>
        </form>
      ) : (
        <>
          <ul className="ui-group mt-4" data-line-tools={item.kind}>
            {href ? (
              <li>
                <Link href={href} onClick={onClose} className="ui-row" data-line-source="">
                  <Book size={20} />
                  <span className="flex-1">{t("today.saintWords.readSource")}</span>
                </Link>
              </li>
            ) : null}
            {gathering ? (
              <li>
                <Link href={gathering.href} onClick={onClose} className="ui-row" data-line-gathering="">
                  <Flower size={20} />
                  <span className="ui-words">
                    {t("florNew.openGathering")}
                    <small dir="auto">{gathering.title}</small>
                  </span>
                </Link>
              </li>
            ) : null}
            <li>
              <button type="button" onClick={() => setWriting(true)} className="ui-row" data-line-note="">
                <Pen size={20} />
                <span className="flex-1">{t(item.note ? "bible.editNote" : "bible.addNote")}</span>
              </button>
            </li>
            {onWrite ? (
              <li>
                <button type="button" onClick={act(() => onWrite(item))} className="ui-row" data-line-write="">
                  <Quill size={20} />
                  <span className="flex-1">{t("study.florilegium.writePage")}</span>
                </button>
              </li>
            ) : null}
            {onShare ? (
              <li>
                <button type="button" onClick={act(() => onShare(item))} className="ui-row" data-line-share="">
                  <Share size={20} />
                  <span className="flex-1">{t("today.verse.shareAsPicture")}</span>
                </button>
              </li>
            ) : null}
          </ul>
          {onRemove ? (
            <button type="button" onClick={act(() => onRemove(item))} className="ui-quiet tap-press mt-3 w-full text-red" data-line-remove="">
              {t("prayers.diptychs.remove")}
            </button>
          ) : null}
        </>
      )}
    </Sheet>
  );
}
