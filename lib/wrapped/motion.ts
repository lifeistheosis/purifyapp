"use client";

// Whether Purify Wrapped moves (N85). It stands still for a reader who asked for that, and for nobody else: on a phone
// too slow for the app's own movements it plays with fewer, larger stones (./play.ts), since a wall that is laid stone by
// stone is what it is.

import { useSyncExternalStore } from "react";

import { motionPlatform, motionPreference, osPrefersReducedMotion, subscribeReducedMotion } from "@/lib/ui/motion";
import { resolveReducedMotion } from "@/lib/ui/motionPreference";

const standsStill = (): boolean =>
  resolveReducedMotion({ preference: motionPreference(), surface: "site", osReduce: osPrefersReducedMotion(), platform: motionPlatform(), slowDevice: false });

export const useStandsStill = (): boolean => useSyncExternalStore(subscribeReducedMotion, standsStill, () => false);
