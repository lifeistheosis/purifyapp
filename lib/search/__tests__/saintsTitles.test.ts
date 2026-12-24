// A saint is found however a reader writes his title (2026-12-24, docs/plans/his-notes.md, 29).
//
// The library writes "St. Nicholas the Wonderworker". Typed as "St Nicholas",
// without the point, or as "Saint Nicholas", the search found nothing: every
// saint of the library was out of reach either way, and a reader wrote in to
// ask for St. James the Brother of the Lord, who was already there. He is
// written "Holy Apostle James", so even "St. James" missed him.
//
// What a reader would notice if this broke: "No saint by that name" for a
// saint who is in the library; or, the other way, a search that finds more
// and puts it above what was typed.

import { beforeAll, describe, expect, it } from "vitest";

import profiledSaints from "@/data/calendar/profiled-saints.json";
import { publishedEvents } from "@/lib/history/events";
import { matchesQuery } from "@/lib/history/filter";
import { findPatrons, patronList } from "@/lib/profile/patrons";
import { saintFeasts } from "@/lib/saints/feastIndex";
import { findFeasts } from "@/lib/saints/feastSearch";
import { formsFor } from "@/lib/saints/nameForms";
import { buildSearchCorpus } from "@/lib/search/buildCorpus";
import { hitParts, prepare, rank, type SearchRow } from "@/lib/search/engine";
import { matches, normalize } from "@/lib/search/match";
import { everyWord, nameTyped, pastHonours, pastTitle, plain, wordsOf } from "@/lib/search/words";
import { findSaints, saintByName } from "@/lib/shop/requestSaint";

/** The ways one name is typed: with the point, without it, in full, and all in small letters. */
const typings = (name: string) => [`St. ${name}`, `St ${name}`, `Saint ${name}`, `st ${name.toLowerCase()}`, `saint ${name.toLowerCase()}`];

/** A name without the words of honour the library writes before it. */
const own = (name: string) => name.replace(/^(?:(?:the|holy|sts?\.|saints?|apostle|and|evangelist|prophet,?|forerunner,?|baptist|archangel|elders|fathers|blessed)\s+)+/i, "");

let rows: SearchRow[] = [];
beforeAll(async () => {
  rows = await buildSearchCorpus();
}, 60_000);

