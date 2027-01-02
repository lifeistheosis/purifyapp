"use client";

import { useEffect, useRef } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Check } from "@/components/ui/icons/Check";
import { Sheet } from "@/components/ui/Sheet";
import { languageIn } from "@/lib/chants/languageNames";
import { chantTitleKey } from "@/lib/chants/names";
import { homeWall } from "@/lib/chants/shelves";
import type { ChantIndexRow } from "@/lib/chants/types";

/**
 * The languages the library is sung in, as a list (2.2, N15): each by its own name, whole, with the chants there are in
 * it, where a row of pills showed the names alone and cut the last at the screen's edge.
 *
 * A choice closes the sheet, and the page changes once the sheet has gone: under it, the icons would move where nobody
 * sees them.
 */
export function ChantLanguages({
  open,
  onClose,
  index,
  languages,
  chosen,
  onChoose,
}: {
  open: boolean;
  onClose: () => void;
  index: readonly ChantIndexRow[];
  languages: readonly string[];
  /** Null is every language, each chant in the reader's own first. */
  chosen: string | null;
  onChoose: (language: string | null) => void;
}) {
  const { t } = useTranslate();
  const picked = useRef<{ language: string | null } | null>(null);
  const pick = (language: string | null) => {
    picked.current = language === chosen ? null : { language };
    onClose();
  };
  const gone = () => {
    const pick = picked.current;
    picked.current = null;
    if (pick) onChoose(pick.language);
  };
  const row = (language: string | null, name: string, chants?: string) => (
    <button key={language ?? "all"} type="button" onClick={() => pick(language)} aria-pressed={chosen === language} data-active={chosen === language ? "" : undefined} className="ui-row">
      <span className="ui-words">
        <span>
          <bdi>{name}</bdi>
        </span>
        {chants ? <small>{chants}</small> : null}
      </span>
      {chosen === language ? (
        <span className="text-ink">
          <Check size={20} />
        </span>
      ) : null}
    </button>
  );
  return (
    <Sheet open={open} onClose={onClose} title={t("chants.byLanguage")} desktop openFull>
      <div role="group" aria-label={t("chants.byLanguage")} className="ui-group">
        {row(null, t("chantsNew.allLanguages"))}
        {languages.map((language) =>
          row(
            language,
            languageIn(language, index),
            homeWall(index, { featured: null, language })
              .map((r) => t(chantTitleKey(r.key)))
              .join(" · "),
          ),
        )}
      </div>
      <WhenGone then={gone} />
    </Sheet>
  );
}

/** Runs `then` as the sheet it stands in has left the screen. */
function WhenGone({ then }: { then: () => void }) {
  const run = useRef(then);
  useEffect(() => {
    run.current = then;
  });
  useEffect(() => () => run.current(), []);
  return null;
}
