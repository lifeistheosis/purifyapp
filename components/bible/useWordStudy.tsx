"use client";

import { useState } from "react";

import { useUpgradeModal } from "@/components/billing/UpgradeModal";
import { plusFeaturesNow } from "@/lib/entitlements/usePlusFeatures";

import { WordStudySheet } from "./WordStudySheet";

/**
 * The Greek word study, Plus: opened for a Plus reader, and the upgrade sheet
 * named for it for everyone else (lib/entitlements/usePlusFeatures.ts). Keyed
 * per word so each opens fresh, and kept after closing so the sheet can animate
 * away. Taken out of ChapterReader (2.0) so the World English Bible's Greek
 * opens the same study (components/bible/DownloadedChapter.tsx).
 */
export function useWordStudy(startIn: "ot" | "nt") {
  const upgrade = useUpgradeModal();
  const [study, setStudy] = useState<{ s: string; lemma?: string; n: number } | null>(null);
  const [studyOpen, setStudyOpen] = useState(false);
  const openStudy = (s: string, lemma?: string) => {
    void plusFeaturesNow().then((ok) => {
      if (ok === false) {
        upgrade.open("wordstudy");
        return;
      }
      setStudy((prev) => ({ s, lemma, n: (prev?.n ?? 0) + 1 }));
      setStudyOpen(true);
    });
  };
  const sheet = (
    <WordStudySheet
      key={study?.n ?? 0}
      strongs={studyOpen && study ? study.s : null}
      lemma={study?.lemma}
      startIn={startIn}
      onClose={() => setStudyOpen(false)}
    />
  );
  return { openStudy, sheet };
}
