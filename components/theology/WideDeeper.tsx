"use client";

import { useEffect, useRef, type ReactNode } from "react";

import { useWide } from "@/lib/shop/useWide";
import { GO_DEEPER } from "@/lib/theology/goDeeper";

/**
 * Go deeper on a computer. Both halves of Theology's page are in it, the computer's and the phone's (./TheologyHub.tsx), and an
 * address opens at the first thing that bears its name, seen or not. So `/theology#go-deeper`, which the ninth step, the
 * studies and readers' own links open, is the name of the half that is seen, and the other goes without.
 */
export function WideDeeper({ children }: { children: ReactNode }) {
  const wide = useWide();
  const section = useRef<HTMLElement>(null);
  // Drawn on the device, it has its name before the router looks for it. A page the server drew has it only once this runs,
  // and by then the browser has looked: whoever opened the address itself, and has not moved, is taken there.
  const named = useRef(wide);
  useEffect(() => {
    if (named.current || window.location.hash !== `#${GO_DEEPER}` || window.scrollY > 0) return;
    if (section.current?.getClientRects().length) section.current.scrollIntoView({ behavior: "instant" });
  }, []);
  return (
    <section ref={section} id={wide ? GO_DEEPER : undefined} className="pf-row tw-deeper" aria-labelledby="tw-deeper">
      {children}
    </section>
  );
}
