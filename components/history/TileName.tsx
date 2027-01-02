"use client";

import { useTranslate } from "@/components/i18n/MessagesProvider";

/** From this many letters on a word may be wider than the narrowest tile, in one of the 21 languages. */
const LONG = 10;

/**
 * A name in a tile, in the reader's language. A long word goes to a line of its own before it is parted, and is parted only
 * where that line too is short of it: "Imperial and con-ciliar Church" stood in a tile whose next line had room for the word.
 */
export function TileName({ k }: { k: string }) {
  const { t } = useTranslate();
  const pieces = t(k).match(/\s+|[^\s–-]+[–-]?/g) ?? [];
  return (
    <>
      {pieces.map((piece, i) =>
        piece.length < LONG ? (
          piece
        ) : (
          <span key={i} className="history-long-word">
            {piece}
          </span>
        ),
      )}
    </>
  );
}
