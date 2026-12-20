"use client";

import { useEffect } from "react";

import { markWhatsNewSeen } from "@/lib/whatsNew/seenStore";
import { CURRENT_VERSION } from "@/lib/whatsNew/version";

/**
 * Reaching What's new by any way in is seeing the release, so its New mark
 * goes (WhatsNewChip, the bell): recorded on arrival, and armed again at the
 * next CURRENT_VERSION. It draws nothing. Until 2.1 the changelog's Expand all
 * carried this, and went with the changelog to Earlier updates (round 12, 8).
 */
export function WhatsNewSeen() {
  useEffect(() => {
    markWhatsNewSeen(CURRENT_VERSION);
  }, []);
  return null;
}
