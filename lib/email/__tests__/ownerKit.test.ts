import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { daysRow, door, fact, group, halves, moneyRow, notice, ownAssets, ownLetter, part, stacks, wordsCard, type Part, type Sign } from "../ownerKit";
import { KIT_DARK, OWNER_DARK, SANS } from "../theme";

/** The pieces his own emails are made of (../ownerKit.ts): what holds whatever they are given. */

const a = ownAssets("https://purifyapp.net");
const SIGNS: Sign[] = ["drop", "eikon-box", "calendar", "orders", "messages", "email", "patch-notes", "community", "content", "shop", "health", "onboarding", "subscriptions", "prayer", "saint", "book"];
const of = (tall: number): Part => ({ html: String(tall), tall });

describe("the pieces of his emails", () => {
  it("has every sign as a picture the website carries, with a clear ground, and none on a plate", () => {
    for (const s of [...SIGNS, "chevron"] as const) {
      const file = path.join(process.cwd(), `public/email/row-${s}.png`);
      expect(fs.existsSync(file), s).toBe(true);
      // Byte 25 of a PNG is its kind: 6 is color with a clear ground (4, grey with one).
      expect([4, 6], s).toContain(fs.readFileSync(file)[25]);
    }
  });

  it("writes one typeface and only the colors of his emails, and money's three", () => {
    const html = [
      door(a, { sign: "drop", name: "n", line: "l", href: "https://purifyapp.net/admin" }).html,
      fact(a, { lead: { sign: "prayer" }, name: "n", line: "l", value: "1", big: true }).html,
      notice(a, { sign: "email", name: "n", lines: ["l"], quote: "q", action: { text: "t", href: "https://purifyapp.net/admin" } }).html,
      moneyRow(a, { total: { amount: "$1.00", line: "Up 1%" }, parts: [{ slot: "shop", name: "Shop", amount: "$1.00", cents: 100 }, { slot: "plus", name: "Plus", amount: "$1.00", cents: 100 }], back: "$1.00", kept: { amount: "$1.00", line: "l" } }).html,
      wordsCard("w").html,
    ].join("");
    const fonts = new Set([...html.matchAll(/font-family:([^;"]+);/g)].map((m) => m[1]));
    expect([...fonts]).toEqual([SANS]);
    const may = new Set<string>([...Object.values(OWNER_DARK), KIT_DARK.shop, KIT_DARK.plus, KIT_DARK.box]);
    for (const c of html.match(/#[0-9a-f]{6}\b/gi) ?? []) expect(may.has(c.toLowerCase()), c).toBe(true);
    for (const w of html.match(/font-weight:(\d+)/g) ?? []) expect(["font-weight:400", "font-weight:600"]).toContain(w);
  });

  it("gives a finger a row of 52 and a button of 44 at the least", () => {
    const high = (style: string, lines: number[]) => Number(/padding:(\d+)px/.exec(style)?.[1]) * 2 + lines.reduce((x, y) => x + y, 0);
    const one = /style="([^"]*)"/.exec(door(a, { name: "n", href: "#" }).html)![1];
    expect(high(one, [22])).toBeGreaterThanOrEqual(52);
    const two = /style="([^"]*)"/.exec(door(a, { name: "n", line: "l", href: "#" }).html)![1];
    expect(high(two, [22, 20])).toBeGreaterThanOrEqual(52);
    const press = /<a href="#" style="([^"]*)">t<\/a>/.exec(notice(a, { sign: "email", name: "n", lines: [], action: { text: "t", href: "#" } }).html)![1];
    expect(high(press, [Number(/line-height:(\d+)px/.exec(press)![1])])).toBeGreaterThanOrEqual(44);
  });

  it("keeps one edge for the names of a list, whether a row wears a picture or a sign", () => {
    const sign = fact(a, { lead: { sign: "prayer" }, name: "Morning prayers", value: "38 readers" });
    const face = fact(a, { lead: { picture: "https://purifyapp.net/saints/icons/basil-the-great.jpg" }, name: "St. Basil the Great", value: "22 readers" });
    expect(sign.start).toBe(face.start);
    for (const r of [sign, face]) expect(r.html).toContain("<div style=\"width:44px;height:44px;");
    // The line over a row begins where its words do.
    expect(group([sign, face]).html).toContain(`margin:0 0 0 ${face.start}px`);
  });

  it("parts a list where the two stacks stand nearest to one height, and keeps its order", () => {
    const cut = (...tall: number[]) => halves(tall.map(of)).map((l) => l.map((x) => x.tall));
    expect(cut(400, 200, 100, 350, 340)).toEqual([[400, 200, 100], [350, 340]]);
    expect(cut(100, 400)).toEqual([[100], [400]]);
    expect(cut(500, 100, 100)).toEqual([[500], [100, 100]]);
    expect(cut(300)).toEqual([[300], []]);
  });

  it("puts a band of one part in one column, and nothing for a band of none", () => {
    expect(stacks([[], [of(10)]])).toBe("10");
    expect(stacks([[of(1), of(2)]]).match(/display:inline-block;vertical-align:top/g)).toHaveLength(2);
  });

  it("lets a word with no end break, so that what a reader wrote never widens the letter, and keeps a day's number whole", () => {
    const html = ownLetter({ title: "t", preheader: "p", kind: "k", heading: "h", body: wordsCard("x".repeat(200)).html, foot: { change: null }, site: "https://purifyapp.net", assets: a });
    const outer = /<body[\s\S]*?<table[^>]*><tr><td style="([^"]*)"/.exec(html)![1];
    expect(outer).toContain("word-break:break-word");
    const chart = daysRow({ title: "Visitors", days: ["M", "T"], values: [1204, 3] }).html;
    expect(chart).toMatch(/white-space:nowrap;[^"]*">1,204<\/div>/);
  });

  it("keeps a short last word beside the one before, in a line long enough to turn", () => {
    expect(door(a, { name: "n", line: "2 questions have no answer yet", href: "#" }).html).toContain(">2 questions have no answer\u00a0yet<");
    expect(door(a, { name: "n", line: "Not yet sent", href: "#" }).html).toContain(">Not yet sent<");
    expect(door(a, { name: "Order the boxes for February", href: "#" }).html).toContain(">Order the boxes for\u00a0February<");
    // A long word goes to the next line alone: beside another it would not fit a narrow phone.
    expect(fact(a, { name: "St. Nicholas the Wonderworker", value: "17 readers" }).html).toContain(">St. Nicholas the Wonderworker<");
  });

  it("escapes every word it is given", () => {
    const bad = '<b onclick="x">';
    const html = [
      door(a, { sign: "drop", name: bad, line: bad, href: "#" }).html,
      fact(a, { name: bad, line: bad, value: bad }).html,
      notice(a, { sign: "email", name: bad, lines: [bad], quote: bad, action: { text: bad, href: "#" } }).html,
      wordsCard(bad).html,
      part({ heading: bad, line: bad, cards: [], after: bad }).html,
    ].join("");
    expect(html).not.toContain("<b ");
  });
});
