"use client";

import { useMyPicture } from "@/lib/profile/myPicture";
import { chosenName } from "@/lib/profile/readerName";
import { readLocalSessionUser } from "@/lib/supabase/localSession";
import { firstNameOf } from "@/lib/today/firstName";
import { useMounted } from "@/lib/useMounted";

/**
 * The reader's first name, for the website's greeting, from the session this browser holds. The greeting used to ask the
 * network who they are, so the name came after the words it stands among. Null signed out, and until the page wakes.
 */
export function useFirstName(asked: boolean): string | null {
  const mounted = useMounted();
  // Signing in or out draws the greeting again.
  const me = useMyPicture();
  if (!asked || !mounted || me.state === "out") return null;
  return firstNameOf(chosenName(readLocalSessionUser())) || null;
}
