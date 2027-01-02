// The Florilegium's pages (made new for 2.1: docs/plans/update-notes, N12, "better florigelium design and system"): the first
// page, a gathering's, a whole passage's, the sheet that gathers a line, and what a reader without Plus meets.
//
// What a reader would notice if this broke: a gathering with no picture; the faces on a tile not the faces its page opens on;
// a line's three buttons back under every line; verses kept one after another standing as one card each; two things on one
// page that both say "begin"; a button that changes something for a reader who may only read.

import fs from "node:fs";
import path from "node:path";
import { createElement, type ReactElement, type ReactNode } from "react";
import { renderToString } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const kept = vi.hoisted(() => ({ list: [] as unknown[] }));

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: () => {} }), useSearchParams: () => new URLSearchParams() }));
vi.mock("@/lib/useMounted", () => ({ useMounted: () => true }));
vi.mock("@/lib/calendar/useToday", () => ({ useToday: () => new Date(2026, 11, 30), useTodayAtOnce: () => new Date(2026, 11, 30) }));
vi.mock("@/lib/florilegium/florilegium", async (real) => ({
  ...(await real<typeof import("@/lib/florilegium/florilegium")>()),
  useFlorilegia: () => ({ florilegia: kept.list, create: () => "new", rename: () => {}, remove: () => {}, addItem: () => {}, removeItems: () => {}, putBack: () => {}, setItemNote: () => {} }),
}));
vi.mock("@/components/ui/Sheet", () => ({
  Sheet: ({ open, title, children }: { open: boolean; title: string; children: ReactNode }) =>
    open ? createElement("section", { role: "dialog" }, createElement("h2", null, title), children) : null,
}));

import { FlorilegiaHub } from "@/components/florilegium/FlorilegiaHub";
import { FlorilegiumDetail } from "@/components/florilegium/FlorilegiumDetail";
import { FlorilegiumPickerSheet } from "@/components/florilegium/FlorilegiumPickerSheet";
import { FATHERS_DOOR } from "@/components/florilegium/HowToGather";
import { PlusGate } from "@/components/florilegium/PlusGate";
import { StarterPage } from "@/components/florilegium/StarterPage";
import { MessagesProvider } from "@/components/i18n/MessagesProvider";
import { itemSource } from "@/lib/florilegium/asText";
import { FIRST_LINE } from "@/lib/florilegium/example";
import type { Florilegium } from "@/lib/florilegium/florilegium";
import { starterHref } from "@/lib/florilegium/href";
import { keptStarter, STARTERS, starterById } from "@/lib/florilegium/starters";
import { getMessages } from "@/lib/i18n";
import { LOCALES } from "@/lib/i18n/locales";
import { loadTopicBody } from "@/lib/theology/load";
import { studyPassages } from "@/lib/theology/passages";

import { father, gathering, keptPassage, verse } from "./made-up";

const ROOT = path.resolve(__dirname, "..", "..", "..");
const read = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8").replace(/\r\n/g, "\n");
/** A file without its comments: what it does, not what it says it does. */
const code = (rel: string) =>
  read(rel)
    .replace(/\{\s*\/\*[\s\S]*?\*\/\s*\}/g, "")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "");
const catalog = (c: string) => JSON.parse(read(`lib/i18n/messages/${c}.json`)) as Record<string, string>;
type ProviderProps = Parameters<typeof MessagesProvider>[0];

