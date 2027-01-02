import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { mondayFigures, mondayToday, quietFigures, quietToday, sundayFigures, sundayToday } from "@/lib/email/ownerSamples";
import { KIT_DARK } from "@/lib/email/theme";

import { briefEmail } from "../briefEmail";
import type { TodayPart } from "../briefToday";
import type { BriefFigures } from "../ownerBrief";

/**
 * The letter the owner's brief is drawn in (his note N53: "revamped owner email designs and content context"). What it
 * must keep, each held here: today first, and in it what needs him; the Hold for what goes out; a link only ever opens
 * the panel; what was not read is said, never 0 and never as nothing; money in the money chart's colors with its words
 * beside them; what a mail app cannot draw is not in it. The days are made up (lib/email/ownerSamples.ts).
 */

const LINKS = { admin: "https://purifyapp.net/admin" };
/** The letter with its no-break spaces read as spaces: they only keep a short last word beside the one before. */
const draw = (f: BriefFigures, t: TodayPart) => {
  const { subject, html } = briefEmail(f, t, LINKS);
  return { subject, html: html.replace(/\u00a0/g, " ") };
};
const day = (over: Partial<BriefFigures> = {}, today: Partial<TodayPart> = {}) => draw({ ...sundayFigures(), ...over }, { ...sundayToday(), ...today });
const week = (over: Partial<BriefFigures> = {}, today: Partial<TodayPart> = {}) => draw({ ...mondayFigures(), ...over }, { ...mondayToday(), ...today });
const quiet = () => draw(quietFigures(), quietToday());
const ALL = [day(), week(), quiet()];

/** What a reader of the letter reads, in order, piece by piece. */
const said = (html: string): string[] =>
  html
    .slice(html.indexOf("<body"))
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<[^>]+>/g, "\n")
    .replace(/&nbsp;/g, " ")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .split("\n")
    .map((t) => t.trim())
    .filter(Boolean);
/** Whether these stand one right after the other: a row's name, its line, what it comes to. */
const row = (html: string, ...pieces: string[]) => said(html).join("\n").includes(`\n${pieces.join("\n")}\n`);
const headings = (html: string) => [...html.matchAll(/<h[12][^>]*>([^<]+)<\/h[12]>/g)].map((m) => m[1]);

