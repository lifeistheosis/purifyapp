"use client";

import Link from "next/link";

import { BookPicture } from "@/components/covers/BookPicture";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { cn } from "@/lib/cn";
import { themeKey, type ThemeGroup, type ThemeId } from "@/lib/reading/catalog";
import type { Card } from "@/lib/reading/select";

import css from "./library.module.css";

export type ThemeGroupShown = { group: ThemeGroup; themes: { id: ThemeId; works: number; cover?: Card["cover"] }[] };

const NAMES: Record<ThemeGroup, string> = {
  passions: "reading.row.passions",
  virtues: "reading.row.virtues",
  life: "reading.row.life",
  seasons: "reading.filter.seasons",
};

/**
 * The Library's themes (N24): each passion, virtue, trouble and season as a row, with the picture of the book that speaks to
 * it best and how many works do. A row opens the Library's own list, filtered to it.
 */
export function ThemesPage({ groups }: { groups: ThemeGroupShown[] }) {
  const { t, tn } = useTranslate();
  return (
    <section className="bg-night px-5 pb-16 pt-4 md:px-8 md:pt-12">
      <div className="mx-auto w-full max-w-[1100px]">
        <h1 className="hidden text-heading leading-tight text-paper md:block native-md-hidden">{t("reading.work.themes")}</h1>
        <div className="md:grid md:grid-cols-2 md:gap-x-5">
          {groups.map(({ group, themes }, i) => (
            <section key={group} aria-labelledby={`themes-${group}`} className={i === 0 ? "md:mt-8" : "mt-8"}>
              <h2 id={`themes-${group}`} className="ui-heading">
                {t(NAMES[group])}
              </h2>
              <ul className={cn("ui-group mt-3", css.covered)}>
                {themes.map((x) => (
                  <li key={x.id}>
                    <Link href={`/reading?theme=${x.id}`} prefetch={false} className="ui-row">
                      <BookPicture title="" cover={x.cover} carry={false} eager={i === 0} className="w-11 rounded-[7px]" />
                      <span className="ui-words">
                        {t(themeKey(x.id))}
                        <small>{tn("saints.workCount", x.works)}</small>
                      </span>
                      <ChevronRight size={16} className="rtl:-scale-x-100" />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </section>
  );
}
