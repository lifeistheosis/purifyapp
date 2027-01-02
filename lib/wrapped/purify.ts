// What is in Purify today, counted from its own files (Purify Wrapped, N85). For the server: the saints' list is long, and
// the page carries the four numbers alone (app/(app)/wrapped/page.tsx). Each has its words in `wrappedNew.now.*`, and the two
// are held together by __tests__/purify.test.ts.

import { publishedEvents } from "@/lib/history/events";
import { isLocaleSelectable, LOCALES } from "@/lib/i18n/locales";
import { SAINTS } from "@/lib/saints/saints";
import type { InPurify } from "./story";

export const inPurify = (): InPurify => ({
  saints: SAINTS.length,
  works: SAINTS.reduce((sum, s) => sum + s.works.length, 0),
  history: publishedEvents().length,
  languages: LOCALES.filter((l) => isLocaleSelectable(l.code) && !l.unread).length,
});