describe("the one search", () => {
  it("finds every saint, however his title is typed", () => {
    const prepared = prepare(rows);
    const saints = rows.filter((r) => r.id.startsWith("saint-"));
    expect(saints.length).toBeGreaterThan(300);
    const missed = saints.flatMap((s) => typings(own(s.label)).filter((q) => !rank(prepared, q).some((r) => r.id === s.id)));
    expect(missed).toEqual([]);
  });

  it("finds the saint a reader wrote to ask for, as he wrote him", () => {
    const prepared = prepare(rows);
    for (const q of ["St. James the brother of the Lord", "st james the brother of the lord", "St James the Just", "saint james"]) {
      expect(rank(prepared, q).map((r) => r.id), q).toContain("saint-apostle-james-brother-of-the-lord");
    }
    expect(matches(rows, "St Nicholas").map((r) => r.id)).toContain("saint-nicholas-the-wonderworker");
  });

  it("opens on the saint a reader means, of all with his name", () => {
    const prepared = prepare(rows);
    const saints = (q: string) => rank(prepared, q).filter((r) => r.id.startsWith("saint-")).map((r) => r.label);
    const first: [string, string][] = [
      ["Nicholas", "St. Nicholas the Wonderworker"],
      ["Peter", "Holy Apostle Peter"],
      ["Paul", "Holy Apostle Paul"],
      ["George", "St. George the Trophy-bearer"],
      ["Basil", "St. Basil the Great"],
      ["Gregory", "St. Gregory the Theologian"],
      ["Michael", "The Holy Archangel Michael"],
      ["Athanasius", "St. Athanasius the Great"],
      ["Mark", "Holy Apostle and Evangelist Mark"],
      ["John", "Holy Prophet, Forerunner, and Baptist John"],
    ];
    for (const [name, meant] of first) for (const q of [name, ...typings(name)]) expect(saints(q)[0], q).toBe(meant);
    // The three the results show at first.
    expect(saints("St John").slice(0, 3)).toEqual(["Holy Prophet, Forerunner, and Baptist John", "Holy Apostle and Evangelist John", "St. John Chrysostom"]);
    expect(saints("St James").slice(0, 3).every((n) => n.startsWith("Holy Apostle James"))).toBe(true);
  });

  it("keeps what the letters alone found first, and every row but a saint in its order", () => {
    // The rule as it stood before: the letters, and nothing else.
    const before = (q: string): SearchRow[] => {
      const n = normalize(q.trim());
      const start = new RegExp(`(?:^|[^\\p{L}\\p{N}])${n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "u");
      const score = (r: SearchRow) => {
        const name = normalize(r.label);
        if (name.startsWith(n)) return 0;
        if (start.test(name)) return 1;
        if (name.includes(n)) return 2;
        return normalize(`${r.label} ${r.sublabel ?? ""} ${r.keywords ?? ""} ${r.line ?? ""}`).includes(n) ? 3 : -1;
      };
      return rows.map((r) => ({ r, s: score(r) })).filter((x) => x.s >= 0).sort((a, b) => a.s - b.s || a.r.label.localeCompare(b.r.label)).map((x) => x.r);
    };
    const prepared = prepare(rows);
    const ids = (list: readonly SearchRow[]) => list.map((r) => r.id);
    const others = (list: readonly SearchRow[]) => ids(list).filter((id) => !id.startsWith("saint-"));
    for (const q of ["nicholas", "john", "morning", "psalm", "the creed", "theotokos", "st", "saint", "god", "matthew", "chrysostom", "lent"]) {
      const was = before(q);
      const now = rank(prepared, q).slice(0, was.length);
      expect(ids(now).sort(), q).toEqual(ids(was).sort());
      expect(others(now), q).toEqual(others(was));
    }
    // With a title typed, nothing it found is lost.
    for (const q of ["St. Nicholas", "St. John", "St. Mary", "St. Gregory the Theologian"]) expect(ids(rank(prepared, q)), q).toEqual(expect.arrayContaining(ids(before(q))));
  });

  it("reads Ss. as a title too, and a title typed alone finds titles, never words that begin with st", () => {
    const prepared = prepare(rows);
    for (const q of ["Ss. Cyril", "ss cyril and methodius", "Sts. Cyril & Methodius", "Saints Cyril and Methodius"]) {
      expect(rank(prepared, q).map((r) => r.id), q).toContain("saint-cyril-and-methodius");
    }
    // "saint" once found "Start here" and "Fasting on Today" with the saints.
    for (const q of ["saint", "saints", "sts", "ss"]) {
      const n = normalize(q);
      const odd = rank(prepared, q).filter((r) => {
        const all = `${r.label} ${r.sublabel ?? ""} ${r.keywords ?? ""} ${r.line ?? ""}`;
        return !normalize(all).includes(n) && !/\b(?:sts?|ss|saints?)\b/i.test(all);
      });
      expect(odd.map((r) => r.label), q).toEqual([]);
    }
  });

  it("finds a saint by his other names", () => {
    const prepared = prepare(rows);
    const by: [string, string][] = [
      ["John Damascene", "john-of-damascus"],
      ["Gregory Nazianzen", "gregory-theologian"],
      ["Moses the Black", "moses-the-ethiopian"],
      ["John the Forerunner", "john-the-baptist"],
      ["John Maximovitch", "john-of-shanghai"],
      ["Mother of God", "theotokos"],
      ["Ephrem the Syrian", "ephraim-the-syrian"],
      ["Katherine", "catherine-of-alexandria"],
      ["Simeon the Stylite", "symeon-the-stylite"],
      ["Ambrose of Optina", "optina-elders"],
      ["Nectarios", "nektarios-of-aegina"],
      ["Nicodemus the Hagiorite", "nikodemos-the-hagiorite"],
      ["Steven", "stephen-the-protomartyr"],
      ["Mina", "menas-of-egypt"],
      ["Nina", "nino-of-georgia"],
    ];
    const patrons = patronList((profiledSaints as { slug: string; name: string }[]).map((s) => ({ slug: s.slug, name: s.name })));
    for (const [name, slug] of by) {
      for (const q of [name, `St ${name}`, `Saint ${name}`]) {
        expect(rank(prepared, q).map((r) => r.id), q).toContain(`saint-${slug}`);
        // The patron chooser, the shop's ask and the name day's box know them as well.
        if (slug !== "theotokos") expect(findPatrons(patrons, q).map((p) => p.slug), q).toContain(slug);
        expect(findSaints(q, 50).map((s) => s.slug), q).toContain(slug);
        expect(findFeasts(saintFeasts(), q, 50).map((f) => f.slug), q).toContain(slug);
      }
    }
    // Never linked in a text: St. John of Tobolsk had the same name.
    expect(formsFor({ slug: "john-of-shanghai", name: "St. John of Shanghai and San Francisco" })).not.toContain("John Maximovitch");
  });

  it("passes over an honour typed before the name, once nothing answers with it", () => {
    const prepared = prepare(rows);
    const patrons = patronList((profiledSaints as { slug: string; name: string }[]).map((s) => ({ slug: s.slug, name: s.name })));
    const by: [string, string][] = [
      ["Father Seraphim of Sarov", "seraphim-of-sarov"],
      ["Venerable Seraphim", "seraphim-of-sarov"],
      ["Holy Nicholas", "nicholas-the-wonderworker"],
      ["Greatmartyr George", "saint-george"],
      ["Great Martyr George", "saint-george"],
      ["Abba Moses", "moses-the-ethiopian"],
      ["Righteous John of Kronstadt", "john-of-kronstadt"],
      ["Elder Paisios", "paisios-the-athonite"],
      ["Apostle Peter", "apostle-peter"],
    ];
    for (const [q, slug] of by) {
      expect(rank(prepared, q).map((r) => r.id), q).toContain(`saint-${slug}`);
      expect(findPatrons(patrons, q).map((p) => p.slug), q).toContain(slug);
      expect(findSaints(q, 50).map((s) => s.slug), q).toContain(slug);
      expect(findFeasts(saintFeasts(), q, 50).map((f) => f.slug), q).toContain(slug);
    }
    expect(pastHonours("Father Seraphim of Sarov")).toBe("seraphim of sarov");
    expect(pastHonours("St. Seraphim")).toBeNull();
    expect(pastHonours("holy")).toBeNull();
    for (const q of ["father", "holy", "the", "the holy", "saint", "elder zzzz", "father zzzz qqqq"]) expect(Array.isArray(rank(prepared, q)), q).toBe(true);
    expect(rank(prepared, "father zzzz qqqq")).toEqual([]);
    // An honour is passed over for a name, never for a word in the line under one.
    expect(rank(prepared, "fire").map((r) => r.id)).toContain("saint-florian-of-lorch");
    expect(rank(prepared, "elder fire").map((r) => r.label)).toEqual([]);
  });

  it("finds each of the saints asked for together, once", () => {
    const prepared = prepare(rows);
    for (const q of ["Sts. Peter and Paul", "Sts Peter & Paul", "St. Peter and St. Paul"]) {
      expect(rank(prepared, q).slice(0, 2).map((r) => r.label), q).toEqual(["Holy Apostle Peter", "Holy Apostle Paul"]);
    }
    // Without a title, what holds the words comes first, and the saints behind it.
    const plainly = rank(prepared, "Peter and Paul").map((r) => r.id);
    expect(plainly[0]).toMatch(/^history-/);
    expect(plainly).toEqual(expect.arrayContaining(["saint-apostle-peter", "saint-apostle-paul"]));
    expect(rank(prepared, "Constantine and Helen").map((r) => r.id)).toContain("saint-constantine-the-great");
    // One page for the two of them: no other Cyril is brought.
    expect(rank(prepared, "Cyril and Methodius").filter((r) => r.id.startsWith("saint-")).map((r) => r.label)).not.toContain("St. Cyril of Jerusalem");
    for (const q of ["Sts. Peter and Paul", "Peter & Paul", "Basil, Gregory and John", "st john"]) {
      const ids = rank(prepared, q).map((r) => r.id);
      expect(new Set(ids).size, q).toBe(ids.length);
    }
  });

  it("adds a saint for a title, and no other row that only shares the name", () => {
    const found = rank(prepare(rows), "St Matthew");
    expect(found.map((r) => r.id)).toContain("saint-apostle-matthew");
    // The Gospel is not called "St Matthew", so the title does not bring it.
    expect(found.some((r) => r.id === "book-matthew")).toBe(false);
  });

  it("looks for the words one by one only when nothing else answers, and never for a Bible reference", () => {
    const list: SearchRow[] = [
      { id: "a", label: "Prayer of the Heart", href: "/a", group: "Other" },
      { id: "b", label: "The Heart of Prayer, a letter", href: "/b", group: "Other" },
      { id: "c", label: "Letters of 5 Elders, on Matthew", href: "/c", group: "Other" },
    ];
    expect(rank(prepare(list), "prayer of the heart").map((r) => r.id)).toEqual(["a"]);
    expect(rank(prepare(list), "letter heart").map((r) => r.id)).toEqual(["b"]);
    expect(rank(prepare(list), "matthew 5")).toEqual([]);
  });

  it("lights the name in a row the title alone kept apart", () => {
    const lit = (text: string, q: string) => hitParts(text, q).filter((p) => p.hit).map((p) => p.text);
    expect(lit("St. Nicholas the Wonderworker", "saint nicholas")).toEqual(["Nicholas"]);
    expect(lit("St. Nicholas the Wonderworker", "St. Nich")).toEqual(["St. Nich"]);
    expect(lit("Holy Apostle James, Brother of the Lord", "st james brother")).toEqual(["James", "Brother"]);
    for (const q of ["saint nicholas", "st james brother", "zzz"]) {
      expect(hitParts("Holy Apostle James, Brother of the Lord", q).map((p) => p.text).join("")).toBe("Holy Apostle James, Brother of the Lord");
    }
  });
});

describe("the patron chooser and the shop's ask for a saint", () => {
  const patrons = patronList((profiledSaints as { slug: string; name: string }[]).map((s) => ({ slug: s.slug, name: s.name })));

  it("find every saint too, however his title is typed", () => {
    expect(patrons.length).toBeGreaterThan(300);
    const missed = patrons.flatMap((p) => typings(own(p.name)).filter((q) => !findPatrons(patrons, q).some((x) => x.slug === p.slug)));
    expect(missed).toEqual([]);
    for (const q of ["St. James the brother of the Lord", "James the Just"]) {
      expect(findPatrons(patrons, q).map((p) => p.slug), q).toEqual(["apostle-james-brother-of-the-lord"]);
    }
    expect(findSaints("St Nicholas", 20).map((s) => s.slug)).toContain("nicholas-the-wonderworker");
    expect(findSaints("St. James the brother of the Lord").map((s) => s.slug)).toEqual(["apostle-james-brother-of-the-lord"]);
    expect(saintByName("Saint Herman of Alaska")?.slug).toBe("herman-of-alaska");
  });

  it("ask the same with a title as without it, in the same order", () => {
    for (const name of ["John", "Mary", "Nicholas", "James"]) {
      const plainly = findPatrons(patrons, name).map((p) => p.slug);
      for (const q of typings(name)) expect(findPatrons(patrons, q).map((p) => p.slug), q).toEqual(plainly);
    }
  });
});

describe("the name day's saint, and the history's search", () => {
  it("offer the saint a reader means among the five shown, however his title is typed", () => {
    const feasts = saintFeasts();
    const first: [string, string][] = [
      ["Nicholas", "St. Nicholas the Wonderworker"],
      ["Peter", "Holy Apostle Peter"],
      ["George", "St. George the Trophy-bearer"],
      ["Basil", "St. Basil the Great"],
      ["Mary of Egypt", "St. Mary of Egypt"],
    ];
    for (const [name, meant] of first) for (const q of [name, ...typings(name)]) expect(findFeasts(feasts, q)[0]?.name, q).toBe(meant);
    // Fourteen are named John, and five are shown.
    const johns = findFeasts(feasts, "St John").map((f) => f.name);
    expect(johns).toHaveLength(5);
    expect(johns).toEqual(expect.arrayContaining(["Holy Prophet, Forerunner, and Baptist John", "Holy Apostle and Evangelist John", "St. John Chrysostom"]));
    const missed = feasts.flatMap((f) => typings(own(f.name)).filter((q) => !findFeasts(feasts, q, feasts.length).some((x) => x.slug === f.slug)));
    expect(missed).toEqual([]);
    for (const q of ["", "  ", "no saint is called this"]) expect(findFeasts(feasts, q), q).toEqual([]);
  });

  it("find an event by its saint, however his title is typed", () => {
    const events = publishedEvents();
    const slugs = (q: string) => events.filter((e) => matchesQuery(e, q)).map((e) => e.slug);
    expect(slugs("Constantine").length).toBeGreaterThan(0);
    for (const q of typings("Constantine")) expect(slugs(q), q).toEqual(slugs("Constantine"));
  });
});

describe("a typed line as words", () => {
  it("lets the points go and passes over the title, but never a name that begins like one", () => {
    expect(plain("Saint Nicholas,")).toBe("st. nicholas");
    expect(plain("St Nicholas")).toBe("st. nicholas");
    expect(plain("Ss. Cyril & Methodius")).toBe("st. cyril methodius");
    expect(plain("Start here")).not.toContain("st.");
    expect(pastTitle(wordsOf("St. James"))).toEqual(["james"]);
    expect(pastTitle(["saint"])).toEqual(["saint"]);
    expect(nameTyped("St.Mary of Egypt")).toBe("Mary of Egypt");
    expect(nameTyped("Ss. Cyril and Methodius")).toBe("Cyril and Methodius");
    expect(nameTyped("Stephen")).toBe("Stephen");
    expect(nameTyped("Stylianos")).toBe("Stylianos");
    expect(nameTyped("st")).toBe("st");
    expect(everyWord(["nich"], ["st", "nicholas"])).toBe(true);
    expect(everyWord([], ["st"])).toBe(false);
  });
});
