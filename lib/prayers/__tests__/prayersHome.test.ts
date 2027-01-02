import fs from "node:fs";
import path from "node:path";

import { createElement as h, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { MessagesProvider } from "@/components/i18n/MessagesProvider";
import { PrayersHome } from "@/components/prayers/home/PrayersHome";
import { getMessages, tn } from "@/lib/i18n";
import { LOCALES } from "@/lib/i18n/locales";
import { prayerBook } from "@/lib/prayers/book";
import { TRIP } from "@/lib/prayers/trip";
import { WAYS } from "@/lib/prayers/ways";
import { placeForPath, turnFor } from "@/lib/search/places";
import { waitingParts } from "../../../scripts/lib/waiting-words.mjs";

/**
 * Prayers, drawn from the start (2.1, N25, Ven's word with Android 122 in his hand: "prayer section for redesigns and
 * revamp in design", and "i want a full redesign"). What he saw there: words across Christ's face, the Evening prayers
 * twice, four kinds of card, and a description cut off. Each of the four is held here on the page as it is drawn; the
 * three icons are trip.test.ts, and what stands in the book book.test.ts.
 */

const ROOT = process.cwd();
const read = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8");
const CSS = read("components/prayers/home/prayers-home.css");
const PAGE = read("app/(app)/prayers/page.tsx");

const en = getMessages("en");
type ProviderProps = Parameters<typeof MessagesProvider>[0];
const draw = (node: ReactNode, locale = "en") => renderToStaticMarkup(h(MessagesProvider, { locale, messages: getMessages(locale as "en") } as ProviderProps, node));
const html = draw(h(PrayersHome));
/** The words a piece of markup says, as they are read. */
const says = (piece: string) => piece.replace(/<[^>]+>/g, " ").replace(/&#x27;/g, "'").replace(/\s+/g, " ").trim();
const links = [...html.matchAll(/<a ([^>]*)>([\s\S]*?)<\/a>/g)].map((m) => ({ tag: m[1], inside: m[2], href: /href="([^"]+)"/.exec(m[1])![1], kind: /class="([^"]+)"/.exec(m[1])![1] }));

describe("the page", () => {
  it("is the day's three, your rule, the four ways and the book, in that order, each under one name", () => {
    const order = ["ui.prayWithoutCeasing", "today.prayNow.morningFallback", "prayers.mine.title", "prayers.waysToPray", "ui.learnToPray", "prayers.bookTitle"].map((k) => html.indexOf(`>${en[k]}<`));
    expect(order.every((at) => at > 0)).toBe(true);
    expect(order).toEqual([...order].sort((a, b) => a - b));
    expect(html.match(/<h1\b/g)).toHaveLength(1);
    for (const g of prayerBook()) expect(html, g.id).toContain(`>${en[g.nameKey]}</h3>`);
  });

  it("offers each prayer once: one link for each address, but for the lit prayer's icon over its Begin", () => {
    const count = new Map<string, number>();
    for (const { href } of links) count.set(href, (count.get(href) ?? 0) + 1);
    expect([...count].filter(([, n]) => n > 1)).toEqual([]);
    // The icon opens the prayer's page, and Begin its screen.
    for (const { id } of TRIP) expect([count.get(`/prayers/${id}`), count.get(`/prayers/${id}#begin`)], id).toEqual([1, 1]);
    expect(links).toHaveLength(3 * 2 + 1 + WAYS.length + prayerBook().flatMap((g) => g.rows).length);
  });

  it("has no word on any picture, Christ's face first of all", () => {
    for (const { href, inside } of links) {
      if (!inside.includes("<img")) continue;
      // What holds a picture holds nothing else that is read.
      for (const [holder] of inside.matchAll(/<span [^>]*class="ph-way-pic"[^>]*>[\s\S]*?<\/span>(?=<)/g)) expect(says(holder), href).toBe("");
    }
    expect(CSS).not.toMatch(/gradient|text-shadow/);
    // The words of a way stand under its picture, in the page's own flow.
    expect(/\.ph-way-words \{([^}]*)\}/.exec(CSS)![1]).not.toContain("position");
    expect(/\.ph-way-pic \{([^}]*)\}/.exec(CSS)![1]).toContain("position: relative");
  });

  it("has one kind of card, and in it one kind of row: an icon, a name, a quiet line", () => {
    for (const row of prayerBook().flatMap((g) => g.rows)) {
      const { kind, inside } = links.find((l) => l.href === row.href)!;
      expect(kind, row.id).toBe("ui-row relative");
      expect(inside, row.id).toContain(`src="${row.plate}"`);
      expect(says(inside), row.id).toContain(en[row.titleKey]);
      expect(/<small>([\s\S]*)<\/small>/.exec(inside)?.[1].length, row.id).toBeGreaterThan(0);
    }
    for (const way of WAYS) {
      const { kind, inside } = links.find((l) => l.href === way.href)!;
      expect(kind, way.id).toBe("ui-card press-card ph-way");
      const line = way.count ? tn(en, "en", way.lineKey, way.count) : en[way.lineKey];
      expect(says(inside), way.id).toContain(`${en[way.nameKey]}`);
      expect(says(inside), way.id).toContain(line);
    }
    expect(links.find((l) => l.href === "/prayers/personal")!.kind).toBe("ui-card ui-row press-card");
  });

  it("cuts nothing off: no line is held to a height, and none ends in dots", () => {
    const source = ["components/prayers/home/PrayersHome.tsx", "components/prayers/home/Trip.tsx"].map(read).join("\n");
    expect(source).not.toMatch(/line-clamp|truncate|text-ellipsis/);
    expect(CSS).not.toMatch(/line-clamp|ellipsis|[^(]max-height/);
  });

  it("gives the English of the prayers to choose where they are chosen, to a reader in English alone", () => {
    expect(html).toContain(`>${en["settings.prayerEnglishTraditional"]}</button>`);
    expect(draw(h(PrayersHome), "el")).not.toContain("ui-choice");
  });
});

describe("where the page stands", () => {
  it("wears the one top bar in the apps and its own name on the website, never both", () => {
    expect(PAGE).toContain('<MobileHeader titleKey="nav.prayers" info="prayers" quietPlus />');
    expect(CSS).toMatch(/html:not\(\.is-native\) \.ph-page > \[data-tab-topbar\],\s*html\.is-native \.ph-title \{\s*display: none;\s*\}/);
    // One search: the bar's glass on a phone, the field beside the book on a computer.
    expect(turnFor(placeForPath("/prayers/")).door).toBe("prayers");
    expect(CSS).toMatch(/\.ph-book-head > \.ph-search \{\s*display: none;/);
  });

  it("is one page for a phone, a tablet and a computer, measured by its own width", () => {
    expect(CSS).toContain("container: ph / inline-size;");
    for (const width of [560, 660, 960]) expect(CSS).toContain(`@container ph (min-width: ${width}px)`);
    // An iPhone on iOS 15 cannot measure a part of a page: its three are measured by the screen, before the better way is asked.
    expect(CSS.indexOf("--u: max(var(--floor), min((100vw")).toBeLessThan(CSS.indexOf("@supports (width: 1cqi)"));
    expect(CSS).toMatch(/--u: max\(var\(--floor\), min\(\(100vw - 42\.5px\) \/ 391, \(100vh - var\(--bars\) - var\(--round\) - var\(--more\)\) \/ 336, 1\.15px\)\);/);
  });

  it("keeps Begin on the first screen: between the bars as they are, in a phone's larger letters, and with the phone on its side", () => {
    // The icons have what the bars and the words leave. Until January 2 one number stood for all of that (420px), and on a
    // phone of 360 by 640 the tab bar lay over Begin (the check of Android 127).
    expect(CSS).toContain("--bars: (3.85rem + var(--inset-top) + var(--tab-bar-h) + var(--inset-bottom));");
    // The larger the letters, the more of the height is the words' and the less the icons'; and a title grows half as fast.
    expect(CSS).toContain("--more: ((var(--letters, 1) - 1) * 180px);");
    expect(CSS.match(/- var\(--bars\) - var\(--round\) - var\(--more\)/g)).toHaveLength(2);
    expect(CSS).toMatch(/\.ph \.ph-name \{\s*font-size: calc\(28px \* \(0\.5 \+ 0\.5 \/ var\(--letters, 1\)\)\);/);
    // A small old phone: the icons lead, and the verse stands under the three.
    const small = CSS.slice(CSS.indexOf("@media (min-height: 480.02px) and (max-height: 660px)"));
    expect(small).toMatch(/^@media[^{]*\{\s*html\.is-native \.ph-open \{\s*--round: 181px;/);
    expect(small).toMatch(/html\.is-native \.ph-head \{\s*order: 1;/);
    const low = CSS.slice(CSS.indexOf("@media (max-height: 480px)"));
    expect(low).toContain("grid-template-rows: auto auto 1fr;");
    expect(low).toMatch(/\.ph-says,\s*\.ph-begin,\s*\.ph-rule \{/);
  });

  it("says nothing of the clock on the server, and lights the hour's prayer before the first paint on the website alone", () => {
    expect(PAGE).toContain("paint={IS_STATIC_EXPORT ? undefined : <script nonce={nonce} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: TRIP_PAINT }} />}");
    expect(html).not.toContain("data-now");
    expect(html).not.toContain("<script");
  });

  it("waits in its own shape: the outline stands on the page's own grid", () => {
    const waiting = read("app/(app)/prayers/loading.tsx");
    for (const part of ['"@/components/prayers/home/prayers-home.css"', 'className="ph-stage"', 'className="ph-says"', 'className="ph-ways"', '<OwnOutline at="/prayers">']) expect(waiting, part).toContain(part);
  });
});

describe("what it opens", () => {
  it("sends the icon of a prayer into the head of its page", () => {
    for (const { id, src } of TRIP) expect(html).toMatch(new RegExp(`<img src="${src.replace(/\./g, "\\.")}"[^>]*data-carry="prayer:${id}"/>`));
    // And out of the prayer book's rows, each to its own page.
    for (const row of prayerBook().flatMap((g) => g.rows)) expect(html, row.id).toContain(`data-carry="prayer:${row.id}"`);
    expect(read("components/prayers/service/ServiceHeader.tsx")).toContain('<StageIcon icon={icon} data-prayer-head-picture="" data-carry-into="" />');
    for (const way of WAYS) expect(html).toContain(`data-carry="${way.picture}"`);
  });

  it("leads to the names a reader carries, on a page of their own", () => {
    expect(prayerBook().flatMap((g) => g.rows).find((r) => r.id === "names")!.href).toBe("/prayers/names");
    expect(read("components/prayers/Diptychs.tsx")).toContain('<StageIcon icon={headIcon("names")} data-carry-into="" />');
  });
});

describe("every word on the page", () => {
  it("is in all 21 languages, or waits for its translation by name", () => {
    const keys = [
      "nav.prayers", "ui.prayWithoutCeasing", "ui.1Thessalonians517", "prayers.mine.title", "prayersNew.ruleLine", "prayers.waysToPray", "prayers.bookTitle", "search.open",
      "prayers.timeline.now", "today.minRead", "shop.prayedToday", "prayers.prayAgain", "today.prayNow.begin", "prayers.mine.morningTitle", "prayers.mine.eveningTitle",
      ...TRIP.flatMap((p) => [`prayers.timeline.part.${p.id}`]),
      "today.prayNow.morningFallback", "prayers.rule.midday.title", "today.prayNow.eveningFallback",
      ...WAYS.flatMap((w) => [w.nameKey, w.count ? `${w.lineKey}.other` : w.lineKey]),
      ...prayerBook().flatMap((g) => [g.nameKey, ...g.rows.flatMap((r) => [r.titleKey, ...(r.lineKey ? [r.lineKey] : [])])]),
    ];
    const waits = waitingParts();
    const late = (key: string) => waits.some((part: string) => key.startsWith(`${part}.`));
    expect(LOCALES).toHaveLength(21);
    for (const { code: lang } of LOCALES) {
      const words = JSON.parse(read(`lib/i18n/messages/${lang}.json`)) as Record<string, string>;
      for (const key of keys) if (lang === "en" || !late(key)) expect(words[key]?.trim(), `${lang} ${key}`).toBeTruthy();
    }
  });
});