describe("the day", () => {
  it("opens with today: how many things need him, each named with what to do, then what goes out, then yesterday", () => {
    const { html } = day();
    expect(headings(html)).toEqual(["Sunday", "Needs you", "Goes out today", "Tomorrow", "Yesterday", "Money in", "Opened most", "Community", "Searched for and not found"]);
    expect(html).toContain(">January 3 · Six things need you</p>");
    expect(row(html, "Purify 2.1", "Store texts, then submit both builds")).toBe(true);
    expect(row(html, "The EIKON Box", "Open this month's drop · since Jan 1")).toBe(true);
    expect(row(html, "Order the boxes for February", "Today")).toBe(true);
    expect(row(html, "A refund request", "Waits for your decision")).toBe(true);
    expect(row(html, "A message", "Waits for your answer")).toBe(true);
    expect(row(html, "2 paid orders", "Not yet sent")).toBe(true);
  });

  it("makes each thing that needs him one link, to the page of the panel it is done on, with that page's own sign", () => {
    const { html } = day();
    for (const [name, tab] of [["Purify 2.1", "drop"], ["The EIKON Box", "eikon-box"], ["Order the boxes for February", "calendar"], ["A refund request", "orders"], ["A message", "messages"], ["2 paid orders", "orders"]]) {
      const link = [...html.matchAll(/<a href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)].find((m) => m[2].includes(`>${name}<`));
      expect(link?.[1], name).toBe(`${LINKS.admin}#tab=${tab}`);
      expect(link?.[2], name).toContain(`/email/row-${tab}.png"`);
    }
  });

  it("gives the Hold for what goes out, and says why where there is nothing to send", () => {
    const { html } = day();
    expect(row(html, "The Sunday email", "The week ahead: Synaxis of the Seventy Apostles", "Goes to readers at 12 noon, New York time", "Hold it")).toBe(true);
    expect(html).toMatch(new RegExp(`href="${LINKS.admin}#tab=calendar"[^>]*>Hold it</a>`));
    const none = day({}, { pieces: [{ ruleKey: "email-monthly:2026-12", name: "The monthly note", kind: "monthly", periodKey: "2026-11", subject: null, state: "nothing", at: null, why: "Nothing was added to the library since the last monthly note." }] });
    expect(row(none.html, "The monthly note", "Nothing to send today. Nothing was added to the library since the last monthly note.")).toBe(true);
    expect(none.html).not.toContain(">Hold it</a>");
  });

  it("says each way a piece can stand, and the one thing he can do about it", () => {
    const [piece] = sundayToday().pieces;
    const stands = (over: Partial<typeof piece>) => day({}, { pieces: [{ ...piece, ...over }] }).html;
    expect(stands({ state: "first look" })).toContain(">Hold it, or clear the look</a>");
    expect(stands({ state: "waits for your look" })).toContain(">Clear the look</a>");
    expect(row(stands({ state: "held", at: null }), "Held. It waits for you.", "Send it")).toBe(true);
    expect(row(stands({ state: "by hand", at: null, why: "sending by itself is off" }), "Ready for you to send by hand: sending by itself is off.", "Send it")).toBe(true);
    expect(stands({ state: "held", at: null })).toMatch(new RegExp(`href="${LINKS.admin}#tab=email"[^>]*>Send it</a>`));
    expect(row(stands({ state: "gone", at: null }), "Gone out")).toBe(true);
  });

  it("says each figure once, one to a row, and under them what they are held against", () => {
    const { html } = day();
    expect(row(html, "Visitors", "Down 7%", "140")).toBe(true);
    expect(row(html, "New accounts", "Up 67%", "5")).toBe(true);
    expect(row(html, "Plus members joined", "Up 50%", "3")).toBe(true);
    expect(row(html, "Began a free trial", "1")).toBe(true);
    expect(row(html, "Turned renewal off", "1", "Against the same day last week.")).toBe(true);
    // A figure that did not move has no row.
    expect(html).not.toContain(">Plans that ended<");
    const still = day({ plus: { joined: { now: 0, before: 0 }, trials: 0, renewalOff: 0, left: 0, cardFailed: 0, priorKept: true } });
    expect(still.html).toContain(">Against the same day last week. No change in Plus.</p>");
  });

  it("says how it went after a release, a box or a sale, before the figures", () => {
    const { html } = day({ context: [{ kind: "release", day: "2027-01-02", line: "Purify 2.1 opened on the website on Saturday." }] });
    const order = headings(html);
    expect(order.indexOf("How it went")).toBeGreaterThan(0);
    expect(order.indexOf("How it went")).toBeLessThan(order.indexOf("Yesterday"));
    expect(row(html, "Purify 2.1 opened on the website on Saturday")).toBe(true);
  });

  it("says nothing of tests, whatever it is handed", () => {
    expect(headings(day({ tests: mondayFigures().tests }).html)).not.toContain("Tests");
  });
});

