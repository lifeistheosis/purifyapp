"use client";

import type { UserResponse } from "@supabase/supabase-js";

import { createClient } from "@/lib/supabase/client";
import { readLocalSignIn } from "@/lib/supabase/localSession";

/**
 * "Who is this reader?", asked of the account server once and shared.
 *
 * As the app opens, each of its parts asks for itself: the sync of the places, the notes, the journal and the prayers,
 * the preferences, whether the reader has Plus. That was 25 questions, and the sign-in library puts them in a line, each
 * waiting for the one before (supabase-js's own lock), so what a reader has was known only when the line was through.
 * The answer is the same for all of them.
 *
 * What is given out is what `auth.getUser()` answers, the server's own word, errors included, so a caller tells "nobody"
 * from "could not ask" as it always has. Two things are never done:
 *
 * - **Nobody is answered with another reader.** An answer belongs to the sign-in it was asked for (readLocalSignIn), and
 *   that is looked up again when the answer comes: a sign-out, a sign-in or another account in the meantime asks anew.
 * - **Only a reader is kept.** No signal, a server that did not answer or refused: the next part asks for itself.
 *
 * It says who is asking, and gives nothing. Every row is read and written with the token of the sign-in of that moment,
 * and the server checks each one. A route or a page on the server never comes here: there a caller is asked each time.
 */
export const SHARED_MS = 30_000;

type Asked = { name: string; at: number; answer: Promise<UserResponse>; coming: boolean };
let asked: Asked | null = null;

/** `now`: only an answer still on its way is shared, for who builds something of the account's upon it. */
export async function askWho({ now = false }: { now?: boolean } = {}): Promise<UserResponse> {
  // Each turn needs another sign-in to have come or gone while the last was asked.
  for (let turn = 0; turn < 3; turn++) {
    const here = readLocalSignIn();
    // Nobody is signed in here: the library says so by itself, and asks no one.
    if (!here) break;
    const answer = await ask(here, now);
    const whose = answer.data.user?.id ?? here.user;
    if (whose === here.user && readLocalSignIn()?.name === here.name) return answer;
  }
  return createClient().auth.getUser();
}

function ask(here: { user: string; name: string }, now: boolean): Promise<UserResponse> {
  const age = asked ? Date.now() - asked.at : -1;
  if (asked && asked.name === here.name && age >= 0 && age < SHARED_MS && (asked.coming || !now)) return asked.answer;
  const mine: Asked = { name: here.name, at: Date.now(), answer: createClient().auth.getUser(), coming: true };
  asked = mine;
  const drop = () => {
    if (asked === mine) asked = null;
  };
  mine.answer.then(({ data }) => {
    mine.coming = false;
    if (data.user?.id !== here.user) drop();
  }, drop);
  return mine.answer;
}
