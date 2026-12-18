"use client";

import { useEffect } from "react";

import { warmChantWords } from "@/lib/chants/wordFaces";

/**
 * Asks for the faces of the chants' words where a reader is about to open one (lib/chants/wordFaces.ts), in the apps
 * alone: the chants' door on Prayers, where a website reader would fetch them for nothing. Draws nothing.
 */
export function WarmChantWords() {
  useEffect(() => warmChantWords({ appsOnly: true }), []);
  return null;
}
