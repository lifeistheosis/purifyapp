// Whether the reader asked for the notices of feasts and fasts (N55). Small, and a file of its own: the app asks it at every
// start (components/native/NativeBridge.tsx), and what lays the notices (lib/push/churchDays.ts) is fetched only when it is
// needed.

import { TEST_BUILD } from "@/lib/build/testBuild";

/** Whether this build has it at all. A test build is never the website (next.config.ts), so no page there shows it. */
export const CHURCH_DAYS_HERE: boolean = TEST_BUILD;

/** "1" while the reader wants them. On the device alone, like the calendar they hang on. */
export const CHURCH_DAYS_KEPT = "purify:push.church-days";

export function churchDaysKept(): boolean {
  try {
    return localStorage.getItem(CHURCH_DAYS_KEPT) === "1";
  } catch {
    return false;
  }
}
