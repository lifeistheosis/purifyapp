import type { ReactNode } from "react";

import { IS_STATIC_EXPORT } from "@/lib/platform/buildTarget";

/**
 * The computer's half of a page, on the website alone (2.1's reoptimization, his word of 2026-12-24: "the app feels
 * clunky in regards to things loading in and pages opening up").
 *
 * A page that is one design on a phone and another on a computer carries both, and the screen's width shows one. The
 * apps never show the computer's, at any width (`native-md-hidden`, app/globals.css: a tablet in the apps wears the
 * phone's), and drew it all the same, hidden, each time the page opened: 276 of the 518 elements of Prayers, 143 of
 * the 295 of Discover. In the apps' export it is left out: not drawn, not sent, not run.
 *
 * For a server component's page. Inside a client component the same is said by <WebOnly> (./PlatformGate.tsx), which
 * asks the phone and not the build.
 */
export function NotInApps({ children }: { children: ReactNode }) {
  return IS_STATIC_EXPORT ? null : children;
}
