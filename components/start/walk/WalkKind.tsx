"use client";

import { useRef, type ReactNode } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { PlainNote } from "@/components/plain/PlainRow";
import { Check } from "@/components/ui/icons/Check";
import { CUSTOMS, KINDS, KIND_LIST, NOT_SURE, SOURCES, WORDS, type Why } from "@/lib/start/firstLiturgy";
import { updatePlan, useLiturgyPlan } from "@/lib/start/liturgyPlan";
import type { WalkPart } from "@/lib/start/walk";
import { movePage } from "@/lib/ui/inPageMove";
import { onRadioKeys } from "@/lib/ui/radioKeys";
import { useMounted } from "@/lib/useMounted";

import { Quoted } from "./WalkPart";

/**
 * Which kind of church it is, and what may be seen there (2.1, N27). The kinds, their notes, their languages and customs are
 * the guide of 1.7's, row for row and word for word (lib/start/firstLiturgy.ts). Once one is chosen the list gives way to it,
 * with its customs under it, and Change brings the list back.
 */
export function WalkKind({ part, children }: { part: WalkPart; children: ReactNode }) {
  const { t } = useTranslate();
  const mounted = useMounted();
  const chosen = useLiturgyPlan().kind;
  const box = useRef<HTMLDivElement>(null);
  const kind = mounted && chosen ? KINDS[chosen] : null;
  const choose = (i: number) => movePage(() => void updatePlan((p) => ({ ...p, kind: KIND_LIST[i].id })), { grows: [box.current] });
  const again = () => movePage(() => void updatePlan((p) => ({ ...p, kind: null })), { grows: [box.current] });

  return (
    <div className="walk-one">
      <header>
        <h1 id="walk-title" className="prayer-name">
          {t(part.title)}
        </h1>
        <p className="prayer-line">{t(part.lead!)}</p>
      </header>
      <div ref={box} data-walk-kind={kind?.id ?? ""} className="walk-kind">
        {kind ? (
          <>
            <div className="ui-card walk-chosen">
              <span className="ui-words">
                {t(kind.name.key)}
                {kind.note ? <small>{t(kind.note.key)}</small> : null}
              </span>
              <button type="button" onClick={again} className="ui-quiet ui-small hit-44">
                {t(WORDS.ready.change.key)}
              </button>
            </div>
            {kind.id === "unsure" ? (
              <section className="walk-note">
                <h2 className="ui-heading">{t(WORDS.kind.unsureTitle.key)}</h2>
                {NOT_SURE.map((line) => (
                  <p key={line.key} className="ui-text">
                    {t(line.key)}
                  </p>
                ))}
              </section>
            ) : null}
            <section aria-labelledby="walk-customs" className="walk-note">
              <h2 id="walk-customs" className="ui-heading">
                {t(kind.see.key)}
              </h2>
              <p className="ui-line">{t(WORDS.customs.lead.key)}</p>
              <ul className="walk-customs">
                {kind.language ? <li className="ui-text">{t(kind.language.key)}</li> : null}
                {kind.customs.map((id) => (
                  <li key={id}>
                    <p className="ui-text">{t(CUSTOMS[id].line.key)}</p>
                    {CUSTOMS[id].why ? <CustomWhy why={CUSTOMS[id].why!} /> : null}
                  </li>
                ))}
              </ul>
            </section>
          </>
        ) : (
          <div role="radiogroup" aria-labelledby="walk-title" className="ui-group">
            {KIND_LIST.map((k, i) => (
              <button
                key={k.id}
                type="button"
                role="radio"
                aria-checked={false}
                tabIndex={i === 0 ? 0 : -1}
                onClick={() => choose(i)}
                onKeyDown={(e) => onRadioKeys(e, KIND_LIST.length, i, () => {})}
                className="ui-row"
              >
                <span className="ui-words">
                  {t(k.name.key)}
                  {k.note ? <small>{t(k.note.key)}</small> : null}
                </span>
                <span aria-hidden className="ui-check">
                  <Check size={15} strokeWidth={2.4} />
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
      {children}
    </div>
  );
}

/** What a custom rests on, as the guide of 1.7 has it. */
function CustomWhy({ why }: { why: Why }) {
  const { t, locale } = useTranslate();
  const quotes = why.quotes.map((q) => ({ text: q.text, of: SOURCES[q.source].label.key, at: q.at, href: SOURCES[q.source].href ?? "" }));
  return (
    <PlainNote label={t(WORDS.ui.why.key)}>
      <p className="ui-text">{t(why.line.key)}</p>
      {quotes.map((q, i) => (
        <Quoted key={q.text} quote={q} door={q.href !== "" && quotes[i + 1]?.href !== q.href} all={quotes} />
      ))}
      {locale !== "en" && quotes.length > 0 ? <p className="ui-caption">{t(WORDS.ui.english.key)}</p> : null}
    </PlainNote>
  );
}
