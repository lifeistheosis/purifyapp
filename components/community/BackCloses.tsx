"use client";

import { useAndroidBack } from "@/lib/platform/useAndroidBack";

/**
 * While it is drawn, the phone's Back closes what it belongs to and goes no
 * further: a post's menu, the candle's tray. Back left the page with the menu
 * still open over it (2.1, the check of Android 130, find 1). Drawn with the
 * open menu alone, so the many cards of a feed carry nothing for it.
 */
export function BackCloses({ onBack }: { onBack: () => void }) {
  useAndroidBack(true, onBack);
  return null;
}
