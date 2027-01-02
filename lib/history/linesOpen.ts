// "From Christ to today" and the twelve Churches' lines of bishops (N17): its address, and whether this build has them. By
// itself, so that a page asks for it without a list of fourteen hundred men.

import { TEST_BUILD } from "@/lib/build/testBuild";

/**
 * His priest reads the lines first (docs/plans/theology/lines/for-a-priest.md, ten questions), so they stand in a test
 * build alone. Until then every other build keeps what it had: one page, Constantinople's bishops back to Christ.
 *
 * When he has read them this is `true`, and these go with it, all in one commit:
 *   - components/history/SuccessionLine.tsx, the old page, is taken out;
 *   - their two entries of STASH_PATHS become retired slots, and WAITING_FOR_A_PRIEST goes (scripts/native-build.mjs);
 *   - the search's words for the page (lib/search/buildCorpus.ts) and the website's front page
 *     (components/marketing/front/path/PathApostles.tsx) take the page's new name;
 *   - the website's own test that they are not there (tests/smoke/history.spec.ts) becomes a test of them.
 * lib/history/__tests__/lines.test.ts holds them together.
 */
export const LINES_OPEN: boolean = TEST_BUILD;

/** The page over the lines, at the address the line of Constantinople has had since 2.0. */
export const CHURCHES_PAGE = "/history/apostolic-succession";
