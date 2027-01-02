"use client";

import { startTransition, useEffect, useState } from "react";

import { whenFree } from "@/lib/bible/sheetCards";
import { SHEET_RISE_MS } from "@/lib/ui/useDraggableSheet";

/** False while the sheet it stands in rises, and true once it stands and the phone is free: for what is not in sight before. */
export function useRisen(): boolean {
  const [risen, setRisen] = useState(false);
  useEffect(() => {
    let callOff = () => {};
    const wait = window.setTimeout(() => {
      callOff = whenFree(() => startTransition(() => setRisen(true)));
    }, SHEET_RISE_MS);
    return () => {
      window.clearTimeout(wait);
      callOff();
    };
  }, []);
  return risen;
}
