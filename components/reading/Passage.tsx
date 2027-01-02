"use client";

import Link from "next/link";

import { Reference } from "@/components/bible/Reference";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { FatherFace } from "@/components/theology/FatherFace";
import { Book } from "@/components/ui/icons/Book";
import type { ShownPassage } from "@/lib/reading/collectionView";

import css from "./library.module.css";

/** Words of no more letters than this are set larger. */
const SHORT = 170;

/** A passage's words, in the letters of what is read: How you feel, on the Library's front page and on a feeling's own. */
export function PassageWords({ passage }: { passage: ShownPassage }) {
  return (
    <blockquote lang="en" dir="ltr" data-short={passage.text.length <= SHORT ? "" : undefined} className={css.voiceWords}>
      {passage.text}
    </blockquote>
  );
}

/**
 * Who said it, and exactly where it stands, which is the way there: the Father's face, his name, and the work and the place
 * in it; or the writer of the book of Scripture, and the verses. A book whose writer has no picture (the Psalms, Sirach)
 * wears a book, never another saint's face over words that are not his.
 *
 * `whole` names the edition as well, as every quotation's line does (components/citations/SourceLine.tsx).
 */
export function SaidBy({ passage: p, whole = false }: { passage: ShownPassage; whole?: boolean }) {
  const { t } = useTranslate();
  const face = p.face ? (
    <FatherFace father={{ slug: p.face.slug, name: "", iconUrl: p.face.iconUrl }} size={44} centred />
  ) : (
    <span aria-hidden data-passage-mark="book" className="grid size-[44px] shrink-0 place-items-center rounded-full bg-fill text-quiet">
      <Book size={20} />
    </span>
  );
  if (p.kind === "scripture") {
    const verse = `${t(`bible.books.${p.book}`)} ${p.reference}`;
    return (
      <Link href={p.href} prefetch={false} data-said-by="scripture" className="flex items-center gap-3">
        {face}
        <span className="min-w-0 flex-1">
          <span className="block font-sans text-ui font-semibold leading-[1.3] text-ink">
            <Reference>{verse}</Reference>
          </span>
          <span className="ui-caption mt-0.5 block">{t(p.translation === "kjv" ? "reading.collection.kjv" : "reading.collection.brenton")}</span>
        </span>
      </Link>
    );
  }
  // A work no one signed is known by its title alone.
  const place = [p.author ? p.work : null, p.place, whole ? p.mark : null, whole ? p.edition : null].filter(Boolean).join(", ");
  return (
    <Link href={p.href} prefetch={false} data-said-by="father" className="flex items-center gap-3">
      {face}
      <span lang="en" dir="ltr" className="min-w-0 flex-1 rtl:text-right">
        <span className="block font-sans text-ui font-semibold leading-[1.3] text-ink">{p.author || p.work}</span>
        {place ? (
          <span className="ui-caption mt-0.5 block">
            <Reference>{place}</Reference>
          </span>
        ) : null}
      </span>
    </Link>
  );
}
