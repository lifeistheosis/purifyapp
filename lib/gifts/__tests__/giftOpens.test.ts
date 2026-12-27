// Where a gift's box opens. What would go wrong if this broke: a reader the team gave Plus opens Purify each day,
// prays on Today and closes it, and is never told (as it was until 2026-12-26: walked in the built app, the box asked
// for nothing on Today and opened at the first tap on another page); or the box stands over the welcome questions, a
// tour, a prayer or a payment; or it opens on days they were never given.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { TiedBox } from "@/components/gifts/TiedBox";
import { welcomeMayOpenOn } from "@/lib/community/clergyNews";
import { PITCH } from "@/lib/gifts/cord";
import { closedPose, cord, UNTIE_MS, type BoxPhase } from "@/lib/gifts/opening";
import { getMessages } from "@/lib/i18n";
import { LOCALES } from "@/lib/i18n/locales";

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");
const bridge = read("components/gifts/GiftBridge.tsx");

describe("a gift's box", () => {
  it("is asked for on every page, Today too: it stands in the frame round them all", () => {
    expect(read("components/layout/RootFrame.tsx")).toContain("<GiftBridge />");
    expect(read("components/layout/AppFrame.tsx")).not.toContain("GiftBridge");
  });

  it("may open on Today, on both of its addresses, and on the page the letter leads to", () => {
    for (const page of ["/", "/prayers/today", "/account/profile", "/bible/john/1"]) expect(welcomeMayOpenOn(page), page).toBe(true);
  });

  it("never opens over a prayer, a sign-in, a payment or the team's pages", () => {
    for (const page of ["/prayers/morning", "/signin", "/premium", "/shop/checkout", "/admin"]) expect(welcomeMayOpenOn(page), page).toBe(false);
    expect(bridge).toContain("const here = welcomeMayOpenOn(pathname) && ");
  });

  it("stays off a friend's printed card, whose own box opens there: two came up within half a second", () => {
    const rule = new RegExp(bridge.match(/const here = welcomeMayOpenOn\(pathname\) && !\/(.+)\/\.test\(pathname\);/)![1]);
    expect(["/gift/card", "/gift/card/", "/gift", "/gift/cards", "/"].map((p) => rule.test(p))).toEqual([true, true, false, false, false]);
  });

  it("waits for the welcome questions and the tour, and for whatever else is on the screen", () => {
    for (const looks of ["!isOnboarded()", "readResumeStage() !== null", 'getTourState().phase !== "idle"', "isOverlayOpen()", "isRouteExiting()", "launchCoverUp()", "document.querySelector(`${OVER_THE_PAGE}, ${OPEN_MENU}`) !== null"])
      expect(bridge, looks).toContain(looks);
    // The questions are asked at home alone. A reader who comes from the letter to a browser that never asked them is not kept waiting.
    expect(bridge).toContain("home && (!isOnboarded() || readResumeStage() !== null)");
  });

  it("has the other windows wait for it, and takes no page down with it", () => {
    expect(bridge).toContain("setOverlayOpen(true);");
    expect(bridge).toContain("return () => setOverlayOpen(false);");
    expect(bridge).toContain("<ClientErrorBoundary fallback={null} onError={done}>");
    expect(bridge).toContain("partIsHere(loadBox)");
  });
});

/** The box as it stands closed, from the app's own component. */
const card = { w: 326, h: 391.2 };
const drawn = (phase: BoxPhase) => renderToStaticMarkup(createElement(TiedBox, { card, pose: closedPose(card, { w: 300, h: 300 }), phase }, "the card's words"));

