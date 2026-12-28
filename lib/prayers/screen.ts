/**
 * The prayer in a screen of its own (2.1, his note 83 of 2026-12-28, on build 121: "make a nice smooth animation when you
 * click begin and it makes a dedicated pop up to start the prayer rather then a all in one page scroll screen"; the
 * design, C, "only the words", his pick of the same day: docs/plans/v2.1/prayer-screen/).
 *
 * THE ONE SWITCH. On, Begin opens the prayer over the page that stands there, and a prayer's page is one still screen:
 * its icon, its name and Begin. Off, the prayer's page is the one of build 121, whole, with its words under its head, and
 * nothing of the screen is drawn, asked for or brought in. Every test that holds a prayer's page runs it both ways.
 *
 * It is read once, as the app is built. A build can be cut the other way without touching the code, to look at both.
 */
const asked = process.env.NEXT_PUBLIC_PRAYER_SCREEN;

export const PRAYER_SCREEN: boolean = asked === undefined || asked === "" ? false : asked === "1";
