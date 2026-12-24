"use client";

import { useSyncExternalStore } from "react";

import { ClergyWelcome } from "@/components/community/ClergyWelcome";

const noop = () => () => {};

/** The sheet open over a plain page, as a priest would meet it on opening Purify. */
export function ClergyWelcomePreview() {
  const inBrowser = useSyncExternalStore(noop, () => true, () => false);
  return (
    <main className="min-h-[100dvh] px-5 pt-16 font-sans">
      {inBrowser ? (
        <ClergyWelcome open name="Father John" mark="priest" serves={["St. Nicholas Church", "Antiochian Archdiocese"]} onOpenQuestions={() => undefined} onClose={() => undefined} />
      ) : null}
    </main>
  );
}
