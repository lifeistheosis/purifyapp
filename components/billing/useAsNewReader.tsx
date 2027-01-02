"use client";

// The way to AsNewReader.tsx, which only a build for Ven's own phone has. In every other build there is no page and no way to it.

import { useState, type ReactNode } from "react";

import { openedByTap } from "@/components/ui/openedByTap";
import { TEST_BUILD } from "@/lib/build/testBuild";
import { exported } from "@/lib/errors/exported";
import { useAndroidBack } from "@/lib/platform/useAndroidBack";

const AsNewReader = openedByTap(() => import("./AsNewReader").then((m) => exported(m, "AsNewReader")));

/** `page`: the page that sells Plus, once asked for, to be drawn in place of the screen. `open`: asks for it; null where it may not be. */
export function useAsNewReader(): { page: ReactNode; open: (() => void) | null } {
  const [on, setOn] = useState(false);
  const close = () => setOn(false);
  useAndroidBack(on, close);
  if (!TEST_BUILD) return { page: null, open: null };
  const open = () => {
    setOn(true);
    window.scrollTo(0, 0);
  };
  return { page: on ? <AsNewReader onFailed={close} /> : null, open };
}
