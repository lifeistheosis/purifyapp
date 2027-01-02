// "From Christ to today": the twelve Churches' lines of bishops (2.2, N17; notes 72, 73 and 76; his yes of 2026-12-27: "Yes to
// the line").
//
// What a reader would notice if this broke: a Church with no line behind its door, a bishop missing or out of his turn, a
// sentence about empty years standing beside the wrong man, a door that opens nothing, a saint's frame with no picture in it,
// a man's bare page offered by a search engine as if his life were told there; or any of it before his priest has read it.

import fs from "node:fs";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { churchHref, CHURCHES, type ChurchId } from "@/lib/history/churches";
import { eventBySlug } from "@/lib/history/events";
import { christPicture, churchPicture, doorPicture, iconOf, ON_THE_DOOR } from "@/lib/history/linePictures";
import { gapAfter, GAPS, GATHERED, lineOf, menOf, nearHim, saintOf, sourcesOf, sureKey } from "@/lib/history/lines";
import { LINES_OPEN } from "@/lib/history/linesOpen";
import { doorOf, doorView, manView } from "@/lib/history/lineViews";
import type { MenFile } from "@/lib/history/man";
import { isWritten, MEN, WRITTEN } from "@/lib/history/men";
import { getSaint } from "@/lib/saints/saints";

const read = (f: string) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const there = (src: string) => fs.existsSync(path.join(process.cwd(), "public", src));
const en = JSON.parse(read("lib/i18n/messages/en.json")) as Record<string, string>;
const PAGES = "app/(app)/history/apostolic-succession";

/** Every Church's men and its saints, as its list has them: a number that moves is a name gained or lost. */
const MEN_AND_SAINTS: Record<ChurchId, [number, number]> = {
  jerusalem: [141, 24],
  antioch: [165, 18],
  alexandria: [124, 20],
  rome: [150, 70],
  constantinople: [268, 62],
  cyprus: [76, 10],
  greece: [119, 8],
  georgia: [150, 16],
  bulgaria: [33, 2],
  russia: [65, 23],
  serbia: [57, 17],
  romania: [60, 7],
};

