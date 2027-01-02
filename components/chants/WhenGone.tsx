"use client";

import { useEffect, useRef } from "react";

/**
 * Runs `then` as the sheet it stands in has left the screen: what a choice changes moves where it can be seen, and never
 * under the sheet it was made in (ChantLanguages.tsx, ChantVersions.tsx).
 */
export function WhenGone({ then }: { then: () => void }) {
  const run = useRef(then);
  useEffect(() => {
    run.current = then;
  });
  useEffect(() => () => run.current(), []);
  return null;
}
