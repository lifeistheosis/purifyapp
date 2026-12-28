/**
 * The prayer in a screen of its own (2.1, his note 83 of 2026-12-28, on build 121: "make a nice smooth animation when you
 * click begin and it makes a dedicated pop up to start the prayer rather then a all in one page scroll screen"; the
 * design, C, "only the words", his pick of the same day: docs/plans/v2.1/prayer-screen/).
 *
 * THE ONE SWITCH, on since December 28, 2026. On, Begin opens the prayer over the page that stands there, and a prayer's
 * page is one still screen: its icon, its name and Begin. Off, the prayer's page is the one of build 121, whole, with its
 * words under its head, and nothing of the screen is drawn, asked for or brought in. Every test that holds a prayer's page
 * runs it both ways.
 *
 * It is read once, as the app or the website is built. NEXT_PUBLIC_PRAYER_SCREEN=0 builds the old page without touching the
 * code; nothing else turns it off.
 */
export const PRAYER_SCREEN: boolean = process.env.NEXT_PUBLIC_PRAYER_SCREEN !== "0";
