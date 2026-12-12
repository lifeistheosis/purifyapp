"use client";

import { useSyncExternalStore } from "react";

import { LeavingQuestion } from "@/components/plus/LeavingQuestion";

const noop = () => () => {};

/** The sheet open over a plain page, as a reader would meet it on opening Purify. */
export function LeavingPreview({ thanks }: { thanks: boolean }) {
  const inBrowser = useSyncExternalStore(noop, () => true, () => false);
  return (
    <main className="min-h-[100dvh] px-5 pt-16 font-sans" data-leaving-preview>
      <p className="text-detail text-paper/70">Today</p>
      {inBrowser ? (
        <LeavingQuestion open endsOn="Jan 8" answered={thanks ? "not-using" : null} onAnswer={() => undefined} onClose={() => undefined} />
      ) : null}
    </main>
  );
}
