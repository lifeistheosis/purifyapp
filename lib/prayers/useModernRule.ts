"use client";

import { useEffect, useMemo, useState } from "react";

import { MODERN_FILES, applyModern, type ModernOverlay } from "./modern";
import { usePrayerEnglish } from "./usePrayerEnglish";

/**
 * The overlays a reader who has picked Modern prays with (lib/prayers/modern.ts),
 * by file, loaded on the device as the German rules are
 * (components/i18n/useInReadersLanguage.ts). Empty for every other reader, and
 * while they are on their way: the traditional text stands for that moment,
 * and the rule is drawn anew when they come.
 */
export function useModernOverlays(): Readonly<Record<string, ModernOverlay>> {
  const [english] = usePrayerEnglish();
  const [loaded, setLoaded] = useState<Record<string, ModernOverlay>>({});
  useEffect(() => {
    if (english !== "modern") return;
    let live = true;
    void Promise.all(Object.entries(MODERN_FILES).map(async ([file, load]) => [file, await load()] as const)).then((all) => {
      if (live) setLoaded(Object.fromEntries(all));
    });
    return () => {
      live = false;
    };
  }, [english]);
  return english === "modern" ? loaded : {};
}

/**
 * One rule in the English the reader prays in: with its overlay when the
 * reader has picked Modern, its words are English (`lang`, never a German
 * rule) and it has one; else the rule as it came. `modern` says which was drawn.
 */
export function useModernRule<R extends Parameters<typeof applyModern>[0]>(
  rule: R,
  file: string | undefined,
  lang: string,
): { rule: R; modern: boolean } {
  const overlays = useModernOverlays();
  const overlay = file && lang === "en" ? overlays[file] : undefined;
  return useMemo(() => (overlay ? { rule: applyModern(rule, overlay) as R, modern: true } : { rule, modern: false }), [rule, overlay]);
}
