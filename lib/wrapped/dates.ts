// The days Purify Wrapped tells, and the day it opens (N85). Every date of it stands here and nowhere else.

import { TEST_BUILD } from "@/lib/build/testBuild";

/** The year that is told: Purify's own first. */
export const TOLD_YEAR = 2026;
export const NEW_YEAR = "2026-01-01";
export const LAST_DAY = "2026-12-31";
/** The day Purify opened (the day Ven decided; lib/invest/plan.ts has it too). A few accounts are older than that. */
export const FIRST_DAY = "2026-05-19";

/** The year in its name, and the one the opening lays in stone: "Purify 2026 Wrapped" (Ven, January 2, 2027). */
export const NAME_YEAR = 2026;

/** The day it opens for readers. In a build for Ven's own phone it is open now. */
export const OPENS = "2027-07-01";

/** The last day it plays by itself for who has not seen it. After that it is in Settings and the users' Vault, and the next
 *  year's is on its way. */
export const LAST_BY_ITSELF = "2027-12-31";

/** `today` is the reader's own day, "2027-07-01". */
export const isOpen = (today: string): boolean => TEST_BUILD || today >= OPENS;

/** A day that belongs to the year told. */
export const isTold = (day: string): boolean => day >= NEW_YEAR && day <= LAST_DAY;