function render(node: ReactElement, lang = "en"): string {
  return renderToString(createElement(MessagesProvider, { locale: lang, messages: getMessages(lang) } as ProviderProps, node));
}
const html = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;");
const words = (out: string) => out.replace(/<!-- -->/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const inOrder = (out: string, marks: string[]) => {
  const at = marks.map((m) => out.indexOf(m));
  marks.forEach((m, i) => expect(at[i], m).toBeGreaterThan(-1));
  expect(at).toEqual([...at].sort((a, b) => a - b));
};
const part = (out: string, from: string, to: string) => out.slice(out.indexOf(from), out.indexOf(to, out.indexOf(from)));

const HERE = "components/florilegium/";
const SCREENS = [
  ...fs.readdirSync(path.join(ROOT, HERE)).filter((f) => f.endsWith(".tsx")).map((f) => HERE + f),
  "app/(app)/florilegium/page.tsx",
  "app/(app)/florilegium/[id]/page.tsx",
  "app/(app)/florilegium/gathering/page.tsx",
  "app/(app)/florilegium/begin/[starter]/page.tsx",
  "components/billing/plusTry/TryFlorilegium.tsx",
];
const EN = catalog("en");

const athanasius = father("athanasius-the-great", "St Athanasius the Great", "Therefore He was not man, and then became God, but He was God, and then became man, and that to deify us.", 1, { work: "Four Discourses Against the Arians" });
const chrysostom = { ...father("john-chrysostom", FIRST_LINE.author, FIRST_LINE.text, 2), work: FIRST_LINE.work };
const LIGHT = () => gathering("light", "On the light", [athanasius, verse(5, 3, "Read at Pascha."), chrysostom]);
const keep = (...list: Florilegium[]) => void (kept.list = list);

beforeEach(() => keep());

describe("the first page", () => {
  it("opens on the reader's own lines, then their gatherings, then the passages to keep and where a line is gathered", () => {
    keep(LIGHT());
    const out = render(createElement(FlorilegiaHub));
    inOrder(out, ["data-florilegium-deck", "data-florilegium-yours", "data-florilegium-starters", "data-florilegium-how"]);
  });

  it("puts the line Today shows first in the deck, and says so; the others say which gathering they are in", () => {
    keep(LIGHT());
    const deck = part(render(createElement(FlorilegiaHub)), "data-florilegium-deck", 'aria-labelledby="florilegium-yours"');
    expect(deck.match(/data-deck-line/g)).toHaveLength(3);
    const cards = deck.split("data-deck-line").slice(1).map(words);
    expect(cards.filter((c) => /\bToday\b/.test(c))).toHaveLength(1);
    expect(cards[0]).toMatch(/\bToday\b/);
    for (const c of cards.slice(1)) expect(c).toContain("On the light");
    // Each card opens its line and shares it, and nothing else.
    expect(deck.match(/<button/g)).toHaveLength(6);
  });

  it("gives every gathering a picture: the faces of those who speak in it, and the flower where nobody does yet", () => {
    keep(LIGHT(), gathering("new", "For the fast", []), keptPassage());
    const yours = part(render(createElement(FlorilegiaHub)), "data-florilegium-yours", "data-florilegium-starters");
    const tiles = yours.split("data-gathering=").slice(1);
    expect(tiles).toHaveLength(3);
    expect(tiles[0]).toContain('data-gathering-picture="3"');
    for (const face of ["athanasius-the-great", "john-chrysostom", "/covers/john"]) expect(tiles[0], face).toContain(face);
    expect(words(tiles[0])).toContain("On the light 3 lines");
    expect(tiles[1]).toContain('data-gathering-picture="0"');
    expect(words(tiles[1])).toContain("For the fast No lines yet");
    // A passage kept whole wears its own picture, and no other.
    expect(tiles[2]).toContain('data-gathering-picture="1"');
    expect(tiles[2]).toContain("theotokos");
  });

  it("says begin once, on the button beside the reader's own; what is offered whole has a name of its own", () => {
    keep(LIGHT());
    const out = render(createElement(FlorilegiaHub));
    expect(out.match(/data-florilegium-begin/g)).toHaveLength(1);
    expect(out).toContain('aria-label="Begin a new gathering"');
    expect(out).toContain(">Whole passages to keep</h2>");
    expect(out).not.toContain(EN["study.florilegium.beginWith"] ?? "Begin with a gathering");
  });

  it("leaves a passage the reader has kept off the shelf of passages to keep", () => {
    const before = render(createElement(FlorilegiaHub));
    for (const s of STARTERS) expect(before, s.id).toContain(`href="${starterHref(s.id)}"`);
    keep(keptPassage());
    const after = render(createElement(FlorilegiaHub));
    expect(after).not.toContain(`href="${starterHref("magnificat")}"`);
    expect(after).toContain(`href="${starterHref("prologue")}"`);
  });

  it("meets a reader with nothing yet with a Father's line to gather, and what the page is for", () => {
    const out = render(createElement(FlorilegiaHub));
    expect(out).toContain(html(FIRST_LINE.text));
    expect(words(out)).toContain("St. John Chrysostom The Paschal Homily");
    expect(out).toContain(">Gather this line</button>");
    expect(out).toContain(html(EN["study.keepTheLinesThatStrike"]));
    expect(out).not.toContain("data-florilegium-yours");
    inOrder(out, ["data-florilegium-first", "data-florilegium-begin", "data-florilegium-starters", "data-florilegium-how"]);
  });

  it("names itself, with one quiet line under its name", () => {
    const page = code("app/(app)/florilegium/page.tsx");
    expect(page).toContain('<h1 id="florilegium-title"');
    expect(page).toContain('<T k="study.florilegium.title" />');
    expect(page).toContain('<T k="study.florilegium.lead" />');
    expect(page.match(/<T k=/g)).toHaveLength(2);
    expect(page).toContain("<FlorilegiumGate />");
  });

  it("comes whole: nothing of it is drawn before the device's own gatherings are read", () => {
    expect(code(`${HERE}FlorilegiaHub.tsx`)).toContain("if (!mounted) return null;");
  });

  it("writes no arrow, no tick and no label in capitals, on any of its screens", () => {
    expect(SCREENS.length).toBeGreaterThan(20);
    for (const file of SCREENS) {
      const src = code(file);
      expect(src, file).not.toMatch(/[→←↗✓✔×]/);
      expect(src, file).not.toMatch(/\buppercase\b|text-eyebrow|<Eyebrow/);
    }
  });
});

describe("a gathering's page", () => {
  const open = (f: Florilegium, readOnly = false) => {
    keep(f);
    return render(createElement(FlorilegiumDetail, { id: f.id, readOnly }));
  };
  const cardOf = (out: string, kind: string, n = 0) => {
    const at = out.split("data-gathered-line=").slice(1).filter((c) => c.startsWith(`"${kind}"`))[n];
    return at.slice(0, at.indexOf("</article>"));
  };

  it("opens on the same faces its tile wears, under the same key, so the picture grows into the page", () => {
    const out = open(LIGHT());
    const tile = part(render(createElement(FlorilegiaHub)), "data-florilegium-yours", "data-florilegium-starters");
    const carried = /data-carry="([^"]+)"/.exec(tile)?.[1];
    expect(carried).toBe("gathering:light");
    expect(/data-carry-into="([^"]+)"/.exec(out)?.[1]).toBe(carried);
    const faces = (s: string) => [...s.matchAll(/<img[^>]*src="([^"]+)"/g)].map((m) => m[1]).slice(0, 3);
    expect(faces(out.slice(out.indexOf("data-carry-into")))).toEqual(faces(tile.slice(tile.indexOf("data-carry"))));
    // A cover is a picture of the app's, and stays out of the reader's printed booklet.
    expect(out).toMatch(/data-carry-into="gathering:light" class="[^"]*print:hidden/);
  });

  it("is headed by its name and how many lines it keeps", () => {
    const out = open(LIGHT());
    expect(out).toContain('<h1 id="florilegium-title"');
    expect(words(out)).toContain("On the light 3 lines");
    expect(words(open(keptPassage()))).toContain("The Song of the Theotokos Luke 1:46-55 · 10 lines");
  });

  it("sets a line on a card: its words, who said it, the way to where it is from, the note, and one button for the rest", () => {
    const out = open(LIGHT());
    const his = cardOf(out, "father");
    expect(his).toContain(html(athanasius.text));
    expect(words(his)).toContain("St. Athanasius the Great Four Discourses Against the Arians");
    expect(his).toContain(`href="${athanasius.href}"`);
    expect(his.match(/<button/g)).toHaveLength(1);
    expect(his).toContain('aria-label="More: St. Athanasius the Great"');
    const its = cardOf(out, "scripture");
    expect(its).toContain('href="/bible/john/1#v5"');
    expect(words(its)).toContain("Your note Read at Pascha.");
    // The words are the library's English, whatever the app's language; a verse is in the Bible the reader read it in.
    expect(his).toMatch(/<blockquote lang="en" dir="ltr"/);
    expect(its).toMatch(/<blockquote dir="auto"/);
  });

  it("shows each voice large once, and small after that", () => {
    const again = father("athanasius-the-great", "St Athanasius the Great", athanasius.text, 9);
    const out = open(gathering("one", "One voice", [athanasius, again]));
    const sides = [...out.matchAll(/data-line-band="(\w+)"/g)].map((m) => m[1]);
    expect(sides).toHaveLength(2);
    expect(sides[0]).toMatch(/left|right/);
    expect(sides[1]).toBe("none");
  });

  it("sets verses kept one after another as the passage they are, in the Bible's order, each to be opened by itself", () => {
    const out = open(gathering("p", "In the beginning", [verse(3), verse(2), verse(1, 1, "The whole of it.")]));
    expect(out.match(/data-gathered-line=/g)).toHaveLength(1);
    const card = cardOf(out, "passage");
    expect([...card.matchAll(/data-gathered-verse="(\d+)"/g)].map((m) => m[1])).toEqual(["1", "2", "3"]);
    expect(words(card)).toContain("John 1:1-3");
    expect(words(card)).toContain("The whole of it.");
  });

  it("is given its buttons at the head, and a way to name it again", () => {
    const out = open(LIGHT());
    const tools = part(out, "data-gathering-tools", "</header>");
    expect(tools).toContain("data-gathering-write");
    expect(tools).toContain("data-gathering-share");
    expect(tools).toContain("data-gathering-more");
    const src = code(`${HERE}FlorilegiumDetail.tsx`);
    expect(src).toContain("onName={(name) => rename(f.id, name, f.description)}");
    // Deleting asks first, and the line that says what goes stands in the question.
    expect(src).toContain('description={t("study.florilegium.deleteDescription")}');
  });

  it("tells a reader how to fill an empty one", () => {
    const out = open(gathering("new", "For the fast", []));
    expect(words(out)).toContain("No lines yet");
    expect(out).toContain("data-florilegium-how");
    expect(out).not.toContain("data-gathering-share");
  });

  it("gives back a line taken out, and glides the rest up under it", () => {
    const src = code(`${HERE}FlorilegiumDetail.tsx`);
    const takeOut = src.slice(src.indexOf("const takeOut ="), src.indexOf("const write"));
    expect(takeOut).toContain("movePage(");
    expect(takeOut).toContain("removeItems(f.id, ids)");
    expect(takeOut).toContain("putBack(f.id, was)");
  });

  it("is a page with its own bar at both of its addresses, which takes the gathering's own name", () => {
    const onTheWeb = code("app/(app)/florilegium/[id]/page.tsx");
    const inApps = code("app/(app)/florilegium/gathering/page.tsx");
    for (const page of [onTheWeb, inApps]) expect(page).toContain("<GatheringBar />");
    // Only the gathering waits for its address: the bar is the page's own from the first frame.
    expect(inApps).toMatch(/<ArrivalBoundary>\s*<FlorilegiumByQuery \/>\s*<\/ArrivalBoundary>/);
    expect(inApps.indexOf("<GatheringBar />")).toBeLessThan(inApps.indexOf("<ArrivalBoundary>"));
    const bar = code(`${HERE}GatheringBar.tsx`);
    expect(bar).toContain("const open = useGatheringNow();");
    expect(bar).toContain("title={open.title}");
    expect(bar.match(/revealTitleOn=\{FLOR_TITLE\}/g)).toHaveLength(2);
    expect(bar.match(/<MobileTopBar key=/g)).toHaveLength(2);
    const detail = code(`${HERE}FlorilegiumDetail.tsx`);
    expect(detail).toMatch(/useIsoLayoutEffect\(\(\) => \{\s*if \(openId === undefined \|\| openTitle === undefined\) return;\s*showGathering\(openId, openTitle\);\s*return \(\) => hideGathering\(openId\);\s*\}, \[openId, openTitle\]\);/);
  });
});

