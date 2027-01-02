"use client";

// What can be done with a passage gathered verse by verse, as the one thing it is (update notes, N12): read it where it
// stands, or take all of it out. What belongs to one verse is at that verse (./LineSheet.tsx).

import Link from "next/link";
import { useState } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Book } from "@/components/ui/icons/Book";
import { Sheet } from "@/components/ui/Sheet";
import { passageReference, type VerseItem } from "@/lib/florilegium/groupLines";
import { lineHref } from "@/lib/florilegium/href";

export function PassageSheet({ verses, onClose, onRemove }: { verses: readonly VerseItem[] | null; onClose: () => void; onRemove: (verses: readonly VerseItem[]) => void }) {
  const { t } = useTranslate();
  // What the sheet shows stays while it goes down.
  const [shown, setShown] = useState(verses);
  if (verses && verses !== shown) setShown(verses);
  const href = shown ? lineHref(shown[0]) : null;
  if (!shown || !href) return null;
  return (
    <Sheet open={verses !== null} onClose={onClose} title={passageReference(shown)} desktop bodyClassName="pt-1">
      <ul className="ui-group" data-line-tools="passage">
        <li>
          <Link href={href} onClick={onClose} className="ui-row">
            <Book size={20} />
            <span className="flex-1">{t("today.saintWords.readSource")}</span>
          </Link>
        </li>
      </ul>
      <button
        type="button"
        onClick={() => {
          onClose();
          onRemove(shown);
        }}
        className="ui-quiet tap-press mt-3 w-full text-red"
        data-line-remove=""
      >
        {t("prayers.diptychs.remove")}
      </button>
    </Sheet>
  );
}
