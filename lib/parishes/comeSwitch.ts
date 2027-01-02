// "Come with me on Sunday" as a page (N28): its two addresses, and whether this build has them. By itself, so that a page's
// server half can ask without the phone's half (./come.ts).

import { TEST_BUILD } from "@/lib/build/testBuild";

/**
 * Its words wait for his priest, so it stands in a test build alone. When he has read them: the website has the page
 * first, and only then an app that sends links to it.
 */
export const COME_OPEN: boolean = TEST_BUILD;

/** The friend's page, and the page of the reader who invites. */
export const COME = "/come";
export const INVITE = "/parishes/invite";
