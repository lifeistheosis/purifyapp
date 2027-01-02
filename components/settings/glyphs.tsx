import type { ReactNode } from "react";

// The glyphs of Settings' rows that are letters rather than drawings (1.8):
// each is a drawing of the setting, not a word, so a screen reader is given
// the row's name and never these. As wide as the app's own icons beside them
// (components/ui/icons), chosen in components/settings/SettingsClient.tsx. Divided by --letters (lib/ui/phoneTextSize.ts),
// so a phone's larger letters leave them their size, as they leave the drawings beside them.

/** Left to right in every language: a drawing of Latin letters, which Arabic's direction would turn round. */
const Letters = ({ children }: { children: ReactNode }) => (
  <span aria-hidden dir="ltr" className="inline-flex w-5 items-baseline justify-center whitespace-nowrap font-serif text-[calc(16px/var(--letters,1))] font-medium leading-none text-ink">
    {children}
  </span>
);

/** Reader font: the letter twice, as the reader's own settings mark draws it (components/bible/ReaderMoreSheet.tsx, AaMark). */
export const FacesGlyph = () => <Letters>Aa</Letters>;

/** Reader size: a small letter and a large one. */
export const SizesGlyph = () => (
  <Letters>
    <span className="text-[calc(11px/var(--letters,1))]">A</span>
    <span className="text-[calc(17px/var(--letters,1))]">A</span>
  </Letters>
);

/** Interlinear: the Greek beside the English, as its first letter. */
export const AlphaGlyph = () => (
  <Letters>
    <span className="text-[calc(19px/var(--letters,1))]">α</span>
  </Letters>
);

/** Language: the globe the language switcher wears (components/i18n/LocaleSwitcher.tsx). */
export function GlobeGlyph({ size = 18 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12 H21" />
      <path d="M12 3 C15 6.5 15 17.5 12 21 C9 17.5 9 6.5 12 3 Z" />
    </svg>
  );
}
