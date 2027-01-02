"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import type { HoverTarget } from "@/components/community/profile/ProfileHoverCard";
import { prefetchProfile } from "@/lib/profile/cache";
import type { ProfileSeed } from "@/lib/profile/publicProfile";

import type { ProfileOpener } from "./contexts";

const PROFILE_HASH = /^#@([a-z0-9_.]{3,24})$/i;

/**
 * The profile that is open over Community, and the small card a pointer
 * brings up: a tap, a hover, an @mention and a shared link (`#@handle`) all
 * come here.
 */
export function useProfiles() {
  // The @handle whose profile is open, and what the page knew of them, so the card can draw before the profile arrives.
  const [viewing, setViewing] = useState<{ handle: string; seed: ProfileSeed | null } | null>(null);
  const [hovered, setHovered] = useState<HoverTarget | null>(null);
  const showTimer = useRef<number | undefined>(undefined);
  const hideTimer = useRef<number | undefined>(undefined);

  const open = useCallback((handle: string, seed?: ProfileSeed) => {
    window.clearTimeout(showTimer.current);
    setHovered(null);
    setViewing({ handle, seed: seed ?? null });
  }, []);
  const hover = useCallback((handle: string, seed: ProfileSeed, el: HTMLElement) => {
    window.clearTimeout(hideTimer.current);
    window.clearTimeout(showTimer.current);
    prefetchProfile(handle);
    showTimer.current = window.setTimeout(() => setHovered({ handle, seed, rect: el.getBoundingClientRect() }), 380);
  }, []);
  const leave = useCallback(() => {
    window.clearTimeout(showTimer.current);
    hideTimer.current = window.setTimeout(() => setHovered(null), 200);
  }, []);
  const keep = useCallback(() => window.clearTimeout(hideTimer.current), []);

  useEffect(() => {
    if (!hovered) return;
    // The card is pinned to the screen: it goes when the page moves.
    const away = () => setHovered(null);
    window.addEventListener("scroll", away, { passive: true });
    return () => window.removeEventListener("scroll", away);
  }, [hovered]);

  // A shared profile link (/community#@handle) opens that profile.
  useEffect(() => {
    const apply = () => {
      const m = PROFILE_HASH.exec(window.location.hash);
      if (m) setViewing({ handle: m[1].toLowerCase(), seed: null });
    };
    apply();
    window.addEventListener("hashchange", apply);
    return () => window.removeEventListener("hashchange", apply);
  }, []);

  const close = useCallback(() => {
    setViewing(null);
    // Drop a profile link from the address, so Back and a reload do not open it again.
    if (window.location.hash.startsWith("#@")) window.history.replaceState(null, "", window.location.pathname + window.location.search);
  }, []);

  const opener = useMemo<ProfileOpener>(() => ({ open, hover, leave }), [open, hover, leave]);
  return { opener, viewing, hovered, open, close, keep, leave };
}
