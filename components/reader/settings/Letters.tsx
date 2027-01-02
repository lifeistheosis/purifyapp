"use client";

// What the page's letters are like, in two rows (note 23): how large, and then
// the face and the space between the lines. Nothing is named, because each
// thing is drawn as what it does and the page over the sheet shows it at once;
// a screen reader hears every name.
//
// The size is Settings' own slider (components/settings/ReaderSize.tsx), the
// same stops and the same look, between a small letter and a large one that
// step it by one. Until 2.1 it was four A's in a row, the face three names and
// the spacing three more, each row under a heading of its own, in a sheet that
// stood over the chapter it was changing.

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { FONT_CLASSES, useReaderPrefs, type ReaderFont, type ReaderLeading, type ReaderSize } from "@/components/reader/ReaderPrefs";
import { SIZE_KEYS, SizeSlider } from "@/components/settings/ReaderSize";
import { cn } from "@/lib/cn";
import { TEXT_SIZES } from "@/lib/reader/textSize";

/** What shows a face, on its button and on each look's small page: the letter large and small, a drawing and no word. */
export const SPECIMEN = "Aa";

const FACES: readonly { face: ReaderFont; name: string }[] = [
  { face: "serif", name: "bible.fontSerif" },
  { face: "display", name: "settings.fontDisplay" },
  { face: "sans", name: "settings.fontSans" },
];

/** Half of the space between two lines of the drawing. */
const SPACES: readonly { space: ReaderLeading; name: string; gap: number }[] = [
  { space: "normal", name: "bible.leadingNormal", gap: 3.5 },
  { space: "relaxed", name: "bible.leadingRelaxed", gap: 5.5 },
  { space: "loose", name: "bible.leadingLoose", gap: 8 },
];

export function Letters({
  startSize,
}: {
  /** The size a reader who never chose one sees on this page, so the knob stands where the page does (BIBLE_START_SIZE). */
  startSize?: ReaderSize;
}) {
  const { t } = useTranslate();
  const { size, setSize, font, setFont, leading, setLeading } = useReaderPrefs(startSize);
  const at = TEXT_SIZES.indexOf(size);
  const last = TEXT_SIZES.length - 1;
  const step = (by: number) => setSize(TEXT_SIZES[Math.min(last, Math.max(0, at + by))]);
  return (
    <div className="rs-letters">
      <div className="rs-size">
        {/* For a finger alone: the slider between them answers the keys and a screen reader. */}
        <button type="button" aria-hidden tabIndex={-1} disabled={at === 0} onClick={() => step(-1)} className={cn("rs-a tap-press", FONT_CLASSES[font])}>
          A
        </button>
        <SizeSlider at={at} names={TEXT_SIZES.map((s) => t(SIZE_KEYS[s]))} label={t("bible.textSize")} onChange={(i) => setSize(TEXT_SIZES[i])} />
        <button type="button" aria-hidden tabIndex={-1} disabled={at === last} onClick={() => step(1)} className={cn("rs-a tap-press", FONT_CLASSES[font])} data-large="">
          A
        </button>
      </div>
      <div className="rs-two">
        <div role="group" aria-label={t("bible.fontLabel")} className="ui-choice">
          {FACES.map(({ face, name }) => (
            <button key={face} type="button" aria-pressed={font === face} aria-label={t(name)} title={t(name)} onClick={() => setFont(face)}>
              <span aria-hidden dir="ltr" className={cn("rs-face", FONT_CLASSES[face])}>
                {SPECIMEN}
              </span>
            </button>
          ))}
        </div>
        <div role="group" aria-label={t("bible.lineSpacing")} className="ui-choice">
          {SPACES.map(({ space, name, gap }) => (
            <button key={space} type="button" aria-pressed={leading === space} aria-label={t(name)} title={t(name)} onClick={() => setLeading(space)}>
              <svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" aria-hidden>
                <path d={`M4 ${12 - gap}H20M4 12H20M4 ${12 + gap}H14`} className="rtl:origin-center rtl:-scale-x-100" />
              </svg>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
