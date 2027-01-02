import { MobileTopBar } from "@/components/nav/MobileTopBar";
import { Wrapped } from "@/components/wrapped/Wrapped";
import { iconsThatLeave } from "@/lib/wrapped/film/leaves";
import { inPurify } from "@/lib/wrapped/purify";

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
      <Wrapped purify={inPurify()} mayLeave={iconsThatLeave()} />
    </>
  );
}
