// Every saint a quote in the data names by saintSlug has a page, and every work it names by workSlug is one of that
// saint's works (2026-12-19, Search Console: /saints/theophilus-of-antioch, named by a quote in data/theology/theosis.json,
// was a "not found"; the overseer's word on his export: "Add a test that every saintSlug in data/ names a saint page").
// The theology and topic pages link a quote's saint as /saints/<saintSlug>, so a name with no page there is a link to
// a page the website does not have.

import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

import { describe, expect, it } from "vitest";

import { SAINTS } from "@/lib/saints/saints";
import { passageOf } from "@/lib/theology/passages";

const ROOT = join(__dirname, "..", "..", "..");

function jsonFiles(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) jsonFiles(p, out);
    else if (name.endsWith(".json")) out.push(p);
  }
  return out;
}

type Named = { saint: string; work?: string; at: string };

function named(): Named[] {
  const out: Named[] = [];
  const walk = (o: unknown, at: string) => {
    if (Array.isArray(o)) for (const v of o) walk(v, at);
    else if (o && typeof o === "object") {
      const rec = o as Record<string, unknown>;
      if (typeof rec.saintSlug === "string") out.push({ saint: rec.saintSlug, work: typeof rec.workSlug === "string" ? rec.workSlug : undefined, at });
      for (const v of Object.values(rec)) walk(v, at);
    }
  };
  for (const file of jsonFiles(join(ROOT, "data"))) {
    let parsed: unknown;
    try {
      parsed = JSON.parse(readFileSync(file, "utf8"));
    } catch {
      continue;
    }
    walk(parsed, relative(ROOT, file));
  }
  return out;
}

/**
 * Authors a quotation names by a slug the library has no saint for, each with its reason. A quotation by one of them
 * shows the name and links nowhere (lib/theology/passages.ts); a slug not here and not a saint is a mistake to mend.
 */
const NO_PAGE: Record<string, string> = {
  tertullian: "not a saint of the Church: quoted by name, never a saint's page",
  "hippolytus-of-rome": "a saint the library has not drawn yet",
};

describe("the saints the data names", () => {
  const all = named();
  const bySlug = new Map(SAINTS.map((s) => [s.slug, new Set(s.works.map((w) => w.slug))]));

  it("are read from the data", () => {
    expect(all.length).toBeGreaterThan(300);
  });

  it("each have a page", () => {
    const missing = [...new Set(all.filter((n) => !bySlug.has(n.saint) && !(n.saint in NO_PAGE)).map((n) => `${n.saint} (${n.at})`))];
    expect(missing).toEqual([]);
  });

  it("link only to a saint the library has: a quotation by one it has not names him and links nowhere", () => {
    const quote = { author: "St Theophilus of Antioch", saintSlug: "zzz-not-a-saint", work: "To Autolycus", text: "He was by nature neither mortal nor immortal.", gloss: "" };
    const passage = passageOf(quote as unknown as Parameters<typeof passageOf>[0]);
    expect(passage.saintSlug).toBeUndefined();
    expect(passage.gatherHref ?? "").not.toContain("/saints/zzz-not-a-saint");
    expect(passage.name).toBe("St Theophilus of Antioch");
  });

  it("link St Theophilus of Antioch's quotation in Theosis to his page, the address Google found missing", () => {
    const theosis = JSON.parse(readFileSync(join(ROOT, "data", "theology", "theosis.json"), "utf8"));
    const quotes: Record<string, unknown>[] = [];
    const walk = (o: unknown) => {
      if (Array.isArray(o)) o.forEach(walk);
      else if (o && typeof o === "object") {
        const rec = o as Record<string, unknown>;
        if (rec.saintSlug === "theophilus-of-antioch") quotes.push(rec);
        Object.values(rec).forEach(walk);
      }
    };
    walk(theosis);
    expect(quotes.length).toBeGreaterThan(0);
    for (const q of quotes) {
      const passage = passageOf(q as unknown as Parameters<typeof passageOf>[0]);
      expect(passage.gatherHref ?? "").toMatch(/^\/saints\/theophilus-of-antioch(\/|#|\?|$)/);
    }
  });

  it("and each work named is one of that saint's", () => {
    const missing = [...new Set(all.filter((n) => n.work && bySlug.has(n.saint) && !bySlug.get(n.saint)!.has(n.work)).map((n) => `${n.saint}/${n.work} (${n.at})`))];
    expect(missing).toEqual([]);
  });
});
