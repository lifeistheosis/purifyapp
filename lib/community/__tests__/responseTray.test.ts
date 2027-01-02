// Community's responses, as the owner picked them on r3-30 and r3-30b (note 80
// of build 86: "it moves the whole UI when you click on the guy with his
// hands up ... maybe change the widget photo"): the lit candle in the row in
// place of the praying figure, and one tap opening a tray over the row, drawn
// at the top of the page so nothing under the row moves. No figures on
// prayer: no count beside the candle and none in the tray. The arithmetic of
// where the tray stands is held in responses.test.ts; this holds the rest
// together: on the real page (./screen.ts), in the stylesheet and the
// catalogs. The walk measures the row and the next post on the built app
// (scripts/export-walk.mjs, 49).

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { Candle } from "@/components/ui/icons/Candle";
import roles from "@/lib/looks/roles.json";
import { luminance } from "@/lib/profile/cosmetics";
import { visibleBand } from "@/lib/ui/readingPlace";

import { TRAY_GAP, trayPlace } from "../responses";
import { aPost, aReply, card, en, replies, uuid, words } from "./drawn";
import { asked, community, freshServer, mine, server } from "./screen";
import { closePage, control, give, here, tap, type El } from "./standIn";

const root = join(__dirname, "..", "..", "..");
const read = (p: string) => readFileSync(join(root, p), "utf8").replace(/\r\n/g, "\n");
const buttons = read("components/community/ResponseButtons.tsx");
const css = read("components/community/feed/feed.css").replace(/\/\*[\s\S]*?\*\//g, "");

/** Every body of a rule whose selector list is exactly `selector`, together. */
function bodies(selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(`(^|[{};])\\s*${escaped}\\s*\\{([^}]*)\\}`, "g");
  return [...css.matchAll(re)].map((m) => m[2]).join("\n");
}

beforeEach(freshServer);
afterEach(closePage);

/** The first post's candle, and the tray, which is null while it is down. */
const candle = () => here.page.querySelector("[data-response-candle]")!;
const tray = () => here.doc.documentElement.querySelector("[data-response-tray]");
const three = () => tray()!.querySelectorAll("button");
const given = () => three().filter((b) => b.getAttribute("aria-pressed") === "true").map((b) => b.textContent);
const lit = (el: El) => el.getAttribute("class")!.split(" ").includes("text-ink");

describe("the row's mark", () => {
  it("is the lit candle, where the praying figure was, a size smaller under a reply", () => {
    expect(card(aPost())).toContain(renderToStaticMarkup(createElement(Candle, { size: 22 })));
    expect(replies({ replies: [aReply()] })).toContain(renderToStaticMarkup(createElement(Candle, { size: 19 })));
    expect(buttons).not.toMatch(/Orans/);
  });

  it("leaves the praying figure where it is used elsewhere", () => {
    // The prayer wall wore it too, until the wall went in 1.9; the computer's Prayers, until it drew the phone's parts in 2.0;
    // the search's doors, until each wore its own picture (N18); and Your rule's list, until it was made anew (N25).
    for (const file of ["components/prayers/mine/RememberedIn.tsx"]) {
      expect(read(file), file).toContain('import { Orans } from "@/components/ui/icons/Orans";');
    }
  });

  it("is drawn from Lampada's candle, on the app's 24 grid with its 1.6 stroke and round ends", () => {
    const candle = read("components/ui/icons/Candle.tsx");
    for (const part of ['viewBox="0 0 24 24"', "strokeWidth={1.6}", 'strokeLinecap="round"', 'strokeLinejoin="round"', 'aria-hidden="true"']) {
      expect(candle).toContain(part);
    }
    // One drawing: the candle takes Lampada's own paths, as the profile's candle frame does.
    expect(candle).toContain('import { LAMPADA_PATHS } from "./Lampada";');
    expect(candle).toContain("<path d={LAMPADA_PATHS.flame} fill=\"currentColor\" />");
    const used = [...candle.matchAll(/<path d=\{LAMPADA_PATHS\.(\w+)\}/g)].map((m) => m[1]);
    expect(used).toEqual(["flame", "wick", "taper", "ground"]);
    expect(read("components/ui/icons/Lampada.tsx")).toMatch(/export const LAMPADA_PATHS = \{\n  flame: "M12 2\.8 /);
  });

  it("lights once the reader has answered, and while its tray is open", async () => {
    server.posts = [aPost()];
    await community();
    expect(lit(candle())).toBe(false);
    await tap(candle());
    expect(lit(candle())).toBe(true);
    await tap(candle());
    expect(lit(candle())).toBe(false);
    await tap(candle());
    await tap(three()[0]);
    expect(tray()).toBeNull();
    expect(lit(candle())).toBe(true);
  });

  it("carries a label of its own in every language", () => {
    expect(buttons).toContain('t("community.respondCandle")');
    expect(buttons).not.toContain("community.respondClose");
  });
});

describe("the tray", () => {
  it("is drawn at the top of the page, fixed over the candle, never inside the post", async () => {
    // A post that waits is content-visibility: auto, which clips what spills out of it.
    server.posts = [aPost()];
    await community();
    candle().box = { left: 120, top: 500, width: 44, height: 44 };
    await tap(candle());
    expect(tray()!.parentNode).toBe(here.doc.body);
    expect(bodies(".community-tray")).toMatch(/position:\s*fixed;/);
    // Placed from the candle and its own size, and not seen before it is.
    const place = trayPlace(candle().box, tray()!.box, { width: here.doc.documentElement.box.width, ...visibleBand() }, TRAY_GAP.post);
    expect(tray()!.style).toMatchObject({ left: `${place.left}px`, top: `${place.top}px`, "--caret": `${place.caret}px` });
    expect(buttons).toMatch(/useLayoutEffect\(\(\) => \{\s*if \(!tray \|\| tray\.place\) return;/);
    expect(buttons).toContain('!place && "invisible"');
  });

  it("closes on a choice, a tap anywhere else, Escape and a scroll", async () => {
    server.posts = [aPost()];
    await community();
    const ways: [string, () => unknown][] = [
      ["a choice", () => tap(three()[1])],
      ["a tap on the candle", () => tap(candle())],
      ["a tap anywhere else", () => tap(here.doc.body)],
      ["Escape", () => give(here.doc.body, "keydown", { key: "Escape" })],
      ["a scroll", () => here.win.dispatchEvent(new Event("scroll"))],
    ];
    for (const [way, close] of ways) {
      await tap(candle());
      expect(tray(), way).not.toBeNull();
      await close();
      await expect.poll(tray, { message: way }).toBeNull();
    }
  });

  it("is put away by the tap beside it, and the post under the finger does not open", async () => {
    server.posts = [aPost(), aPost({ id: uuid(2) })];
    const page = await community();
    await tap(candle());
    await tap(page.querySelectorAll(".post-open")[1]);
    expect(tray()).toBeNull();
    expect(here.win.location.search).toBe("");
  });

  it("offers the three, each a toggle, the reader's own marked", async () => {
    server.posts = [aPost()];
    server.mine = mine({ responses: { posts: { [uuid(1)]: ["praying"] }, replies: {} } });
    await community();
    await tap(candle());
    expect(three().map((b) => b.textContent)).toEqual(["amen", "praying", "glory"].map((k) => en[`community.respond.${k}`]));
    expect(given()).toEqual(["Praying"]);
    // All three may be given, each once, and taken back.
    await tap(control("Glory to God", tray()!));
    await tap(candle());
    expect(given()).toEqual(["Praying", "Glory to God"]);
    await tap(control("Praying", tray()!));
    await tap(candle());
    expect(given()).toEqual(["Glory to God"]);
    expect(asked("POST /api/community/responses")).toHaveLength(2);
  });

  it("takes a keyboard in, and gives it back to the candle", async () => {
    server.posts = [aPost()];
    await community();
    await tap(candle(), { detail: 0 });
    expect(here.doc.activeElement).toBe(three()[0]);
    give(here.doc.activeElement!, "keydown", { key: "Escape" });
    expect(here.doc.activeElement).toBe(candle());
  });

  it("draws no figure: no count beside the candle, none in the tray", async () => {
    // The totals still come from the server and are kept; nothing draws them. The like is not prayer, and keeps its count.
    const counts = { amen_count: 731, praying_count: 732, glory_count: 733, like_count: 734 };
    expect(words(card(aPost(counts))).match(/73\d/g)).toEqual(["734"]);
    expect(words(replies({ replies: [aReply(counts)] })).match(/73\d/g)).toEqual(["734"]);
    server.posts = [aPost(counts)];
    await community();
    await tap(candle());
    expect(tray()!.textContent).not.toMatch(/\d/);
  });

  it("is measured on the built app: the row and the next post, before and after the tap", () => {
    const walk = read("scripts/export-walk.mjs");
    const at = walk.indexOf("await section(49,");
    expect(at).toBeGreaterThan(-1);
    const own = walk.slice(at);
    expect(own).toContain("must(moved(before, during) < 0.5,");
    expect(own).toContain("must(moved(choosing, answered) < 0.5");
    expect(own).toContain('const spot = placed(small, 9);');
  });

  it("is read on the walk once nothing in it moves, never at a set time", () => {
    // Build 87's walk read the words 450ms after a switch to Light and to True
    // black while they were still easing (.tap-press, 200ms, held pending in
    // the headless browser for some 400ms more), reported as oklab(), which
    // the reader could not read, and scored the words 0 to 1.
    const own = read("scripts/export-walk.mjs").slice(read("scripts/export-walk.mjs").indexOf("await section(49,"));
    expect(own).toContain('tray.hasAttribute("data-placed") && tray.getAnimations({ subtree: true }).length === 0');
    expect(own).toContain("const rested = await settled(page);");
    // Every tap that opens the tray waits for it to stand still before it is read.
    expect(own).not.toMatch(/await tap\(candle\(page(, "reply")?\)\);\s*await page\.waitForTimeout\(/);
    // A colour in Oklab is read, and one that cannot be read is named, not scored 0.
    expect(own).toContain("m = /^okl(ab|ch)\\(([^)]+)\\)$/.exec(s ?? \"\");");
    expect(own).toMatch(/\.some\(\(v\) => !Number\.isFinite\(v\)\)\) return NaN;/);
  });

  it("has its caret a size smaller over a reply, as the candle there is", async () => {
    server.posts = [aPost({ reply_count: 1 })];
    server.replies = { [uuid(1)]: [aReply()] };
    const page = await community(`/community/?post=${uuid(1)}`);
    await tap(page.querySelector('[data-response-candle="reply"]'));
    expect(tray()!.dataset.responseTray).toBe("reply");
    expect(bodies('.community-tray[data-response-tray="reply"]')).toMatch(/--tray-caret:\s*11px;/);
    expect(bodies(".community-tray")).toMatch(/--tray-caret:\s*13px;/);
  });

  it("gives each of the three 44px to the finger", () => {
    for (const way of ["width", "height"]) expect(bodies(".community-tray-choice")).toMatch(new RegExp(`min-${way}:\\s*44px;`));
  });
});

describe("the tray's look", () => {
  it("stands whole in the feed's own sheet, one card in every look", () => {
    expect(bodies(".community-tray")).not.toBe("");
    // No look draws a tray of its own, there or in the app's sheets.
    for (const sheet of [css, read("app/globals.css"), read("app/pieces.css")]) expect(sheet).not.toMatch(/html\[data-[^{]*\.community-tray/);
    expect(read("app/globals.css")).not.toContain(".community-tray");
  });

  it("is a raised surface on the page's own ground, with its caret on the candle", () => {
    const tray = bodies(".community-tray");
    expect(tray).toMatch(/background:\s*var\(--card\);/);
    expect(tray).toMatch(/border:\s*1px solid var\(--line\);/);
    expect(tray).toMatch(/box-shadow:\s*var\(--shadow-float\);/);
    const caret = bodies(".community-tray::after");
    expect(caret).toMatch(/left:\s*calc\(var\(--caret, 50%\) - var\(--tray-caret\) \/ 2 - 1px\);/);
    expect(caret).toMatch(/transform:\s*rotate\(45deg\);/);
    // Its face is the tray's own ground where the two join.
    expect(caret).toMatch(/background:\s*var\(--card\);/);
    // Under the row, it points up.
    expect(bodies(".community-tray[data-below]::after")).toMatch(/top:\s*calc\(var\(--tray-caret\) \/ -2\);\s*bottom:\s*auto;/);
  });

  it("rises out of the candle with the house ease, and with motion off is simply there", () => {
    expect(css).toMatch(/@keyframes community-tray-in \{\s*from \{\s*opacity: 0;\s*transform: translateY\(var\(--tray-rise\)\) scale\(0\.94\);\s*\}\s*\}/);
    expect(bodies(".community-tray[data-placed]")).toMatch(/animation:\s*community-tray-in 180ms var\(--ease-house\) backwards;/);
    expect(bodies(':where([data-motion="reduce"]) .community-tray[data-placed]')).toMatch(/animation:\s*none;/);
  });

  it("is a flat card with the look's line, with no glow", () => {
    expect(bodies(".community-tray")).not.toMatch(/linear-gradient|feTurbulence/);
  });

  // The words on the tray, worked out on each look from its own colors: a word at 15px needs 4.5 to 1, the three at rest
  // on the tray's card and the reader's own on what fills it.
  const role = (selector: string, what: string) => new RegExp(`(?:^|[\\s;])${what}:\\s*var\\(--([a-z]+)\\);`).exec(bodies(selector))?.[1] ?? "";
  const GIVEN = '.community-tray-choice[aria-pressed="true"]';
  const pairs = [
    ["at rest", role(".community-tray-choice", "color"), role(".community-tray", "background")],
    ["given", role(GIVEN, "color"), role(GIVEN, "background")],
  ];

  it.each(Object.entries(roles) as [string, Record<string, string>][])("reads on %s", (_, look) => {
    for (const [what, word, ground] of pairs) {
      const [light, dark] = [luminance(look[word]), luminance(look[ground])].sort((x, y) => y - x);
      expect((light + 0.05) / (dark + 0.05), what).toBeGreaterThanOrEqual(4.5);
    }
    // What is given stands out from the card the others are on.
    expect(look[pairs[1][2]]).not.toBe(look[pairs[0][2]]);
  });
});
