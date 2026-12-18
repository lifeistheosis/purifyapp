"use client";

import { GlossedText } from "./GlossedText";
import { useTranslate } from "@/components/i18n/MessagesProvider";

/**
 * A Father's note told briefly (2.0). His word, 2026-11-29: "the commentarys are
 * overly long and its kinda impractice for a user to just read it 'alonggside'
 * the bible ... make a system that easily explains what the church father meant
 * in clear english and then its full reading with the exact quotes and not the
 * church fathers whole entire book". The plan and his calls:
 * docs/plans/v2.0/commentary-brief.md.
 *
 * Two parts, in two types, so nobody can take one for the other:
 * - what he teaches on this verse, in our plain words (the note's digest, sans),
 *   under the line every summary of ours carries, said first; a priest reads each before it
 *   is shown (his pick: "Your priest reads each");
 * - his own lines that say it, exactly as his edition prints them (the note's
 *   passages, serif), each cut whole from the note's own words, which a test
 *   holds them to (lib/bible/__tests__/noteBrief.test.ts).
 * The whole of his text stays one tap away, under the card's Continue reading.
 */
export function NoteBrief({
  digest,
  passages,
  size,
}: {
  digest: string;
  passages: readonly string[];
  /** The phone's sheet reads at the body's size; the computer's rail is narrower and a step smaller. */
  size: "sheet" | "rail";
}) {
  const { t } = useTranslate();
  const sheet = size === "sheet";
  return (
    <div data-note-brief="" className={sheet ? "space-y-4" : "space-y-3"}>
      <div>
        {/* Whose words these are, said before a reader reads them (round 6, item 4, his yes of 2026-12-18). */}
        <p className="mb-1.5 font-sans text-eyebrow text-paper/60">{t("cite.summary")}</p>
        {/* Our words, in English as his are (build 90 note 4: left to right under Arabic and Urdu). */}
        <p
          lang="en"
          dir="ltr"
          className={
            sheet
              ? "font-sans text-ui leading-[1.6] text-paper/90"
              : "font-sans text-detail leading-[1.6] text-paper/85"
          }
        >
          {digest}
        </p>
      </div>
      <div>
        <p className="mb-2 font-sans text-caption font-semibold text-paper/60">{t("saints.inHisOwnWords")}</p>
        {/* The edition's dashes stay in his words (checkMock allows them here by name; never in the app's own). */}
        <div
          lang="en"
          dir="ltr"
          data-mock-allow="emdash"
          data-mock-why="a Father's own words, as his edition prints them"
          className="space-y-2.5"
        >
          {passages.map((words, i) => (
            <GlossedText
              key={i}
              text={words}
              className={
                sheet
                  ? "font-serif text-ui leading-[1.62] text-paper/85"
                  : "font-serif text-detail leading-[1.55] text-paper/80"
              }
            />
          ))}
        </div>
      </div>
    </div>
  );
}
