// Who is asked for, in one list (2.1, N46; his Yes of 2026-12-26: "the overview should be brief").
//
// Until 2.1 Pray together had a card for the first name a reader carried, rows for the rest, a list for their circles, a list
// of the newly asked, and two more pages behind it, "See all" and "Your campaigns". Now it is one list, in the order a reader
// looks for them: what they asked themselves, whom they carry in their own prayers, what their circles asked, then the newly
// asked, newest first. What they asked that is over stands last: it can be asked again from there.
//
// Pure: the answers come in, and the list goes out (./answers.ts asks for them).

import type { CarriedCampaign } from "./carried";
import { isRunning, type CampaignKind, type ForWhom, type PublicCampaign } from "./model";
import { needIcon, type NeedIcon } from "./need";

/** How a name stands to the reader who sees it. */
export type Standing =
  /** They asked, and a moderator has not read it yet. */
  | "waiting"
  /** They asked. */
  | "own"
  /** They asked, and its days are over. */
  | "over"
  /** They carry it in their own prayers. */
  | "carried"
  /** Somebody else asked. */
  | "asked";

export type Person = {
  id: string;
  /** Who it is for; null for one of July's, which has a title alone. */
  name: string | null;
  title: string;
  icon: NeedIcon;
  forWhom: ForWhom;
  kind: CampaignKind | null;
  standing: Standing;
  /** The last day, or the sooner one of a reader who carries it. */
  until: string | null;
  /** How it closed, once it is over. */
  closed: PublicCampaign["status"] | null;
  /** The circle it is kept to. */
  circle: string | null;
  /** How many have prayed. Only when the server says it, which it does not yet (docs/plans/update-notes/community/pray/). */
  prayed: number | null;
};

export type BoardParts = {
  /** Everyone's, as the server hands them out: newest first. */
  board: readonly PublicCampaign[];
  circles: readonly PublicCampaign[];
  /** The reader's own, whatever became of them. */
  started: readonly PublicCampaign[];
  /** Whom they carry today (./carried.ts, carriedNow). */
  carried: readonly CarriedCampaign[];
};

/** One of everyone's, as a row draws it. */
export function personOf(c: PublicCampaign, standing: Standing = "asked"): Person {
  return {
    id: c.id,
    name: c.subject_name,
    title: c.title,
    icon: needIcon({ forWhom: c.for_whom, kind: c.intention, banner: c.banner }),
    forWhom: c.for_whom,
    kind: c.intention,
    standing,
    until: c.ends_on,
    closed: standing === "over" ? (c.status === "active" ? "ended" : c.status) : null,
    circle: c.circle?.name ?? null,
    prayed: typeof c.prayed === "number" ? c.prayed : null,
  };
}

const ownStanding = (c: PublicCampaign): Standing => (c.status === "held" ? "waiting" : isRunning(c) ? "own" : "over");

export function boardList({ board, circles, started, carried }: BoardParts): Person[] {
  // The board says which are the reader's own too, so their own stand first even where their own list could not be read.
  const own = [...started, ...[...board, ...circles].filter((c) => c.mine)].map((c) => personOf(c, ownStanding(c)));
  const known = new Map([...board, ...circles].map((c) => [c.id.toLowerCase(), c]));
  const inPrayers = carried.map((c): Person => {
    const page = known.get(c.id);
    return {
      id: c.id,
      name: c.name,
      title: c.title,
      icon: needIcon({ forWhom: c.forWhom, kind: page?.intention ?? c.kind, banner: page ? page.banner : c.banner }),
      forWhom: c.forWhom,
      kind: page?.intention ?? c.kind ?? null,
      standing: "carried",
      until: c.until,
      closed: null,
      circle: page?.circle?.name ?? null,
      prayed: page && typeof page.prayed === "number" ? page.prayed : null,
    };
  });
  const list = new Map<string, Person>();
  for (const person of [
    ...own.filter((p) => p.standing !== "over"),
    ...inPrayers,
    ...circles.map((c) => personOf(c)),
    ...board.map((c) => personOf(c)),
    ...own.filter((p) => p.standing === "over"),
  ]) {
    const id = person.id.toLowerCase();
    if (!list.has(id)) list.set(id, person);
  }
  return [...list.values()];
}
