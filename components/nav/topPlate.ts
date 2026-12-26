/**
 * Every round button at the top of a screen that a page sets there: the way
 * back and whatever it puts opposite (•••, Share, Save), in the reader's
 * plates and in the overlay bar alike. The bar's own search, and the
 * website's menu, are drawn at the same h-11 w-11 (oneTopBar.test.ts).
 *
 * h-11, the house's 44px target (2.75rem, 47px on the app's 17px root), the
 * size the way back has had since build 88 note 5. Build 89 note 15, his
 * words: "not optimized (size and positioning)". The reader's ••• stood at
 * h-10 beside it, 43px against 47px. One size now, held by
 * lib/ui/__tests__/topPlates.test.ts.
 */
export const TOP_PLATE = "h-11 w-11 inline-flex shrink-0 items-center justify-center rounded-pill";

/**
 * Every mark on those buttons, at one weight: the way back's 20px chevron on
 * its 1.8 line. The save was drawn at 19px on a 1.7 line, the share at 18px.
 */
export const TOP_ICON = { size: 20, strokeWidth: 1.8 } as const;

/**
 * The bar those buttons stand in, on every page: a page's own (MobileTopBar) and the apps' back bar (NativeBackBar)
 * alike (his word, 2026-12-25: "the top bar should always stay consistent throughout the app"). The back bar kept its
 * own margin, button and ground until 2.1, so on 27 pages Back stood 6.5px further left and the last button 4.5px
 * further right, and the bar had no search.
 */
export const TOP_BAR = "topbar-safe sticky top-0 z-30 flex h-12 items-center gap-1 border-b border-white/8 bg-night/95 px-2 backdrop-blur";

/** The way back in it. */
export const TOP_BACK = `${TOP_PLATE} text-paper/80 transition-colors hover:text-paper focus-visible:outline-2 focus-visible:outline-paper focus-visible:outline-offset-2`;
