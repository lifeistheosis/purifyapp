"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/**
 * An old link to "/bible?q=John 15:26" goes on to the verse (2.0, his report
 * of 2026-11-30: a cross-reference on the Filioque opened the Bible's books).
 * The theology and apologetics pages linked their Scripture that way, and a
 * page kept from before (a browser's copy, a link shared or saved) still
 * does; they link straight to the verse now (scriptureHref). Words that name
 * nothing leave the reader on the books. The parser is fetched only when
 * there is a query to read, so the Bible's page carries nothing more.
 */
export function BibleQueryJump() {
  const router = useRouter();
  useEffect(() => {
    let asked: string | null = null;
    try {
      asked = new URLSearchParams(window.location.search).get("q");
    } catch {
      asked = null;
    }
    const words = asked?.trim();
    if (!words) return;
    let live = true;
    void import("@/lib/bible/parseReferences").then(({ scriptureHref }) => {
      const href = scriptureHref(words);
      if (live && href !== "/bible") router.replace(href);
    });
    return () => {
      live = false;
    };
  }, [router]);
  return null;
}
