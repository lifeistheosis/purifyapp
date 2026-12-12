"use client";

import { useEffect, useMemo, useState } from "react";

import { MODERN_FILES, MODERN_LESSONS, applyModern, type ModernLessons, type ModernOverlay } from "./modern";
import { usePrayerEnglish } from "./usePrayerEnglish";

const NONE: Readonly<Record<string, ModernOverlay>> = Object.freeze({});

/**
 * The overlays a reader who has picked Modern prays with (lib/prayers/modern.ts),
 * for the files a page asks for and has, loaded on the device as the German
 * rules are (components/i18n/useInReadersLanguage.ts). Empty for every other
 * reader, and while they are on their way: the traditional text stands for that
 * moment, and the prayers are drawn anew when they come.
 */
export function useModernOverlays(files: readonly (string | undefined)[]): Readonly<Record<string, ModernOverlay>> {
  const [english] = usePrayerEnglish();
  const key =
    english === "modern"
      ? [...new Set(files.filter((f): f is string => Boolean(f) && f! in MODERN_FILES))].sort().join(" ")
      : "";
  const [loaded, setLoaded] = useState<{ key: string; overlays: Record<string, ModernOverlay> }>({ key: "", overlays: {} });
  useEffect(() => {
    if (!key) return;
    let live = true;
    void Promise.all(key.split(" ").map(async (f) => [f, await MODERN_FILES[f]()] as const)).then((all) => {
      if (live) setLoaded({ key, overlays: Object.fromEntries(all) });
    });
    return () => {
      live = false;
    };
  }, [key]);
  return key && loaded.key === key ? loaded.overlays : NONE;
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
  const overlays = useModernOverlays(lang === "en" ? [file] : []);
  const overlay = file ? overlays[file] : undefined;
  return useMemo(() => (overlay ? { rule: applyModern(rule, overlay) as R, modern: true } : { rule, modern: false }), [rule, overlay]);
}

/** A lesson's quoted prayer in modern English, when the reader has picked it and the lesson is in English. */
export function useModernLessonPrayer(lessonId: string, lang: string): string | undefined {
  const [english] = usePrayerEnglish();
  const wanted = english === "modern" && lang === "en";
  const [lessons, setLessons] = useState<ModernLessons | null>(null);
  useEffect(() => {
    if (!wanted) return;
    let live = true;
    void MODERN_LESSONS().then((o) => {
      if (live) setLessons(o);
    });
    return () => {
      live = false;
    };
  }, [wanted]);
  return wanted ? lessons?.lessons[lessonId]?.prayer : undefined;
}
