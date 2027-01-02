import { MobileTopBar } from "@/components/nav/MobileTopBar";
import { Wrapped } from "@/components/wrapped/Wrapped";
import { publishedEvents } from "@/lib/history/events";
import { isLocaleSelectable, LOCALES } from "@/lib/i18n/locales";
import { SAINTS } from "@/lib/saints/saints";

export const metadata = {
  title: "Purify 2026 Wrapped",
  description: "Your own year in Purify, and Purify's first.",
  robots: { index: false, follow: false },
};

/* A reader's own year, over the whole screen (N85), put together on the phone (components/wrapped/Wrapped.tsx). The bar is
   seen only in a test build, over the list of made-up readers. What Purify holds today is counted from its own files. */
export default function WrappedPage() {
  return (
    <>
      <MobileTopBar titleKey="wrappedNew.name" back backFallback="/account" />
      <Wrapped
        purify={{
          saints: SAINTS.length,
          works: SAINTS.reduce((sum, s) => sum + s.works.length, 0),
          history: publishedEvents().length,
          languages: LOCALES.filter((l) => isLocaleSelectable(l.code)).length,
        }}
      />
    </>
  );
}
