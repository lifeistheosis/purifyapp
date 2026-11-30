// The desktop reading standard for the reading surfaces that keep their own
// sizes: a saint's Life, quotes, hymns and miracles, a history account, a
// theology study. His word of 2026-11-30 on a Father's work at 1680px wide
// ("make it wider, make the text a little bit more cleaner, spaced out, and
// make this the standard for everything on desktop ... optimizes itself
// automatically to the screen"), and his yes the same day to the works,
// councils and Bible ("yes to all, continue"), whose sizes are the reader's
// (components/reader/ReaderPrefs.tsx, SIZE_CLASSES). Above 1280px the column
// and the text grow with the window by the same proportions: as at 1280px,
// about a tenth more at 1680px and a sixth more at 1920px, where they stop.
//
// A plain module, not the reader's client one, so the server pages that set
// these surfaces can read it. Each class is written out whole, so the
// stylesheet carries it (Tailwind reads lib/).

export const DESKTOP_READING = {
  /** A 680px column, growing as the Bible's does to 794px. */
  column: "xl:max-w-[clamp(680px,calc(465px+17.1vw),794px)]",
  /** A 760px column (a history account, a saint's miracles), growing in step to 880px. */
  wide: "xl:max-w-[clamp(760px,calc(520px+18.75vw),880px)]",
  /** Text set at 16.5px, 17px and 19px. */
  text16: "xl:[font-size:clamp(16.5px,calc(11.22px+0.4125vw),19.14px)]",
  text17: "xl:[font-size:clamp(17px,calc(11.56px+0.425vw),19.72px)]",
  text19: "xl:[font-size:clamp(19px,calc(12.92px+0.475vw),22.04px)]",
} as const;

