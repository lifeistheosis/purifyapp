// Who a reader is, as Purify Wrapped speaks to them (N85). Only what they said themselves, in the first steps and in Settings
// under "Your Church", read where it is kept, on this phone: it is sent nowhere. Nobody is guessed at. Who said nothing (an
// account from before the first steps asked) is told nothing about where they stand.

import { readChurch } from "@/lib/calendar/churchChoice";
import { readBackground, readIntents, readLevel, readReturning } from "@/lib/onboarding/state";
import type { Background, Intent, Level } from "@/lib/onboarding/space";
import type { Way } from "./stones/flight";

/** Where they come from, as far as it changes a picture or a word. */
export type Faith = "orthodox" | "catholic" | "protestant" | "christian" | "other" | "unsaid";

export type Who = {
  faith: Faith;
  /** They go to the services, as far as they have said: an Orthodox Christian, or somebody on the way to be one. */
  goes: boolean;
  /** Baptized, and back after time away. */
  returning: boolean;
  /** What they came for first. */
  aim: Intent | null;
};

export type Answers = { background: Background | null; level: Level | null; returning: boolean; aim: Intent | null; /** They picked their Church. */ church?: boolean };

export function whoOf({ background, level, returning, aim, church = false }: Answers): Who {
  const faith: Faith =
    background === "orthodox" || level === "practicing"
      ? "orthodox"
      : background === "catholic" || background === "protestant" || background === "christian"
        ? background
        : // Who goes to the services and did not say where they come from is at home in them.
          level === "learning" || church
          ? "orthodox"
          : background === null || background === "prefer-not"
            ? "unsaid"
            : "other";
  const goes = level === "practicing" || level === "learning" || (level === null && faith === "orthodox");
  return { faith, goes, returning: returning && faith === "orthodox", aim };
}

export const readWho = (): Who => whoOf({ background: readBackground(), level: readLevel(), returning: readReturning(), aim: readIntents()[0] ?? null, church: readChurch() !== null });

/** How the stones travel for them: by what they came for. */
const WAY: Record<Intent, Way> = {
  prayer: "rise", // incense
  gospels: "turn", // a page
  study: "turn",
  beliefs: "turn",
  saints: "ring", // a ring on water, one after another
  fathers: "walk", // a procession
  councils: "walk",
  history: "pour", // sand
  liturgy: "swing", // a censer
  feasts: "swing",
  quiet: "snow",
};
export const wayOf = (who: Who): Way => (who.aim ? WAY[who.aim] : "gather");

/** Which part of their year is told first: what they came for. */
export type Part = "prayed" | "run" | "finished" | "kept" | "feasts" | "patron" | "given" | "badges";
const FIRST: Record<Intent, readonly Part[]> = {
  prayer: ["prayed", "run"],
  quiet: ["prayed", "kept"],
  liturgy: ["feasts", "prayed"],
  feasts: ["feasts", "patron"],
  saints: ["patron", "feasts"],
  gospels: ["finished", "kept"],
  study: ["kept", "finished"],
  beliefs: ["kept", "finished"],
  fathers: ["kept", "finished"],
  councils: ["kept", "feasts"],
  history: ["feasts", "finished"],
};
const ALL: readonly Part[] = ["prayed", "run", "finished", "kept", "feasts", "patron", "given", "badges"];
export const orderOf = (who: Who): readonly Part[] => [...new Set([...(who.aim ? FIRST[who.aim] : []), ...ALL])];
