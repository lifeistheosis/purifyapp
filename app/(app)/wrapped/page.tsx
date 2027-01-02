import { MobileTopBar } from "@/components/nav/MobileTopBar";
import { Wrapped } from "@/components/wrapped/Wrapped";

export const metadata = {
  title: "Purify Wrapped",
  description: "Your own year in Purify, and Purify's first.",
  robots: { index: false, follow: false },
};

/* A reader's own year, over the whole screen (N85), put together on the phone (components/wrapped/Wrapped.tsx). The bar is
   seen only in a test build, over the list of made-up readers. */
export default function WrappedPage() {
  return (
    <>
      <MobileTopBar titleKey="wrappedNew.name" back backFallback="/account" />
      <Wrapped />
    </>
  );
}