describe("the box itself", () => {
  // Until 2.1 it was a reliquary with the Cross on its front, and the Cross pressed in the wax seal that broke as it
  // opened. A reliquary holds relics, and a subscription does not come out of one.
  it("is a plain box: no Cross stands on it, and its cord goes round it once, since two would cross on the lid", () => {
    const box = drawn("sealed");
    expect(box.match(/giftbox-cord-wall/g)).toHaveLength(1);
    expect(box.match(/giftbox-half giftbox-half-(back|front)/g)).toHaveLength(2);
    expect(box).not.toMatch(/<line|<rect[^>]*(?!height="100%")\bheight="\d/);
    expect(read("components/gifts/TiedBox.tsx") + read("components/gifts/GiftBox.tsx")).not.toMatch(/[Rr]eliquary"|icons\/Cross|OrthodoxCross/);
  });

  it("draws only what can be seen: no cord once it is off, no lid once it is gone", () => {
    expect(drawn("untied")).toContain("giftbox-knot");
    expect(drawn("lifting")).not.toMatch(/giftbox-(knot|bow|half|cord)/);
    expect(drawn("lifting")).toContain("giftbox-lid-top");
    expect(drawn("open")).not.toContain("giftbox-lid");
  });

  it("has its cord wholly off a frame before the lid may move, one piece going on from another", () => {
    const css = read("app/globals.css");
    const runs = (piece: string, name = "giftbox-off") => {
      const rule = css.slice(css.indexOf(`.giftbox[data-phase="untied"] ${piece} {`)).split("}")[0];
      const [, takes, from] = rule.match(new RegExp(`${name} (\\d+)ms (\\d+)ms`))!.map(Number);
      return { from, to: from + takes, how: rule.match(new RegExp(`${name} [^;,]*(cubic-bezier\\([^)]*\\))`))?.[1] };
    };
    const [end, run, skirt, wall] = [runs(".giftbox-half b svg", "giftbox-runs-back"), runs(".giftbox-half .giftbox-run"), runs(".giftbox-cord-skirt svg"), runs(".giftbox-cord-wall svg")];
    // The bow's end and the run it belongs to are one cord: they set out together and go equally fast.
    expect(end).toEqual(run);
    expect(run.how).toBeTruthy();
    expect([skirt.from, wall.from]).toEqual([run.to, skirt.to]);
    // Cut off where it stood, its last piece went out like a lamp (seen in the film, frame by frame, 2026-12-26).
    expect(wall.to).toBeLessThanOrEqual(UNTIE_MS - 17);
  });

  it("draws enough cord for the bow's ends to run back into, whatever the size of its card", () => {
    for (const card of [{ w: 256, h: 307 }, { w: 326, h: 391.2 }, { w: 380, h: 760 }]) {
      const box = renderToStaticMarkup(createElement(TiedBox, { card, pose: closedPose(card, { w: 300, h: 300 }) }));
      const half = cord(card).lid.h / 2;
      const spare = [...box.matchAll(/--run:([\d.]+)px/g)].map((m) => Number(m[1]) - half);
      expect(spare).toHaveLength(2);
      // The strands lie 5 apart, so the spare is whole strands and they meet under the knot.
      for (const s of spare) expect([Math.round(s * 100) / 100 >= 138, Math.abs(s / PITCH - Math.round(s / PITCH)) < 0.001]).toEqual([true, true]);
    }
  });

  it("lets its button go as every button here is let go: it springs back as it leaves, and does not jump", () => {
    const css = read("app/globals.css");
    const rule = css.slice(css.indexOf(':where([data-motion="full"]) .giftbox[data-asked] :is(.giftbox-open, .giftbox-x) {')).split("}")[0];
    expect(rule).toContain("opacity 180ms ease-out");
    expect(rule).toContain(css.slice(css.indexOf(".tap-press,\n")).match(/transform 220ms var\(--ease-house\)/)![0]);
  });

  it("takes the strip a computer keeps for its scrollbar into the night with it, on Light too", () => {
    const css = read("app/globals.css");
    const night = css.slice(css.indexOf('html[data-reading-mode="parchment"] .dark-island,\n')).match(/--color-night: (#\w+);/)![1];
    expect(css).toContain(`html[data-reading-mode="parchment"]:has(.giftbox:not([data-leaving])) {\n background-color: ${night};`);
  });

  it("never puts the card away unread: a hasty tap where Continue comes only brings the card", () => {
    const box = read("components/gifts/GiftBox.tsx");
    expect(box).toMatch(/className=\{`giftbox-next \$\{PILL\}`\} onClick=\{goOn\}/);
    expect(box).toContain('if (phase === "open" && Date.now() - run.current.opened >= DOUBLE_TAP_MS) leave();');
  });

  it("keeps a keyboard and a screen reader on its button while it opens, and if it does not", () => {
    const box = read("components/gifts/GiftBox.tsx");
    // A button that is `disabled` drops whoever stands on it, and Tab then goes to the page behind.
    expect(box).toMatch(/aria-disabled=\{asked \|\| undefined\} className=\{`giftbox-open/);
    // The words of a failed opening are laid out from the first, so their room is counted, and told when they are needed.
    expect(box).toContain('<p key={String(failed)} ref={sorry} role={failed ? "alert" : undefined}');
    expect(box).toContain("n.offsetHeight, sorry.current?.offsetHeight)");
  });

  it("follows a printed card's page that is of a piece with it: the same button, no light round it, no serif", () => {
    const page = read("components/gifts/CardGiftClient.tsx");
    expect(page).toContain('import { GiftBox, PILL, type PendingGift } from "@/components/gifts/GiftBox";');
    expect(page).toContain('<section data-sans-headings=""');
    // The ticket throws a shade, and is drawn over what follows it unless that stands over it in turn.
    expect(page).toContain('className="gift-after relative mt-4"');
    expect(read("components/gifts/GiftBox.tsx")).not.toContain("rule-pray");
    expect(read("app/globals.css")).toContain("[data-sans-headings] :is(h1, h2, h3, h4, .set-h) {");
  });

  it("reads the card out only once it is open", () => {
    for (const phase of ["sealed", "untied", "lifting"] as const) expect(drawn(phase), phase).toMatch(/class="giftbox-card" aria-hidden="true"/);
    expect(drawn("open")).toMatch(/class="giftbox-card" aria-hidden="false"/);
  });

  it("lifts its lid only once the claim has answered with a last day, and says that day", () => {
    const box = read("components/gifts/GiftBox.tsx");
    const start = box.slice(box.indexOf("const start = useCallback("), box.indexOf("const itself ="));
    expect(start.indexOf("const day = await answer;")).toBeGreaterThan(0);
    expect(start.indexOf('"lifting"')).toBeGreaterThan(start.indexOf("if (!day) {"));
    expect(start.indexOf("setUntil(day);")).toBeGreaterThan(start.indexOf("if (!day) {"));
    // An answer without a day still to come is a failure, and never an open box.
    expect(box).toContain("if (!res.ok || !until || !(Date.parse(until) > Date.now())) throw");
  });

  it("is told the reader's own last day again if the gift was opened before", () => {
    const route = read("app/api/gifts/claim/route.ts");
    const again = route.slice(route.indexOf("alreadyClaimed: true"), route.indexOf("const gift = claimed"));
    expect(again).toContain("plusUntil: now?.plus_until ?? null");
    expect(again).toContain("proUntil: now?.pro_until ?? null");
  });

  it("says every word in the reader's language, and that nothing is charged", () => {
    const box = read("components/gifts/GiftBox.tsx");
    const said = [...box.matchAll(/\bt\("([\w.]+)"/g)].map((m) => m[1]);
    expect(said).toEqual(expect.arrayContaining(["giftBox.fromUs", "cardGift.eyebrow", "orderGift.planLine", "yourPlan.until", "giftBox.free", "cardGift.open", "common.continue", "cardGift.errGeneric", "orderGift.opening"]));
    for (const { code } of LOCALES) {
      const words = getMessages(code);
      for (const key of said) expect(words[key], `${code} ${key}`).toBeTruthy();
      expect(words["orderGift.planLine"], code).toMatch(/\{duration\}/);
      // The card says Plus or Pro in the one line: the name has to stand in it as it is written here.
      expect(words["orderGift.planLine"], code).toContain("Purify Plus");
      if (code !== "en") expect(words["giftBox.free"], code).not.toBe(getMessages("en")["giftBox.free"]);
    }
  });
});
