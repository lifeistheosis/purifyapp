"use client";

import Link from "next/link";

import { BookPicture } from "@/components/covers/BookPicture";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { cn } from "@/lib/cn";
import type { Card } from "@/lib/reading/select";

import css from "./library.module.css";

export type LibraryPlace = { href: string; labelKey: string; /** One line, or several short names told apart by middle dots. */ lineKeys: string[]; cover?: Card["cover"] };

/**
 * The rest of the Library (N24): everything that is a page of its own, as one list of rows, each with the picture of a book
 * that stands behind it. The themes and the traditions, seven shelves until now, have a page each.
 */
export function Places({ places }: { places: LibraryPlace[] }) {
  const { t } = useTranslate();
  return (
    <section aria-labelledby="row-library" data-reading-row="library" className="mt-8 md:mt-10">
      <h2 id="row-library" className="ui-heading">
        {t("reading.row.alsoInLibrary")}
      </h2>
      <ul className={cn("ui-group mt-3", css.covered)}>
        {places.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="ui-row">
              <BookPicture title="" cover={l.cover} carry={false} className="w-11 rounded-[7px]" />
              <span className="ui-words">
                {t(l.labelKey)}
                <small>{l.lineKeys.map((k) => t(k)).join(" · ")}</small>
              </span>
              <ChevronRight size={16} className="rtl:-scale-x-100" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