describe("a whole passage's page", () => {
  it("is a page for each of the four, known to every build", () => {
    const page = read("app/(app)/florilegium/begin/[starter]/page.tsx");
    expect(page).toContain("return STARTERS.map((s) => ({ starter: s.id }));");
    expect(page).toContain("export const dynamicParams = false;");
    expect(page).toContain('<MobileTopBar titleKey={s.nameKey} back backFallback="/florilegium" revealTitleOn="florilegium-title" />');
    expect(page).toContain("<StarterPage id={s.id} />");
    for (const s of STARTERS) expect(starterById(s.id)).toBe(s);
    expect(starterById("no-such")).toBeUndefined();
  });

  it("shows the passage whole, a verse a line, with its name, where it is from and how long it is", () => {
    const s = STARTERS[1];
    const out = render(createElement(StarterPage, { id: s.id }));
    expect(out).toContain(">The Beatitudes</h1>");
    expect(words(out)).toContain("Matthew 5:3-12 · 10 lines");
    for (const l of s.lines) expect(out, String(l.verse)).toContain(html(l.text));
    expect([...out.matchAll(/data-gathered-verse="(\d+)"/g)].map((m) => Number(m[1]))).toEqual(s.lines.map((l) => l.verse));
    // Its name and its place are said once, over the passage.
    expect(out.match(/Matthew 5:3-12/g)).toHaveLength(1);
    expect(out).toContain('<span lang="en" dir="ltr"');
    expect(render(createElement(StarterPage, { id: "no-such" }))).toBe("");
  });

  it("has one action, in the reader's language", () => {
    const out = render(createElement(StarterPage, { id: "prologue" }));
    expect(out.match(/data-starter-keep/g)).toHaveLength(1);
    expect(words(out)).toContain("Keep this gathering");
    expect(out.match(/<button/g)).toHaveLength(1);
    for (const c of ["el", "ru", "ar", "ka"]) {
      const said = render(createElement(StarterPage, { id: "prologue" }), c);
      expect(said, c).toContain(html(catalog(c)["study.florilegium.keepStarter"]));
      expect(said, c).not.toContain("Keep this gathering");
    }
  });

  it("keeps on the page, asks about Plus first, and keeps once", () => {
    const src = code(`${HERE}StarterPage.tsx`);
    for (const gone of ["useRouter", "router.push", "window.location"]) expect(src, gone).not.toContain(gone);
    const keeps = src.slice(src.indexOf("function keep("), src.indexOf("return (", src.indexOf("function keep(")));
    expect(keeps.indexOf("plusFeaturesNow()")).toBeGreaterThan(-1);
    expect(keeps.indexOf('upgrade.open("florilegium")')).toBeLessThan(keeps.indexOf("const id = create("));
    expect(keeps).toContain("if (keeping.current) return;");
  });

  it("once kept says so, with the way to the gathering it made, and offers it no second time", () => {
    keep(keptPassage("mine"));
    const out = render(createElement(StarterPage, { id: "magnificat" }));
    expect(out).toContain("data-starter-kept");
    expect(words(out)).toContain("In your gatherings Open");
    expect(out).toMatch(/href="\/florilegium\/(?:gathering\?g=)?mine"/);
    expect(out).not.toContain("data-starter-keep=");
  });

  it("knows the reader's own copy by the name and the reference Keep wrote", () => {
    const mine = [
      { id: "a", title: "On the light" },
      { id: "b", title: "The Prologue of John", description: "John 1:1-18" },
    ];
    expect(keptStarter(mine, "The Prologue of John", "John 1:1-18")?.id).toBe("b");
    expect(keptStarter(mine, "The Prologue of John", "John 1:1-17")).toBeUndefined();
    expect(keptStarter(mine, "The Beatitudes", "Matthew 5:3-12")).toBeUndefined();
  });

  it("takes its cover from the shelf to its head under one key", () => {
    const shelf = part(render(createElement(FlorilegiaHub)), "data-florilegium-starters", "data-florilegium-how");
    for (const s of STARTERS) {
      const head = /data-carry-into="([^"]+)"/.exec(render(createElement(StarterPage, { id: s.id })))?.[1];
      expect(head, s.id).toBeTruthy();
      expect(shelf, s.id).toContain(`data-carry="${head}"`);
    }
  });
});

