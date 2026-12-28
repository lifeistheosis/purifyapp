"use client";

import Link from "next/link";
import { useEffect, useRef, type ComponentProps, type MouseEvent } from "react";

import { goingDone } from "@/lib/nav/going";
import { PRAYER_SCREEN } from "@/lib/prayers/screen";
import { beginHref } from "@/lib/prayers/screenDoors";
import { openPrayer, readyPrayer } from "@/lib/prayers/screenOver";

/**
 * A Begin on another page than the prayer's own (2.1): it opens the prayer over the page it stands on, in one movement, and
 * the page is there as it was when the prayer has closed. It stays a link, to the prayer's page with its screen up, so it
 * works before the page has woken, in a new window, and where the words are not here yet.
 */
export function PrayerDoorLink({ href, ...rest }: ComponentProps<typeof Link> & { href: string }) {
  const to = beginHref(href);
  const link = useRef<HTMLAnchorElement>(null);
  useEffect(() => (link.current ? readyPrayer(to, link.current) : undefined), [to]);
  const tapped = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (!openPrayer(to)) return;
    e.preventDefault();
    // No page is coming: the link is not held as if one were (lib/nav/going.ts).
    goingDone();
  };
  return <Link {...rest} ref={link} href={to} onClick={PRAYER_SCREEN ? tapped : undefined} />;
}
