import { describe, expect, it } from "vitest";

import { boardList, personOf, type BoardParts } from "../boardList";
import { carriedNow, carry, takeOut, type CarriedCampaign, type CarryPick } from "../carried";
import { publicCampaign, type PublicCampaign } from "../model";

/**
 * Who is asked for, in one list (2.1, N46; his Yes of 2026-12-26: "the overview should be brief"). Until then the same person
 * could stand on the board, in a circle's list and among the reader's own at once. What would go wrong if this broke: a
 * name twice, the reader's own lost among the rest, or one they carry missing because it is on nobody's list.
 */

const TODAY = "2027-01-02";
const LATER = "2027-01-31";
const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

function asked(n: number, name: string, over: Partial<PublicCampaign> = {}): PublicCampaign {
  return {
    ...publicCampaign({ id: id(n), title: `For ${name}`, subject_name: name, intention: "healing", for_whom: "living", status: "active", days: 30, ends_on: LATER, ends_at: "2099-01-31T12:00:00.000Z" }),
    ...over,
  };
}
/** As the phone keeps one that was added to the morning prayers. */
function inPrayers(n: number, name: string, over: Partial<CarryPick> = {}, until = LATER): CarriedCampaign {
  const [kept] = carry([], { id: id(n), name, title: `For ${name}`, forWhom: "living", prayer: null, lastDay: LATER, ...over }, ["morning"], until, TODAY);
  return kept;
}
const list = (parts: Partial<BoardParts>) => boardList({ board: [], circles: [], started: [], carried: [], ...parts });
const standing = (parts: Partial<BoardParts>) => list(parts).map((p) => `${p.name}: ${p.standing}`);

describe("the order", () => {
  it("is the reader's own, whom they carry, their circles', then the newly asked; and their own that are over, last", () => {
    const parts: BoardParts = {
      board: [asked(1, "Anna"), asked(2, "Basil")],
      circles: [asked(3, "Cosmas", { circle: { name: "St Nicholas" } })],
      started: [asked(4, "Daria", { status: "ended" }), asked(5, "Elias", { status: "held" }), asked(6, "Foteini")],
      carried: [inPrayers(7, "George")],
    };
    expect(standing(parts)).toEqual(["Elias: waiting", "Foteini: own", "George: carried", "Cosmas: asked", "Anna: asked", "Basil: asked", "Daria: over"]);
  });

  it("is the server's own among everyone's: newest first, as it hands them out", () => {
    expect(list({ board: [asked(9, "Zoe"), asked(1, "Anna"), asked(5, "Maria")] }).map((p) => p.name)).toEqual(["Zoe", "Anna", "Maria"]);
  });
});

describe("nobody stands twice", () => {
  it("one on every list at once is the reader's own, and one they carry is carried", () => {
    const own = asked(1, "Anna", { mine: true });
    const other = asked(2, "Basil");
    expect(standing({ board: [own, other], circles: [own, other], started: [own], carried: [inPrayers(1, "Anna"), inPrayers(2, "Basil")] })).toEqual(["Anna: own", "Basil: carried"]);
  });

  it("whatever letters its number is written in", () => {
    const letters = "ABCDEF00-0000-4000-8000-00000000000A";
    expect(standing({ board: [asked(1, "Anna", { id: letters })], carried: [inPrayers(1, "Anna", { id: letters })] })).toEqual(["Anna: carried"]);
  });
});

describe("the reader's own", () => {
  it("stand first even where their own list could not be read: the board says which are theirs", () => {
    expect(standing({ board: [asked(1, "Anna"), asked(2, "Basil", { mine: true })] })).toEqual(["Basil: own", "Anna: asked"]);
  });

  it("are over by their last day too, before the server has closed them, and say how they closed", () => {
    const started = [asked(1, "Anna", { ends_at: "2020-01-01T12:00:00.000Z" }), asked(2, "Basil", { status: "memory_eternal" }), asked(3, "Cosmas", { status: "answered" })];
    expect(list({ started }).map((p) => [p.standing, p.closed])).toEqual([["over", "ended"], ["over", "memory_eternal"], ["over", "answered"]]);
    expect(personOf(asked(4, "Daria")).closed).toBeNull();
  });
});

describe("whom they carry", () => {
  it("stands there with no page on the board: by the name, the icon, the need and the last day kept on the phone", () => {
    const [kept] = list({ carried: [inPrayers(1, "Anna", { banner: "pentecost", kind: "guidance" }, "2027-01-08")] });
    expect(kept).toMatchObject({ name: "Anna", icon: "pentecost", kind: "guidance", standing: "carried", until: "2027-01-08", circle: null, prayed: null });
    // Kept before the need was kept beside it.
    expect(list({ carried: [inPrayers(1, "Anna")] })[0]).toMatchObject({ kind: null, icon: "christ-pantocrator" });
  });

  it("wears what its asker has made of it since, and stays to the day this reader chose", () => {
    const page = asked(1, "Anna", { banner: "entombment", intention: "comfort", circle: { name: "St Nicholas" } });
    const [kept] = list({ circles: [page], carried: [inPrayers(1, "Anna", { banner: "pentecost", kind: "healing" }, "2027-01-08")] });
    expect(kept).toMatchObject({ icon: "entombment", kind: "comfort", circle: "St Nicholas", until: "2027-01-08" });
  });

  it("is only who is still carried: one that left stands where everyone's do", () => {
    const kept = takeOut([inPrayers(1, "Anna"), inPrayers(2, "Basil")], id(1));
    expect(standing({ board: [asked(1, "Anna")], carried: carriedNow(kept, TODAY) })).toEqual(["Basil: carried", "Anna: asked"]);
  });
});

it("says how many have prayed only where the server says it, and nothing in its place", () => {
  const said = list({ board: [asked(1, "Anna", { prayed: 86 }), asked(2, "Basil", { prayed: 0 }), asked(3, "Cosmas")] });
  expect(said.map((p) => p.prayed)).toEqual([86, 0, null]);
  expect(list({ board: [asked(1, "Anna", { prayed: 86 })], carried: [inPrayers(1, "Anna")] })[0].prayed).toBe(86);
});
