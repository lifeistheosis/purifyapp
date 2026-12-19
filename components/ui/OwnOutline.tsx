"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

import { samePage } from "@/lib/ui/routeMotion";

/**
 * A loading outline drawn only for its own page (2.1, his report of 2026-12-19,
 * docs/plans/v2.1/bugs/back-and-book/). Next wraps every page below a loading.tsx in it, so a council's page
 * waited inside the councils list's outline, a prayer's inside the Prayers tab's, as a book did inside the
 * saints list's. A page below with no outline of its own waits on the page's own ground: never another page's
 * shape. The address is the page on its way (usePathname in an outline, as components/ui/AfterAMoment.tsx reads it).
 */
export function OwnOutline({ at, children }: { at: string; children: ReactNode }) {
  const pathname = usePathname() ?? at;
  return samePage(pathname, at) ? <>{children}</> : <div aria-hidden data-outline-none="" className="min-h-[100svh] bg-night" />;
}
