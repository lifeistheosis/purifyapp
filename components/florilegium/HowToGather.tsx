"use client";

// Where a line is gathered from: the two places that have the button, and a way to each (update notes, N12). A reader with an
// empty Florilegium was told to use a button by a name it no longer has, and was led nowhere.

import Link from "next/link";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Book } from "@/components/ui/icons/Book";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { Quill } from "@/components/ui/icons/Quill";

/** A doctrine whose first part ends on the Fathers' own words, each with its Gather. The first doctrine of the path has none, and in half the studies they stand at the end of the last part alone. */
export const FATHERS_DOOR = "/theology/holy-tradition/read";

export function HowToGather() {
  const { t } = useTranslate();
  const rows = [
    { href: "/bible", Icon: Book, name: t("florNew.howBible"), line: t("florNew.howBibleLine") },
    { href: FATHERS_DOOR, Icon: Quill, name: t("florNew.howFathers"), line: t("florNew.howFathersLine") },
  ];
  return (
    <section aria-labelledby="florilegium-how" data-florilegium-how="">
      <h2 id="florilegium-how" className="ui-heading">
        {t("florNew.how")}
      </h2>
      <ul className="ui-group mt-3">
        {rows.map(({ href, Icon, name, line }) => (
          <li key={href}>
            <Link href={href} className="ui-row">
              <Icon size={22} />
              <span className="ui-words">
                {name}
                <small>{line}</small>
              </span>
              <ChevronRight size={16} className="rtl:-scale-x-100" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
