// What stands under the field (lib/search/answer.ts, N18), against the real
// lists the apps ship.
//
// What a reader would notice if this broke: a part of the library that opens
// empty; "nothing found" in one place for what stands in the next; a chip
// that leads to nothing; a heading over a row that says the same.

import { afterEach, beforeAll, describe, expect, it } from "vitest";

import { answerTo, type Asked } from "@/lib/search/answer";
import { buildSearchCorpus } from "@/lib/search/buildCorpus";
import { inDoor, kindIn, mergeIndex, prepare, type TheologyEntry } from "@/lib/search/engine";
import type { Library } from "@/lib/search/library";
import { DOORS, DOOR_KINDS, EVERYTHING, doorOf, type DoorId, type KindId } from "@/lib/search/places";
import { buildTheologySearch } from "@/lib/theology/searchIndex";

const before = process.env.NEXT_PUBLIC_SHOP_ENABLED;
afterEach(() => {
  if (before === undefined) delete process.env.NEXT_PUBLIC_SHOP_ENABLED;
  else process.env.NEXT_PUBLIC_SHOP_ENABLED = before;
});

let library: Library;
beforeAll(async () => {
  process.env.NEXT_PUBLIC_SHOP_ENABLED = "1";
  const rows = mergeIndex(await buildSearchCorpus(), (await buildTheologySearch()) as TheologyEntry[]);
  library = { rows, prepared: prepare(rows) };
}, 60_000);

const ask = (words: string, door: DoorId = "all", kind: KindId | null = null) => answerTo(library, { words, turn: { door, kind } } satisfies Asked);

describe("with nothing typed", () => {
  it("lists all a part holds, so that none opens empty, and each of its chips leads somewhere", () => {
    for (const { id, page } of DOORS) {
      if (id === "all" || id === "shop") continue;
      const all = ask("", id);
      expect(all.how, id).toBe("list");
      expect(all.rows.length, id).toBeGreaterThan(3);
      expect(all.rows.every((row) => inDoor(row, id)), id).toBe(true);
      // Its own page is its heading's to open, and is not a row under it.
      expect(all.rows.some((row) => row.href === page), id).toBe(false);
      for (const kind of DOOR_KINDS[id] ?? []) {
        expect(all.kinds.has(kind), `${id} ${kind}`).toBe(true);
        expect(ask("", id, kind).rows.length, `${id} ${kind}`).toBeGreaterThan(0);
      }
    }
  });

  it("lays a part out by its kinds, in the order of its chips, each kind once", () => {
    for (const [door, kinds] of Object.entries(DOOR_KINDS) as [DoorId, KindId[]][]) {
      const runs = ask("", door).rows.map((row) => kindIn(row, door)).filter((kind, i, all) => i === 0 || kind !== all[i - 1]);
      expect(runs.filter(Boolean), door).toEqual(kinds);
      expect(runs.slice(1).includes(null), door).toBe(false);
    }
  });
});

describe("with words typed", () => {
  it("looks in the place first, and only there when it holds an answer", () => {
    const found = ask("nicholas", "saints");
    expect(found.how).toBe("found");
    expect(found.rows[0].href).toBe("/saints/nicholas-the-wonderworker");
    expect(found.rows.every((row) => inDoor(row, "saints"))).toBe(true);
  });

  it("looks around the place for what is not in it, and says so", () => {
    const wider = ask("genesis", "saints");
    expect(wider.how).toBe("wider");
    expect(wider.from).toEqual(EVERYTHING);
    expect(wider.rows[0].id).toBe("book-genesis");
    // From a kind, its whole part is looked through before everything is.
    const part = ask("chrysostom", "theology", "dictionary");
    expect(part.how).toBe("wider");
    expect(part.from.door).toBe("theology");
    expect(part.from.kind).toBeNull();
  });

  it("marks the parts and the kinds that hold an answer, and no other", () => {
    for (const words of ["nicaea", "lent", "peter", "icon"]) {
      const { doors, rows } = ask(words);
      for (const { id } of DOORS) expect(doors.has(id), `${words} ${id}`).toBe(rows.some((row) => inDoor(row, id)));
      for (const door of ["theology", "saints"] as const) {
        const { kinds } = ask(words, door);
        for (const kind of DOOR_KINDS[door]!) expect(kinds.has(kind), `${words} ${door} ${kind}`).toBe(rows.some((row) => inDoor(row, door) && kindIn(row, door) === kind));
      }
    }
  });

  it("answers a word a letter off by the library's spelling, and says which", () => {
    const near = ask("chrisostom");
    expect(near.how).toBe("near");
    expect(near.near).toBe("chrysostom");
    expect(near.rows[0].id).toBe("saint-john-chrysostom");
  });

  it("says nothing was found only when nothing was, anywhere", () => {
    for (const door of ["all", "bible", "theology"] as const) {
      const none = ask("zzqqx", door);
      expect(none.how).toBe("nothing");
      expect(none.rows).toEqual([]);
      expect(none.near).toBeNull();
      expect(none.doors.size).toBe(0);
    }
  });

  it("puts a typed reference first, wherever the search is turned", () => {
    const lead = [{ id: "ref-john-3-16", label: "John 3:16", href: "/bible/john/3#v16", group: "Bible" as const }];
    const inBible = answerTo(library, { words: "john 3:16", turn: { door: "bible", kind: null } }, { lead });
    expect([inBible.how, inBible.rows[0].id]).toEqual(["found", "ref-john-3-16"]);
    const inSaints = answerTo(library, { words: "john 3:16", turn: { door: "saints", kind: null } }, { lead });
    expect([inSaints.how, inSaints.rows[0].id]).toEqual(["wider", "ref-john-3-16"]);
  });
});

describe("the doors' own pages", () => {
  it("are in the list, so a part is found by its name", () => {
    for (const { id, page } of DOORS) {
      if (id === "all") continue;
      expect(library.rows.some((row) => row.href === page), id).toBe(true);
      expect(doorOf(id).page).toBe(page);
    }
  });
});