describe("the sheet that gathers a line", () => {
  const PICKER = `${HERE}FlorilegiumPickerSheet.tsx`;
  const line = { kind: "scripture" as const, text: verse(5).text, reference: "John 1:5", book: "john", chapter: 1, verse: 5 };
  const open = (lang = "en") => render(createElement(FlorilegiumPickerSheet, { open: true, item: line, onClose: () => {} }), lang);

  it("is the one way to gather: a verse's tools and the Gather button both open it", () => {
    expect(code("components/bible/VerseRow.tsx")).toContain("<FlorilegiumPickerSheet");
    expect(code(`${HERE}AddToFlorilegium.tsx`)).toContain("<FlorilegiumPickerSheet");
    expect(code(`${HERE}AddToFlorilegium.tsx`)).not.toContain("useFlorilegia");
  });

  it("is nothing at all until it is opened: a chapter holds one under every verse", () => {
    keep(LIGHT());
    expect(render(createElement(FlorilegiumPickerSheet, { open: false, item: line, onClose: () => {} }))).toBe("");
  });

  it("shows the line with who said it, then a new gathering, then the reader's own in the pictures they wear elsewhere", () => {
    keep(LIGHT(), gathering("new", "For the fast", []));
    const out = open();
    expect(out).toContain("<h2>Gather into</h2>");
    expect(out).toContain(html(line.text));
    expect(words(out)).toContain("John 1:5");
    inOrder(out, ["data-gather-line", "data-florilegium-begin", 'data-gather-row="light"', 'data-gather-row="new"']);
    expect(words(out)).toContain("On the light 3 lines");
    expect(words(out)).toContain("For the fast No lines yet");
    // A gathering is known by the voice it began with: it wears the same face however much is gathered after.
    expect(out.slice(out.indexOf('data-gather-row="light"'), out.indexOf('data-gather-row="new"'))).toContain("john-chrysostom");
    expect(itemSource({ kind: "father", text: "x", author: "St. Basil the Great", work: "Letter 234" })).toBe("St. Basil the Great, Letter 234");
  });

  it("asks a reader with no gathering for a name, and for nothing else", () => {
    const out = open();
    expect(out).toContain(`<h2>${EN["study.florilegium.nameNewGathering"]}</h2>`);
    expect(out).toContain("data-florilegium-naming");
    expect(out).not.toContain("data-gather-into");
    expect(out.match(/<button/g)).toHaveLength(1);
  });

  it("stays a moment to show where the line went, then closes itself, and takes one tap only", () => {
    const picker = code(PICKER);
    expect(picker).toContain("const SHOWN_MS = 750;");
    const gathered = picker.slice(picker.indexOf("function gathered("), picker.indexOf("function gatherInto("));
    expect(gathered).toContain("onGathered?.(name);");
    expect(gathered).toContain("setInto(id);");
    expect(gathered).toMatch(/window\.setTimeout\(\(\) => \{\s*closing\.current = null;\s*onClose\(\);\s*\}, SHOWN_MS\);/);
    expect(picker.match(/if \(into !== null\) return;/g)).toHaveLength(2);
    expect(picker).toContain("setInto(null);");
    expect(picker).toContain("if (closing.current !== null) window.clearTimeout(closing.current);");
    expect(picker).toContain('aria-live="polite"');
    expect(picker).toContain('t("study.florilegium.gatheredInto", { name:');
  });

  it("says its words in the reader's language", () => {
    keep(LIGHT());
    for (const c of ["el", "ru", "ar", "ka"]) {
      const said = catalog(c);
      for (const key of ["study.florilegium.gatherInto", "study.florilegium.beginNew"]) {
        expect(open(c), `${c} ${key}`).toContain(html(said[key]));
        expect(said[key], `${c} ${key}`).not.toBe(EN[key]);
      }
    }
  });
});

