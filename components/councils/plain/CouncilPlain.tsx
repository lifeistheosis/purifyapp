"use client";

import Link from "next/link";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { PLAIN_COUNCILS } from "@/lib/councils/plain";

import "./councils.css";

/**
 * One of the seven in plain words (2.1, N39): the question that stood under its icon on the list, how it came to be asked, the
 * answer, and why it matters to somebody today; and at their end who wrote these words, the editorials, and from what. The row
 * "In plain words" lets it down (components/clarity/PlainWords.tsx).
 */
export function CouncilPlain({ n }: { n: number }) {
  const { t } = useTranslate();
  const c = PLAIN_COUNCILS[n];
  if (!c) return null;
  return (
    <div data-council-plain="" className="council-plain">
      <h2 className="ui-heading">{t(c.question)}</h2>
      <p className="ui-text">{t(c.story)}</p>
      <h2 className="ui-heading">{t("clarity.yes")}</h2>
      <p className="ui-text">{t(c.answer)}</p>
      <h2 className="ui-heading">{t("clarity.why")}</h2>
      <p className="ui-text">{t(c.why)}</p>
      <p className="ui-caption">{t("study.heresies.oursAwaitingReview")}</p>
      {c.more ? (
        <div className="ui-group">
          <Link href={c.more.href} className="ui-row">
            <span className="ui-words">{t(c.more.line)}</span>
            <ChevronRight size={16} className="rtl:-scale-x-100" />
          </Link>
        </div>
      ) : null}
    </div>
  );
}
