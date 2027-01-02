"use client";

// Before it plays by itself (./byItself.ts): their account is asked whether it has played on another phone of theirs, and
// their year is put together. Nobody is taken to a page that has nothing of theirs to show: without a connection it waits
// for another day.

import { askWho } from "@/lib/supabase/askWho";
import { readLocalSessionUser } from "@/lib/supabase/localSession";

import { markPlayed, playedOurs, playedThere } from "./byItself";
import { gather } from "./gather";
import { hasDay } from "./year";

export async function atHand(t: (key: string) => string): Promise<boolean> {
  const user = readLocalSessionUser();
  // With nobody signed in it is Purify's own year, which is in the app.
  if (!user) return true;
  const { data } = await askWho();
  if (data.user?.id !== user.id) return false;
  if (!playedThere(data.user)) {
    const found = await gather(t);
    if (!found || found === "away") return false;
    if (hasDay(found) || !playedOurs()) return true;
    // Nothing to tell of them: it would be Purify's own year again, which has just played here.
  }
  markPlayed(data.user);
  return false;
}
