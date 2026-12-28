"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

import { PRAYER_SCREEN } from "@/lib/prayers/screen";
import { overPage, prayerStillOpen, useOverThisPage } from "@/lib/prayers/screenOver";

/**
 * Where a prayer begun from Today or Prayers stands (2.1), beside the player and for the same reason: Today is outside the
 * (app) group. Draws nothing on a page without a Begin, and nothing before that page stands still (lib/prayers/screenOver.ts).
 */
export function PrayerOverHost() {
  const here = useOverThisPage();
  const pathname = usePathname();
  useEffect(() => {
    if (!PRAYER_SCREEN) return;
    prayerStillOpen(true);
    // Back to a page it stood over, before that page is drawn; or Forward, on this very page, to a prayer closed by Back.
    const stepped = () => prayerStillOpen(window.location.pathname !== pathname);
    window.addEventListener("popstate", stepped);
    return () => window.removeEventListener("popstate", stepped);
  }, [pathname]);

  const Page = here ? overPage()?.OverPage : undefined;
  return here && Page ? <Page key={here.door.href} door={here.door} open={here.open} /> : null;
}