describe("the twelve Churches' lines", () => {
  it("are all in, by age, each with every man of its list", () => {
    expect(GATHERED).toEqual(CHURCHES.map((c) => c.id));
    expect(Object.fromEntries(CHURCHES.map((c) => [c.id, [lineOf(c.id).length, lineOf(c.id).filter((b) => b.saint).length]]))).toEqual(MEN_AND_SAINTS);
    expect(Object.values(MEN_AND_SAINTS).reduce((n, [men]) => n + men, 0)).toBe(1408);
  });

  it.each(CHURCHES.map((c) => [c.id, c] as const))("%s: each man has a place of his own, and the last is the bishop its door names", (id, c) => {
    const line = lineOf(id);
    expect(new Set(line.map((b) => b.id)).size).toBe(line.length);
    expect(line.every((b) => b.see === id && b.name.trim() === b.name && b.name)).toBe(true);
    expect(line.filter((b) => b.today).map((b) => b.name)).toEqual(c.today ? [c.today] : []);
    if (c.last) expect(line[0].name).toBe(c.last.name);
    expect(line.filter((b) => b.first).length).toBe(c.begins ? 0 : 1);
    expect(sourcesOf(id).length).toBeGreaterThan(0);
    for (const s of sourcesOf(id)) expect(s.url).toMatch(/^https:\/\//);
    expect(en[sureKey(id)], sureKey(id)).toBeTruthy();
  });

  it("names no man in Rome's line after 1054", () => {
    expect(lineOf("rome")[0]).toMatchObject({ name: "Leo IX", served: ["1049–1054"] });
    expect(lineOf("rome").some((b) => b.today)).toBe(false);
  });

  it("goes from a man to the ones beside him, and back", () => {
    for (const { id } of CHURCHES)
      for (const b of lineOf(id)) {
        const { before, after } = nearHim(b);
        if (before) expect(nearHim(before).after).toBe(b);
        if (after) expect(nearHim(after).before).toBe(b);
      }
  });
});

describe("the years without a head", () => {
  const all = Object.entries(GAPS).flatMap(([see, gaps]) => gaps!.map((g) => ({ see: see as ChurchId, ...g })));

  it("stand once each, right after the last man before them and before the next", () => {
    expect(all).toHaveLength(10);
    const years = (served: readonly string[]) => served.flatMap((s) => (s.match(/\d{3,4}/g) ?? []).map(Number));
    for (const g of all) {
      const his = lineOf(g.see).filter((b) => gapAfter(b)?.years === g.years);
      expect(his.map((b) => b.name), g.years).toEqual([g.after]);
      const [from, to] = g.years.split("–").map(Number);
      // His last year and the next man's first year close on them, by two years at most: a list writes some of them a year apart.
      expect(Math.abs(Math.max(...years(his[0].served)) - from), `${g.see} ${g.years}, before`).toBeLessThanOrEqual(2);
      const next = nearHim(his[0]).after!;
      expect(Math.abs(Math.min(...years(next.served)) - to), `${g.see} ${g.years}, after ${next.name}`).toBeLessThanOrEqual(2);
      expect(en[`study.history.succession.gap.${g.say}`], g.say).toBeTruthy();
    }
  });

  it("use every sentence the catalog holds for them, and no other", () => {
    const held = Object.keys(en).flatMap((k) => k.match(/^study\.history\.succession\.gap\.(.+)$/)?.[1] ?? []);
    expect(new Set(all.map((g) => g.say))).toEqual(new Set(held));
  });
});

describe("the faces on the line", () => {
  it("are there, each with what its frame holds until it comes", () => {
    const shown = [christPicture(), ...CHURCHES.map((c) => churchPicture(c.id)), ...ON_THE_DOOR.map(doorPicture)];
    for (const { src, avif, preview } of shown) {
      expect(there(src), src).toBe(true);
      expect(there(avif!), avif).toBe(true);
      expect(preview, src).toMatch(/^data:image\//);
    }
    for (const { id } of CHURCHES)
      for (const b of lineOf(id)) {
        const icon = iconOf(b);
        if (!icon) continue;
        // A picture stands for a saint alone.
        expect(b.saint, `${id} ${b.name}`).toBe(true);
        expect(there(icon.src), `${id} ${b.name}: ${icon.src}`).toBe(true);
      }
  });

  it("are every file of their two folders, so none lies there unused", () => {
    const files = (dir: string) => fs.readdirSync(path.join(process.cwd(), "public/history/media", dir)).map((f) => `/history/media/${dir}/${f}`).sort();
    const of = (pictures: { src: string; avif?: string }[]) => [...new Set(pictures.flatMap((p) => [p.src, ...(p.avif ? [p.avif] : [])]))].sort();
    const inLines = CHURCHES.flatMap((c) => lineOf(c.id).flatMap((b) => iconOf(b) ?? []));
    expect(files("churches")).toEqual(of([...CHURCHES.map((c) => churchPicture(c.id)), ...ON_THE_DOOR.map(doorPicture)]));
    expect(files("line")).toEqual(of([christPicture(), ...inLines.filter((p) => p.src.includes("/media/line/"))]));
  });

  it("go to a saint's page only where that page shows the very same picture", () => {
    for (const { id } of CHURCHES)
      for (const b of lineOf(id)) {
        const carry = iconOf(b)?.carry;
        if (carry) expect(getSaint(b.page!)!.iconUrl, `${id} ${b.name}`).toBe(carry);
      }
  });

  it("name whoever a picture set here is for: no cut, no small one and no silence for a man the line has not", () => {
    const src = read("lib/history/linePictures.ts");
    const of = (id: string) => src.slice(src.indexOf(`\n  ${id}: {`), src.indexOf("\n  }", src.indexOf(`\n  ${id}: {`)) + 1 || undefined);
    const names = [...of("constantinople").matchAll(/^ {6}(?:"([^"]+)"|([A-Z][a-z]+)): "/gm)].map((m) => m[1] ?? m[2]);
    expect(names.length).toBe(20);
    for (const name of names) expect(lineOf("constantinople").some((b) => b.name === name && b.saint), name).toBe(true);
    for (const [, id, set] of src.matchAll(/^ {2}(antioch|alexandria|rome|greece): \{ byName: new Set\(\[([^\]]+)\]\)/gm))
      for (const [, name] of set.matchAll(/"([^"]+)"/g)) expect(lineOf(id as ChurchId).some((b) => b.name === name && b.page), `${id} ${name}`).toBe(true);
  });
});

describe("a man's page", () => {
  it("is among the saints for a saint the app has a page for, and beside his line for everyone else", () => {
    for (const { id } of CHURCHES)
      for (const b of lineOf(id)) {
        if (b.page) expect(getSaint(b.page), `${id} ${b.name}`).not.toBeNull();
        expect(doorOf(b)).toBe(b.page ? `/saints/${b.page}` : `${churchHref(id)}/${b.id}`);
      }
  });

  it("asks no search engine to send anyone to it until his life is written", () => {
    expect(WRITTEN.length).toBeGreaterThan(0);
    for (const { church, man } of WRITTEN) {
      expect(isWritten(church, man)).toBe(true);
      expect(menOf(church).some((b) => b.id === man), man).toBe(true);
      for (const f of MEN[church]![man].facts) if (f.event) expect(eventBySlug(f.event), f.event).toBeTruthy();
    }
    expect(read(`${PAGES}/[church]/[man]/page.tsx`)).toContain("...(isWritten(c.id, b.id) ? {} : { robots: { index: false, follow: true } })");
  });

  it("calls a man Bishop of a city, and never Bishop of a land", () => {
    expect(CHURCHES.filter((c) => !c.land).map((c) => c.id)).toEqual(["jerusalem", "antioch", "alexandria", "rome", "constantinople"]);
    for (const { id, land } of CHURCHES) expect(manView(menOf(id)[0]).door.land, id).toBe(land);
  });

  it("says of a man who serves today since when, and of every other his years", () => {
    for (const { id } of CHURCHES)
      for (const b of menOf(id)) {
        const man = manView(b);
        expect(man.since, `${id} ${b.name}`).toBe(b.today ? b.start : undefined);
        expect(man.served).toEqual(b.served);
      }
  });

  it("gives a saint of two lines both doors", () => {
    expect(saintOf("apostle-peter").map((b) => b.see)).toEqual(["antioch", "rome"]);
    expect(saintOf("apostle-peter").map((b) => doorView(b).name)).toEqual(["Antioch", "Rome"]);
    // One page that tells of several saints is no one man's.
    expect(saintOf("patrobas-hermas-linus-gaius-and-philologus")).toEqual([]);
  });
});

describe("before his priest has read them", () => {
  const HISTORY = /^\/history\/apostolic-succession\/./;
  const listed = async () => (await (await import("@/app/sitemap")).default()).map((e) => new URL(e.url).pathname).filter((p) => HISTORY.test(p));
  const made = async () => ({
    lines: (await import("@/app/(app)/history/apostolic-succession/[church]/page")).generateStaticParams(),
    men: (await import("@/app/(app)/history/apostolic-succession/[church]/[man]/page")).generateStaticParams(),
    asked: (await import("@/app/(app)/history/apostolic-succession/[church]/man/page")).generateStaticParams(),
    files: (await import("@/app/history-data/[file]/route")).generateStaticParams(),
  });
  const found = async () => (await (await import("@/lib/search/buildCorpus")).buildSearchCorpus()).filter((i) => i.id.startsWith("history-line-")).map((i) => i.href);

  beforeEach(() => vi.resetModules());
  afterEach(() => vi.unstubAllEnvs());

  it("they stand in a test build alone: no page, no file, no place in the sitemap or the search", async () => {
    expect(LINES_OPEN).toBe(false);
    // The men's page alone keeps its list, and answers 404 itself: with none, the built website answered 500.
    expect(await made()).toEqual({ lines: [], men: WRITTEN, asked: [], files: [] });
    const man = await import("@/app/(app)/history/apostolic-succession/[church]/[man]/page");
    for (const his of [WRITTEN[0], { church: "russia", man: "man" }]) await expect(man.default({ params: Promise.resolve(his) })).rejects.toThrow("NEXT_HTTP_ERROR_FALLBACK;404");
    expect(await listed()).toEqual([]);
    expect(await found()).toEqual([]);
  }, 60_000);

  it("and there each Church has its page, each man his, and the apps a file of them", async () => {
    vi.stubEnv("NEXT_PUBLIC_TEST_BUILD", "1");
    const all = CHURCHES.map((c) => c.id);
    const { lines, men, asked, files } = await made();
    expect(lines.map((p) => p.church)).toEqual(all);
    expect(asked.map((p) => p.church)).toEqual(all);
    expect(files.map((p) => p.file)).toEqual(all.map((id) => `${id}.json`));
    expect(men).toEqual(WRITTEN);
    expect((await listed()).sort()).toEqual([...all.map(churchHref), ...WRITTEN.map((w) => `${churchHref(w.church)}/${w.man}`)].sort());
    expect(await found()).toEqual(all.map(churchHref));
  }, 60_000);

  it("and an address of no Church is not found, on a page of its own or not", async () => {
    vi.stubEnv("NEXT_PUBLIC_TEST_BUILD", "1");
    const at = (to: Record<string, string>) => ({ params: Promise.resolve(to as never), searchParams: Promise.resolve({ who: "x" }) });
    const { default: line } = await import("@/app/(app)/history/apostolic-succession/[church]/page");
    const { default: asked } = await import("@/app/(app)/history/apostolic-succession/[church]/man/page");
    const { default: man } = await import("@/app/(app)/history/apostolic-succession/[church]/[man]/page");
    for (const page of [line, asked, man]) await expect(page(at({ church: "nowhere", man: "x" })), page.name).rejects.toThrow("NEXT_HTTP_ERROR_FALLBACK;404");
  }, 60_000);

  it("and every other export sets their folders aside, since it refuses a page of many addresses that has none", () => {
    const build = read("scripts/native-build.mjs");
    expect(build).toContain('  ["app", "(app)", "history", "apostolic-succession", "[church]"],\n  ["app", "history-data"],\n');
    expect(build).toContain('  ["app/(app)/history/apostolic-succession/[church]", "app/history-data"].includes(parts?.join("/")),');
    expect(build).toContain("stays: TEST_BUILD ? WAITING_FOR_A_PRIEST : []");
  });

  it("and the page at their address is the one line it was, with its door on the front", () => {
    expect(read(`${PAGES}/page.tsx`)).toContain("return LINES_OPEN ? <FromChristPage /> : <ConstantinoplePage />;");
    expect(read("app/(app)/history/page.tsx")).toContain('{LINES_OPEN ? <LinesDoor /> : <SuccessionDoor className="mt-4" />}');
  });
});

describe("the apps' own file of a Church's men", () => {
  it("holds each of them whole, and answers for no Church that is not there", async () => {
    const { GET } = await import("@/app/history-data/[file]/route");
    const ask = (file: string) => GET(new Request("https://purifyapp.net"), { params: Promise.resolve({ file }) });
    const file = (await (await ask("russia.json")).json()) as MenFile;
    expect(Object.keys(file.men)).toEqual(menOf("russia").map((b) => b.id));
    expect(file.door).toEqual(JSON.parse(JSON.stringify(doorView(menOf("russia")[0]))));
    // A man drawn from the file is the man the website draws.
    const nikon = file.men.nikon;
    expect({ ...nikon, door: file.door, sources: nikon.sources ?? file.sources }).toEqual(JSON.parse(JSON.stringify(manView(menOf("russia").find((b) => b.id === "nikon")!))));
    expect((await ask("nowhere.json")).status).toBe(404);
  });
});

describe("their words", () => {
  it("are in every language, with the same names and years to fill in", () => {
    const keys = Object.keys(en).filter((k) => k.startsWith("study.history.succession."));
    const holes = (t: string) => (t.match(/\{\w+\}/g) ?? []).sort();
    for (const file of fs.readdirSync(path.join(process.cwd(), "lib/i18n/messages")).filter((f) => f.endsWith(".json"))) {
      const catalog = JSON.parse(read(`lib/i18n/messages/${file}`)) as Record<string, string>;
      for (const k of keys) {
        expect(catalog[k], `${file} ${k}`).toBeTruthy();
        expect(holes(catalog[k]), `${file} ${k}`).toEqual(holes(en[k]));
      }
    }
  });
});
