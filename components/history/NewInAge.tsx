"use client";

import type { ReactNode } from "react";

import { NewFirst } from "@/components/library/NewMarks";
import { useNewMarks } from "@/lib/library/newMarks";

/**
 * "New · 431–726": an age with an event this version brought says so in its small line, so the number on the door to
 * History leads on to the event itself. The red outline is the event's own, on the age's page; nothing is counted as seen
 * here (lib/library/newMarks.ts).
 */
export function NewInAge({ events, children }: { events: readonly string[]; children: ReactNode }) {
  const { isNew } = useNewMarks();
  const fresh = events.map((slug) => `/history/${slug}`).find(isNew);
  return fresh ? <NewFirst href={fresh}>{children}</NewFirst> : <>{children}</>;
}
