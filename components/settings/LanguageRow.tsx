"use client";

// The language, as a row of Settings (his note 11: "some pages are unnecessary for an extra page"). It had a page of its
// own with this one choice on it. It stands in the first group, by its globe and its own name, where a reader who
// cannot read the page finds it. The list is the one every language control opens (components/i18n/LanguageSheetList.tsx):
// from the foot of a phone, in the middle of a computer's window.

import { useState } from "react";

import { LanguageSheetList } from "@/components/i18n/LanguageSheetList";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { useApplyLocale } from "@/components/i18n/useApplyLocale";
import { Sheet } from "@/components/ui/Sheet";
import { LOCALES, type LocaleCode } from "@/lib/i18n/locales";
import { textDir } from "@/lib/i18n/textDir";

import { ButtonRow } from "./LitPanel";
import { GlobeGlyph } from "./glyphs";

export function LanguageRow() {
  const { locale, t } = useTranslate();
  const applyLocale = useApplyLocale();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const current = LOCALES.find((l) => l.code === locale && (l.ready || l.editorial)) ?? LOCALES[0];
  const select = (next: LocaleCode) => {
    setOpen(false);
    if (next === locale) return;
    setPending(true);
    void applyLocale(next).finally(() => setPending(false));
  };
  return (
    <div id="language" className="scroll-mt-24">
      <ButtonRow
        icon={<GlobeGlyph size={20} />}
        label={t("settings.language")}
        description={
          <bdi lang={current.code} dir={textDir(current.code)}>
            {current.nativeLabel}
          </bdi>
        }
        disabled={pending}
        opens
        expanded={open}
        data-language-picker=""
        onClick={() => setOpen(true)}
      />
      <Sheet open={open} onClose={() => setOpen(false)} title={t("footer.languageLabel")} desktop openFull>
        <LanguageSheetList locale={locale} onSelect={select} />
      </Sheet>
    </div>
  );
}
