"use client";

import { useTranslate } from "@/components/i18n/MessagesProvider";

/** The film's name, the same in all twenty-one languages: it says that it is English, so on an Arabic page too it is read aloud and laid out as English. */
export function WrappedName() {
  const { t } = useTranslate();
  return (
    <span lang="en" dir="ltr">
      {t("wrappedNew.name")}
    </span>
  );
}
