"use client";

// An address of 2.1 and 2.2 whose page came home to Settings (lib/settings/parts.ts, MOVED_PARTS): it opens the section.
// Settings' own bar stands over it for the moment that takes, so nothing else is ever seen.

import { useRouter } from "next/navigation";
import { useEffect } from "react";

export function MovedToSettings({ to }: { to: string }) {
  const router = useRouter();
  useEffect(() => {
    router.replace(to);
  }, [router, to]);
  return <div className="min-h-screen" />;
}