describe("where a line is gathered from", () => {
  it("leads to a doctrine that has Gather: its first part ends on the Fathers' own words", async () => {
    // It led to the list of doctrines, and told the reader to gather under a passage: the first of them has no such button,
    // and in half the studies it stands at the end of the last part alone (the builds' checker on Android 127).
    const slug = FATHERS_DOOR.match(/^\/theology\/([a-z-]+)\/read$/)?.[1] ?? "";
    const body = await loadTopicBody(slug);
    expect(body, slug).not.toBeNull();
    expect(studyPassages(body!).placed.parts[0].passages.length).toBeGreaterThan(0);
    // One name for the reader's own: the page, the lock and the card that says it.
    expect(EN["study.florilegium.yours"]).toBe("Your gatherings");
    for (const key of ["plus.florilegium.title", "plus.florilegium.body"]) {
      expect(EN[key], key).toMatch(/gatherings/);
      expect(EN[key], key).not.toMatch(/collection/);
    }
  });
});

describe("what a reader without Plus meets", () => {
  it("is a line as it would stand here, what the page is, one button, and that what is theirs stays theirs", () => {
    const out = render(createElement(PlusGate, { titleKey: "plus.florilegium.title", blurbKey: "plus.florilegium.body", modalFeature: "florilegium" }));
    inOrder(out, ["data-florilegium-first", `>${html(EN["plus.florilegium.title"])}</h2>`, "<button", html(EN["study.everythingYouHaveAlreadyGathered"])]);
    expect(out.match(/<button/g)).toHaveLength(1);
    expect(words(out)).not.toMatch(/[$€£]|\bmonth|\byear/);
  });
});

describe("the words", () => {
  it("are all in the English catalog (the other twenty: lib/i18n/__tests__/catalogs.test.ts)", () => {
    const asked = new Set<string>();
    for (const file of SCREENS) {
      for (const m of code(file).matchAll(/\b(?:t|tn)\("([a-zA-Z0-9_.]+)"/g)) asked.add(m[1]);
      for (const m of code(file).matchAll(/<T k="([a-zA-Z0-9_.]+)"/g)) asked.add(m[1]);
    }
    expect(asked.size).toBeGreaterThan(25);
    for (const key of asked) expect(key in EN || `${key}.one` in EN || `${key}.other` in EN, key).toBe(true);
  });

  it("that were here before are in all twenty-one catalogs, each in its own words", () => {
    const codes = LOCALES.map((l) => l.code);
    expect(codes).toHaveLength(21);
    for (const c of codes) {
      for (const key of ["study.florilegium.yours", "study.florilegium.inYours"]) {
        expect(catalog(c)[key]?.trim(), `${c} ${key}`).toBeTruthy();
        if (c !== "en") expect(catalog(c)[key], `${c} ${key}`).not.toBe(EN[key]);
      }
    }
  });
});