describe("the week", () => {
  it("says every figure once, in what worked or in what did not, and under them what they are held against", () => {
    const { html } = week();
    expect(headings(html)).toEqual([
      "Your week", "Needs you", "Goes out today", "Worth your attention", "How it went", "What worked", "What did not", "Where the money came from",
      "Day by day", "Plus", "What sold Plus", "Opened most", "Tests", "Community", "Searched for and not found",
    ]);
    expect(html).toContain(">Dec 28 to Jan 3 · Three things need you</p>");
    expect(row(html, "What worked", "Plus members joined", "Up 57%", "11", "Money in", "Up 47%", "$411.89", "Visitors", "Up 15%", "1,038", "What did not", "Shop orders", "Down 25%", "9", "New accounts", "Down 12%", "30", "Against the week before.")).toBe(true);
  });

  it("gives three things worth his attention, each a link to its page, and does not say them again further down", () => {
    const { html } = week();
    for (const tab of ["community", "content", "health"]) expect(html).toMatch(new RegExp(`<a href="${LINKS.admin}#tab=${tab}"`));
    expect(row(html, "Ask a Priest", "2 questions have no answer yet")).toBe(true);
    expect(row(html, "Questions for a priest", "5")).toBe(true);
    expect(html).not.toContain("with no answer yet");
    expect(headings(html)).not.toContain("Errors");
  });

  it("draws a column for each day, a chart for each area, the best day alone in white", () => {
    const { html } = week();
    for (const title of ["Visitors: M 118", "New accounts: M 2", "Money in: M $5"]) expect(html).toContain(`role="img" aria-label="${title}`);
    expect(day().html).not.toMatch(/aria-label="(Visitors|New accounts): /);
    const charts = html.split('role="img" aria-label="').slice(1).filter((c) => /^(Visitors|New accounts|Money in): M /.test(c)).map((c) => c.slice(0, c.indexOf("</table></td></tr></table>")));
    expect(charts).toHaveLength(3);
    for (const c of charts) expect(c.match(/border-radius:4px 4px 0 0;background-color:#ffffff/g)).toHaveLength(1);
  });

  it("says each test's one answer, with where it stands, and nothing where no test runs", () => {
    expect(row(week().html, "Tests", "Which first page keeps more readers a second week?", "Too early to say. Its smallest version has 180 of the 400 devices it needs past their second week. Its last day is January 20, 2027.", "Wait")).toBe(true);
    expect(headings(week({ tests: [] }).html)).not.toContain("Tests");
    const unread = week({ tests: "not read" }).html;
    expect(headings(unread)).not.toContain("Tests");
    expect(row(unread, "The tests", "Not read")).toBe(true);
  });
});

describe("a quiet day", () => {
  it("is one short page: the two figures, one line for the rest, and the panel", () => {
    const { html, subject } = quiet();
    expect(subject).toBe("Thursday: a quiet day");
    expect(headings(html)).toEqual(["Friday", "Yesterday"]);
    expect(html).toContain(">January 8 · Nothing needs you</p>");
    expect(html).toContain("A quiet day: no orders, no change in Plus, nothing new in Community, and no errors.");
    expect(html).not.toContain("min-width:calc(");
  });
});

describe("what was not read", () => {
  it("is said as that, under its own heading, and never as 0", () => {
    const { html } = day({ plus: "not kept yet", errors: "not read", opened: "not read", misses: "not kept yet" });
    expect(headings(html)).toContain("Could not be read");
    expect(row(html, "Plus members", "Not kept yet")).toBe(true);
    expect(row(html, "Errors", "Not read")).toBe(true);
    expect(row(html, "What was opened", "Not read")).toBe(true);
    expect(row(html, "Searches that found nothing", "Not kept yet")).toBe(true);
    expect(said(html)).not.toContain("0");
    expect(html).not.toContain("no errors were reported");
  });

  it("never lets him think that nothing needs him, where that could not be read", () => {
    const blind = day({ waiting: { messages: null, refunds: null, toPost: null } }, { needs: [], boardError: "admin_tasks: timeout" });
    expect(blind.html).not.toContain("Nothing needs you");
    expect(blind.html).toContain(">January 3 · Not all could be read</p>");
    for (const name of ["Your board", "Refund requests", "Messages", "Orders to send"]) expect(row(blind.html, name, "Not read"), name).toBe(true);
    // The reason is the server's own and stays there.
    expect(blind.html).not.toContain("admin_tasks");
    // A day that would be quiet is not called that.
    const unsure = draw({ ...quietFigures(), waiting: { messages: null, refunds: 0, toPost: 0 } }, quietToday());
    expect(`${unsure.subject}${unsure.html}`).not.toMatch(/quiet day|Nothing needs you/);
  });
});

describe("money", () => {
  it("is one bar in the money chart's own colors, and every part of it in words beside its color", () => {
    for (const html of [day().html, week().html]) {
      for (const c of [KIT_DARK.shop, KIT_DARK.plus, KIT_DARK.box]) expect(html).toContain(`bgcolor="${c}"`);
    }
    const { html } = day();
    expect(row(html, "Money in", "$83.98", "Up 140%", "Shop, 2 orders", "$45.00", "Purify Plus", "$9.98", "EIKON Box", "$29.00", "Given back", "$5.00", "Kept")).toBe(true);
    expect(said(html)).toContain("$78.98");
    expect(html).toContain('aria-label="Money in by source: Shop, 2 orders $45.00, Purify Plus $9.98, EIKON Box $29.00"');
  });

  it("is not said twice on the weekly brief: what worked has the sum, and its parts follow", () => {
    const pieces = said(week().html);
    expect(pieces.filter((t) => t === "$411.89")).toHaveLength(1);
    expect(pieces).toContain("Where the money came from");
  });

  it("does not compare what was not kept, and says so", () => {
    const f = sundayFigures();
    if (typeof f.money === "string") throw new Error("the sample has money");
    const { html } = day({ money: { ...f.money, subs: "not kept yet", priorKept: false } });
    expect(row(html, "$83.98", "Shop, 2 orders")).toBe(true);
    expect(html).not.toContain(">Purify Plus<");
    expect(row(html, "Plus and the EIKON Box in money", "Not kept yet")).toBe(true);
  });
});

describe("the board message", () => {
  it("waits in Patch notes for his tap, with its words, and never posts itself", () => {
    const { html } = week();
    expect(row(html, "The board message", "A draft waits in Patch notes for your tap. It never posts itself.")).toBe(true);
    expect(html).toContain("The week of the Synaxis of the Seventy Apostles.");
    expect(html).toMatch(new RegExp(`href="${LINKS.admin}#tab=patch-notes"[^>]*>Open Patch notes</a>`));
  });
});

describe("the letter", () => {
  it("never holds, sends or changes anything from a link: every one only opens the panel, or the site", () => {
    for (const { html } of ALL) {
      const hrefs = [...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
      expect(hrefs.length).toBeGreaterThan(2);
      for (const h of hrefs) expect(h).toMatch(/^https:\/\/purifyapp\.net(\/admin(#tab=[a-z-]+)?)?\/?$/);
    }
  });

  it("has one full button, at its end", () => {
    for (const { html } of ALL) {
      expect(html.match(/font-weight:600;color:#101013/g)).toHaveLength(1);
      expect(html).toMatch(new RegExp(`<a href="${LINKS.admin}" [^>]*>Open the panel</a>`));
    }
  });

  it("is drawn for mail apps: no script, no SVG, no flex or grid, no gradient, no glow, no em dash, no capitals", () => {
    for (const { html, subject } of ALL) {
      expect(html).not.toMatch(/<script|<svg|<link|display:\s*(flex|grid)|gradient|box-shadow|text-shadow|position:|text-transform:uppercase/i);
      expect(`${subject}${html}`).not.toContain("—");
      for (const t of html.match(/<table[^>]*>/g) ?? []) expect(t).toMatch(/role="(presentation|img)"/);
      // Gmail cuts a letter off at 102 KB.
      expect(Buffer.byteLength(html)).toBeLessThan(100_000);
    }
  });

  it("stands in one column where a mail app counts no widths, and in two by a counted width where it does", () => {
    const { html } = day();
    const stacks = [...html.matchAll(/<div style="display:inline-block;vertical-align:top;([^"]*)"/g)].map((m) => m[1]);
    expect(stacks).toHaveLength(4);
    // The whole letter is as wide as one column there, and as two where widths are counted.
    expect(html).toContain('<div style="max-width:560px;max-width:calc(912px + 0px);margin:0 auto">');
    for (const s of stacks) expect(s).toBe("width:100%;width:calc(720000px - 100000%);min-width:calc(50% - 12px);max-width:100%");
  });

  it("names only pictures the website has, and leaves each name whole without them", () => {
    const sources = new Set(ALL.flatMap(({ html }) => [...html.matchAll(/<img src="([^"]+)"([^>]*)>/g)].map((m) => { expect(m[2]).toContain('alt=""'); return m[1]; })));
    expect(sources.size).toBeGreaterThan(8);
    for (const src of sources) {
      // A saint's picture carries the site's own address (lib/site.ts), which a test run does not have: its path is held.
      expect(src).toMatch(/^https:\/\/[a-z.]+\/.+\.(png|jpe?g)$/);
      expect(fs.existsSync(path.join(process.cwd(), "public", new URL(src).pathname)), src).toBe(true);
    }
  });

  it("escapes what readers wrote", () => {
    const { html } = day({ misses: { total: 1, top: [{ label: '<img src=x onerror="a">', count: 1 }] } });
    expect(html).not.toContain("<img src=x");
    expect(html).toContain("&lt;img src=x");
  });
});
