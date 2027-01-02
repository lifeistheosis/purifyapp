"use client";

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";

import type { User } from "@supabase/supabase-js";

import { fetchMyProfile, syncCalendar } from "@/lib/profile/client";
import { ownName } from "@/lib/profile/myPicture";
import type { MyProfile } from "@/lib/profile/publicProfile";
import { readLocalSessionUser } from "@/lib/supabase/localSession";
import { resolveUser } from "@/lib/supabase/resolveUser";

import type { Me } from "./contexts";

/** The reader as the feed names them, from their account. */
function meOf(user: User): NonNullable<Me> {
  const meta = (user.user_metadata ?? {}) as { avatar_url?: string };
  return { id: user.id, name: ownName(user), avatar: meta.avatar_url || null };
}

const noSubscribe = () => () => {};

/**
 * Who is reading Community, and their own profile.
 *
 * From the session the device holds, as the page renders on a page switch (a
 * page that wakes from its HTML reads it as it wakes). It waited on
 * resolveUser, with a placeholder in the writing field's place; but a page
 * switch is a View Transition, which takes its picture of the page arriving
 * before an effect's change is drawn, so the sign-in box landed in the live
 * page and the feed under it jumped 84px, six ways in (Gate 2.0, 2026-11-13).
 * resolveUser's own first step is this same read, and with no session on the
 * device the reader is signed out.
 */
export function useMe() {
  const [found, setMe] = useState<Me>(null);
  const [settled, setSettled] = useState(false);
  const onDevice = useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false,
  );
  const local = useMemo(() => {
    if (!onDevice) return null;
    const user = readLocalSessionUser();
    return user ? meOf(user) : null;
  }, [onDevice]);
  const me = found ?? local;
  const known = settled || onDevice;

  useEffect(() => {
    let alive = true;
    void (async () => {
      const auth = await resolveUser();
      if (!alive) return;
      if (auth.state === "signed-in") setMe(meOf(auth.user));
      setSettled(true);
    })();
    return () => {
      alive = false;
    };
  }, []);

  // The reader's own profile: the card beside the feed, the frame on their
  // picture in the writing field, and which profile is theirs to edit. Null
  // until it loads, and for good while the profiles migration has not run, in
  // which case everything that uses it simply does not show.
  const [profile, setProfile] = useState<MyProfile | null>(null);
  const myId = me?.id ?? null;
  useEffect(() => {
    if (!myId) return;
    let alive = true;
    void (async () => {
      const res = await fetchMyProfile();
      if (!alive || !res.ok) return;
      setProfile(res.profile);
      // The field draws the profile's picture, the reader's own upload, rather
      // than what the sign-in left in metadata, and its name.
      const { name, avatar: own } = res.profile;
      setMe((m) => (m && (m.name !== name || (own && m.avatar !== own)) ? { ...m, name, avatar: own || m.avatar } : m));
      // Name days are counted on the calendar this device keeps.
      const synced = await syncCalendar(res.profile);
      if (alive && synced) setProfile(synced);
    })();
    return () => {
      alive = false;
    };
  }, [myId]);

  const setAvatar = useCallback((url: string) => setMe((m) => (m ? { ...m, avatar: url } : m)), []);
  return { me, known, profile, setAvatar };
}
