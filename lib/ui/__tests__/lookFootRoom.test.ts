import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import sharp from "sharp";

import { READING_THEMES } from "@/lib/reader/readingModes";
import { lookFoot } from "@/scripts/lib/look-foot.mjs";

/**
 * A page ends above its look's foot (app/globals.css, "The page ends above
 * its foot"; 1.9).
 *
 * A look draws its picture over the last 240px of the screen. The app's
 * frame left room under a page for the bars alone, 86px, so a page's last
 * words came to rest inside the picture with nowhere higher to go: 88 of the
 * export's 123 screens on 2026-11-10. On a look with a foot the frame now
 * leaves the foot's own height under the page.
 *
 * scripts/last-words-walk.mjs measures every screen of the export. What can
 * be held without a browser is held here: that the room is the foot's own
 * length, on exactly the looks that have a foot, at exactly the widths the
 * foot is drawn at, and that it cannot drift from the frame's own sum.
 */
const css = readFileSync("app/globals.css", "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

/** One rule's declarations, by its selector exactly as written. */
function body(selector: string): string {
  const at = css.indexOf(`${selector} {`);
  expect(at, selector).toBeGreaterThan(-1);
  return css.slice(at + selector.length + 2, css.indexOf("}", at)).trim();
}
const px = (block: string, name: string) => {
  const found = new RegExp(`${name}:\\s*(\\d+)px;`).exec(block);
  return found ? Number(found[1]) : null;
};

const NO_FOOT = '[data-look="nightsky"], [data-look="linen"]';
const WITH_FOOT = `html[data-look]:not(${NO_FOOT})`;
const looks = READING_THEMES.filter((t) => t.look).map((t) => t.id);

describe("the foot's own lengths", () => {
  it("the foot is drawn on every look but the two without one, and the room follows the same list", () => {
    expect(body(`${WITH_FOOT} body::after`)).toContain("background: var(--room);");
    expect(css).toContain(`html.is-native[data-look]:not(${NO_FOOT}) .safe-pb:not([data-foot-bar]) {`);
    expect(css).toContain(`html.is-native[data-look]:not(${NO_FOOT}) .safe-pb-reader {`);
    expect(css).toContain(`${WITH_FOOT} body > .min-h-screen:not(:has(.safe-pb)) {`);
    // No other list of looks anywhere near a foot: one place says which looks have none.
    expect(css.match(/html(?:\.is-native)?\[data-look\]:not\(([^)]*)\) (?:body::after|\.safe-pb|\.safe-pb-reader|body > \.min-h-screen)/g)?.every((rule) => rule.includes(NO_FOOT))).toBe(true);
  });

  it("each look with a foot says how tall it is, taller than the bars it stands behind", () => {
    // The bar's size (note 79): 80 on Android, 65 on an iPhone and an iPad, told by the engine, so it stands from the first
    // paint. Everything reads that one variable: the room under a page, the row and its gap, the tour's bar.
    const whole = css.replace(/\/\*[\s\S]*?\*\//g, "");
    const iphone = /@supports \(-webkit-touch-callout: none\) \{\s*:root \{([^}]*)\}/.exec(whole)![1];
    const android = /:root \{([^}]*--tab-bar-full[^}]*)\}\s*@supports \(-webkit-touch-callout: none\)/.exec(whole)![1];
    const three = (block: string) => ["--tab-bar-full", "--tab-bar-gap", "--tab-bar-took"].map((name) => px(block, name));
    expect(three(android)).toEqual([80, 6, 23]);
    expect(three(iphone)).toEqual([65, 4, 8]);
    expect(css.match(/--tab-bar-full: /g)).toHaveLength(2);
    expect(body("html.is-native")).toContain("--tab-bar-h: var(--tab-bar-full);");
    const tabBar = px(android, "--tab-bar-full");
    const bar = readFileSync("components/nav/MobileTabBar.tsx", "utf8");
    expect(bar).toContain("flex h-[calc(var(--tab-bar-full)-1px)] flex-col items-center justify-center gap-[var(--tab-bar-gap)] ");
    expect(readFileSync("components/ui/icons/tab/BarIcon.tsx", "utf8")).toContain("size = 26");
    for (const id of looks) {
      const block = body(`html[data-look="${id}"]`);
      const clear = px(block, "--foot-clear");
      const solid = px(block, "--foot-solid");
      if (id === "nightsky" || id === "linen") {
        expect(clear, id).toBeNull();
        continue;
      }
      expect(clear, id).not.toBeNull();
      expect(solid, id).not.toBeNull();
      expect(clear!, id).toBeGreaterThan(solid!);
      // The room is the larger of the bars and the foot: with no mini player up it is the foot.
      expect(clear!, id).toBeGreaterThan(tabBar!);
    }
    // Twelve looks with a foot, of the fourteen (Desert came out, 2026-11-13), and the season's, 2026 Christmas (2.0).
    expect(looks.filter((id) => id !== "nightsky" && id !== "linen")).toHaveLength(13);
  });
});

describe("a picture that stood whole on the tab bar", () => {
  // The bar grew from 57 to 80 (65 on an iPhone) on 2026-12-28, and took the garland's lowest berries and half of Roses'
  // pink rose. Seen on every look, build 121 beside: nothing else that stood whole is cut.
  const at = css.indexOf("@media (max-width: 599.98px) {\n html.is-native:is(");
  const block = css.slice(at, css.indexOf("\n}\n", at));

  it("stands higher in the apps by what the bar took, with its foot and the page's room, and never on the website", () => {
    expect(at).toBeGreaterThan(-1);
    expect(block).toContain('html.is-native:is([data-look="christmas2026"], [data-look="rose"]) {\n  --foot-up: max(0px, calc(var(--tab-bar-h) - 57px));');
    expect(block).toContain('html.is-native[data-look="christmas2026"] {\n  --room: var(--scene-christmas) center bottom var(--foot-up) / 100% auto no-repeat, #f8fafc;');
    expect(block).toContain("var(--room-rose) center bottom var(--foot-up) / cover no-repeat;");
    // Set nowhere else: where there is no bar it is 0.
    expect(css.match(/--foot-up:/g)).toHaveLength(1);
    expect(lookFoot(css, "christmas2026")).toEqual({ begins: 243, quarter: 23 + (170 + 220) / 2 });
    expect(lookFoot(css, "athos")).toEqual({ begins: 256, quarter: (152 + 256) / 2 });
    expect(lookFoot(css, "linen")).toBeNull();
    // The quarter is the mask's own stop, half way up its fade.
    expect(body(`${WITH_FOOT} body::after`)).toContain("rgb(0 0 0 / 0.25) calc(var(--foot-lift) + var(--foot-solid) + var(--foot-rise) * 0.5)");
  });

  it("shows no straight cut where the bar steps away: the garland hangs free, and the roses go soft into their paper", async () => {
    const { data, info } = await sharp("public/themes/christmas-2026.webp").ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    let most = 0;
    for (let i = (info.height - 16) * info.width * 4 + 3; i < data.length; i += 4) most = Math.max(most, data[i]);
    expect(most).toBe(0);
    // Its paper at the foot, between the two stems.
    const strip = await sharp("public/themes/rose-room.webp").extract({ left: 440, top: 2297, width: 200, height: 40 }).removeAlpha().raw().toBuffer();
    const paper = [0, 1, 2].map((c) => strip.filter((_, i) => i % 3 === c).reduce((sum, v) => sum + v, 0) / (strip.length / 3));
    const soft = /--room: linear-gradient\(to top, #([0-9a-f]{6}) var\(--foot-up\), rgb\((\d+) (\d+) (\d+) \/ /.exec(block)!;
    const hex = [0, 2, 4].map((i) => parseInt(soft[1].slice(i, i + 2), 16));
    expect(hex).toEqual(soft.slice(2, 5).map(Number));
    hex.forEach((v, i) => expect(Math.abs(v - paper[i])).toBeLessThan(3));
  });
});

describe("the room under a page on a look with a foot", () => {
  const phone = css.slice(css.indexOf(`@media (max-width: 599.98px) {\n html.is-native[data-look]:not(${NO_FOOT}) .safe-pb:not([data-foot-bar]) {`));

  it("is the frame's own room or the foot's height, whichever is taller", () => {
    const frame = /padding-bottom:\s*([^;]+);/.exec(body("html.is-native .safe-pb"))?.[1];
    const reader = /padding-bottom:\s*([^;]+);/.exec(body("html.is-native .safe-pb-reader"))?.[1];
    expect(frame).toBe("calc(var(--inset-bottom) + var(--tab-bar-h) + var(--now-playing-h) + var(--readings-flow-h))");
    expect(reader).toBeTruthy();
    const foot = "calc(var(--inset-bottom) + var(--foot-up, 0px) + var(--foot-clear))";
    // The frame's sum is written again inside max(): if the frame's rule changes, this fails until the look's does too.
    expect(body(`html.is-native[data-look]:not(${NO_FOOT}) .safe-pb:not([data-foot-bar])`)).toBe(`padding-bottom: max(${frame}, ${foot});`);
    expect(body(`html.is-native[data-look]:not(${NO_FOOT}) .safe-pb-reader`)).toBe(`padding-bottom: max(${reader}, ${foot});`);
  });

  it("is the foot's height under the sign-in pages, which stand outside the frame", () => {
    expect(body(`${WITH_FOOT} body > .min-h-screen:not(:has(.safe-pb))`)).toBe("padding-bottom: calc(env(safe-area-inset-bottom, 0px) + var(--foot-up, 0px) + var(--foot-clear));");
    // That rule is for a shell with no frame inside it, and the sign-in pages' shell is one.
    const auth = readFileSync("app/(auth)/layout.tsx", "utf8");
    expect(auth).toContain('<div className="min-h-screen flex flex-col bg-night">');
    expect(auth).not.toContain("safe-pb");
    // The frame and Today carry the frame's own class, so the first rule answers for them.
    expect(readFileSync("components/layout/AppFrame.tsx", "utf8")).toContain('<main data-route-content className="flex-1 safe-pt safe-pb">');
    expect(readFileSync("app/page.tsx", "utf8")).toContain('<div data-route-content className="flex-1 safe-pt safe-pb">');
  });

  it("stands only at the widths the foot is drawn at", () => {
    expect(phone.startsWith("@media (max-width: 599.98px) {")).toBe(true);
    // The phone's block, to its own closing brace.
    let depth = 0;
    let end = 0;
    for (let i = phone.indexOf("{"); i < phone.length; i++) {
      if (phone[i] === "{") depth++;
      else if (phone[i] === "}" && --depth === 0) {
        end = i + 1;
        break;
      }
    }
    const block = phone.slice(0, end);
    // Four since build 98 note 2: a text's own pill keeps its room there too (components/reading/TextPill.tsx). Five
    // since 2.1: a council's end takes the foot's room off its own (below).
    expect(block.match(/padding-bottom:[^;]*var\(--foot-clear\)/g)).toHaveLength(5);
    // Nothing outside it gives a page room for a foot: from 600px (wider than a phone; 768 until 2.0, when an
    // iPad mini upright showed every look's picture behind the words) the foot stands down, and so does the room.
    expect(css.replace(block, "")).not.toMatch(/padding-bottom:[^;]*var\(--foot-clear\)/);
    const wide = css.slice(css.indexOf("@media (min-width: 600px) {\n html[data-look]:not([data-look=\"nightsky\"]) body::before,"));
    expect(wide).toMatch(/^@media \(min-width: 600px\) \{\s*html\[data-look\]:not\(\[data-look="nightsky"\]\) body::before,\s*html\[data-look\] body::after \{\s*display: none;/);
  });
});

describe("a bar fixed at the screen's foot, on a look with a foot", () => {
  // The shop's buy bar carried .safe-pb, and on a look with a foot that gave it the foot's room, 240px under its
  // buttons, not the bars' 86: on 12 of the 14 looks it stood about 380px tall at 390 wide (465 to 844 on Jordan),
  // and with the ask line shown it covered "Carved wood" in the middle of the wall cross's page (Gate 2,
  // 2026-11-14). The cart's bar is the same bar. A bar is not a page: its own ground covers the foot.
  const phone = css.slice(css.indexOf("@media (max-width: 599.98px) {\n html.is-native[data-look]"));
  const block = phone.slice(0, phone.indexOf("\n}\n") + 3);
  const z = (rule: string) => Number(/z-index:\s*(\d+);/.exec(rule)?.[1]);

  it("keeps the frame's room under its buttons, the bars alone, not the foot's", () => {
    // The look's room is for a page: every .safe-pb but a foot bar.
    expect(block).toContain(`html.is-native[data-look]:not(${NO_FOOT}) .safe-pb:not([data-foot-bar]) {`);
    expect(css).not.toContain(`html.is-native[data-look]:not(${NO_FOOT}) .safe-pb {`);
    // So a foot bar takes the frame's own rule (inset, tab bar, mini player, readings flow), and nothing gives it
    // the foot's length.
    expect(body("html.is-native .safe-pb")).not.toContain("--foot-clear");
    const marked = css.replaceAll(":not([data-foot-bar])", "").match(/[^{}]*\[data-foot-bar\][^{}]*\{[^}]*\}/g) ?? [];
    expect(marked.length).toBeGreaterThan(1);
    for (const rule of marked) expect(rule).not.toContain("--foot-clear");
  });

  it("stands over the foot, under the cart's scrim and the tab bar, at the widths the foot is drawn at", () => {
    const foot = z(body(`${WITH_FOOT} body::after`));
    expect(foot).toBe(35);
    const bar = z(body(`${WITH_FOOT} .safe-pb[data-foot-bar]`));
    expect(block).toContain(`${WITH_FOOT} .safe-pb[data-foot-bar] {`);
    expect(bar).toBeGreaterThan(foot);
    // The cart's scrim (z-40) dims the page and its bar while the drawer is open; the tab bar is z-50.
    const drawer = readFileSync("components/shop/CartDrawer.tsx", "utf8");
    expect(drawer).toContain('"fixed inset-0 z-40 bg-night/60');
    expect(bar).toBeLessThan(40);
  });

  it("is the shop's buy bar and the cart's: fixed at the foot, each marked a foot bar on its own element", () => {
    for (const file of ["components/shop/BuyBar.tsx", "components/shop/CartClient.tsx"]) {
      const src = readFileSync(file, "utf8");
      const at = src.indexOf("data-foot-bar");
      expect(at, file).toBeGreaterThan(-1);
      // The element that carries the mark carries the fixed bar's classes too (its className follows within it).
      const el = src.slice(at, src.indexOf(">", src.indexOf("className", at)));
      expect(el, file).toMatch(/fixed inset-x-0 bottom-0 z-30 [^"]*safe-pb/);
    }
  });

  it("the cart drawer's foot is a foot bar too: the drawer stands over the foot, so the look's room was only empty", () => {
    // Updates 46, measured on the export: the drawer covers the screen at a phone's width (z-50, over the foot's 35,
    // the tab bar stood down), and its foot took the look's 240px under Check out.
    const src = readFileSync("components/shop/CartDrawer.tsx", "utf8");
    expect(src).toContain('"fixed inset-y-0 end-0 z-50 flex w-full max-w-[400px] flex-col');
    const feet = [...src.matchAll(/<div\b[^>]*className="[^"]*\bsafe-pb\b[^"]*"[^>]*>/g)].map((m) => m[0]);
    expect(feet.length).toBe(1);
    expect(feet[0]).toContain("data-foot-bar");
  });
});

// The checker of 122, 2026-12-28: on the 13 looks with a foot a chant's player could not be seen. It stood on layer 20 and
// the picture on 35, so there was holly where Play is, while a tap still found it and no walk said a word. The shop's message
// field, the web of saints' Put back and the seller's two bars were under it as well; and the plans of the page that sells
// Plus, their terms and Restore with them: there no look draws its picture at the foot at all.
describe("what stands low on a page stands over the look's picture", () => {
  const OVER = ':is(.chant-dock, .shop-composer, .saint-web-putback, [data-over-foot])';
  const LAYER = 35;

  it("on one layer over the foot, under the cart's scrim, at the widths the foot is drawn at", () => {
    const phone = css.slice(css.indexOf("@media (max-width: 599.98px) {\n html.is-native[data-look]"));
    expect(phone.slice(0, phone.indexOf("\n}\n"))).toContain(`${WITH_FOOT} ${OVER} {`);
    expect(body(`${WITH_FOOT} ${OVER}`)).toBe("z-index: 36;");
  });

  // Every rule and every class list that holds a thing at the foot on a lower layer: it is one of the above, or it is
  // named here with its reason. A new bar fails this.
  const ELSEWHERE: [RegExp, string][] = [
    [/^\.(fs-list-foot|fs-side)\b|\bob-foot\b/, "the first steps, whose whole screen stands over the app"],
    [/^\.giftbox-foot\b/, "the gift, whose whole screen stands over the app"],
    [/^\.tour-root\b/, "the tour, over everything"],
    [/^\.(candle-veil|prayer-light)\b/, "a light over the page, with nothing to read or touch"],
    [/body::(before|after)$/, "the look's own two pictures"],
    [/^sticky bottom-0 z-10 -mx-5\b/, "the plans in their own sheet"],
    [/-z-10/, "behind the page"],
    [/^paywall-in sticky z-10\b/, "the plans of the page that sells Plus, which has no picture at its foot (below)"],
  ];
  const named = (what: string) => ELSEWHERE.some(([is]) => is.test(what));

  it("every rule that holds a thing at the foot", () => {
    const low: string[] = [];
    for (const [, selector, said] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      if (!/position:\s*(fixed|sticky);/.test(said) || !/(^|[\s;])(bottom|inset|inset-block|inset-block-end):/.test(said)) continue;
      const z = /z-index:\s*(-?\d+);/.exec(said);
      if (z && Number(z[1]) > LAYER) continue;
      for (const one of selector.trim().split(/,\s*(?![^(]*\))/)) if (!named(one) && !OVER.includes(one.replace(/^html\.is-native /, ""))) low.push(one);
    }
    expect(low).toEqual([]);
  });

  it("every class list that does", () => {
    const low: string[] = [];
    for (const file of tsx(["app", "components"])) {
      const src = readFileSync(file, "utf8");
      for (const m of src.matchAll(/"([^"\n]*)"|`([^`]*)`/g)) {
        const list = m[1] ?? m[2];
        if (!/(^|[\s:])(fixed|sticky)\s/.test(list) || /(^|[\s:-])(top-|topbar)|sticky-safe-top|inset-y-0/.test(list)) continue;
        const z = /(?:^|[\s:])z-\[?(\d+)\]?/.exec(list);
        if (!z || Number(z[1]) > LAYER || named(list)) continue;
        // The element's own tag: what marks it is on it, before its class list or after.
        const tag = src.slice(src.lastIndexOf("\n", src.lastIndexOf("className", m.index) - 220), src.indexOf("\n", src.indexOf(">", m.index)));
        const over = /\bdata-(over-foot|foot-bar)\b/.test(tag) || /\b(saint-web-putback|shop-composer|chant-dock)\b/.test(list);
        if (!over) low.push(`${file}: ${list.slice(0, 90)}`);
      }
    }
    expect(low).toEqual([]);
  });
});

describe("the page that sells Plus", () => {
  it("has no picture at its foot, whatever it says, and keeps the bars' room alone", () => {
    const src = readFileSync("components/billing/PlusPaywall.tsx", "utf8");
    // Every state of the page is one PaywallScreen: loading draws nothing, and the website's stands in it as well.
    expect(src).toContain('return <div data-no-room="" className="dark-island flex min-h-full flex-col bg-night text-paper">{children}</div>;');
    expect(css).toMatch(/html\[data-look\]:has\(\[data-no-room\]\) body::after \{\s*display: none;/);
    const frame = "calc(var(--inset-bottom) + var(--tab-bar-h) + var(--now-playing-h) + var(--readings-flow-h))";
    expect(body("html.is-native[data-look]:has([data-no-room]) .safe-pb:not([data-foot-bar]):has([data-no-room])")).toBe(`padding-bottom: ${frame};`);
  });
});

describe("a council's end", () => {
  it("keeps the foot's room once: the frame's own, and what the work's pill wants over it", () => {
    const b = body(`html.is-native[data-look]:not(${NO_FOOT}) .safe-pb-reader[data-in-frame]`);
    // The pill stands 12px over the bars and is 70px tall, and 12px of air are left over it.
    expect(b).toContain("--pill-room: calc(var(--reader-dock-room, 0px) + var(--reader-pill-extra, 0px) + 94px);");
    expect(b).toContain("padding-bottom: clamp(12px, calc(var(--tab-bar-h) + var(--now-playing-h) + var(--readings-flow-h) + var(--pill-room) - var(--foot-up, 0px) - var(--foot-clear)), var(--pill-room));");
    // Said after the reader's own, which it weighs more than.
    expect(css.indexOf(".safe-pb-reader[data-in-frame] {")).toBeGreaterThan(css.indexOf(`html.is-native[data-look]:not(${NO_FOOT}) .safe-pb-reader {`));
  });
});

describe("a thread with the shop", () => {
  it("opens with its last message clear of the picture", () => {
    // The end stands under the room the field keeps (64px and more, components/shop/threadParts.tsx), so that much less is asked.
    expect(readFileSync("components/shop/threadParts.tsx", "utf8")).toContain("useState(64)");
    expect(body(`${WITH_FOOT} .shop-thread-end`)).toContain("calc(env(safe-area-inset-bottom, 0px) + var(--foot-up, 0px) + var(--foot-clear) - 4rem)");
    expect(body(`${WITH_FOOT} .shop-thread-end`)).toContain("var(--tab-bar-h) + var(--now-playing-h) + var(--readings-flow-h) + 16px");
  });
});

/** Every screen's source, the admin's aside: a look has no picture there ([data-no-room]). */
function tsx(roots: string[]): string[] {
  return roots.flatMap((root) =>
    readdirSync(root, { recursive: true, encoding: "utf8" })
      .map((f) => `${root}/${f}`)
      .filter((f) => f.endsWith(".tsx") && !/\/(admin|__tests__)\//.test(f)),
  );
}

describe("the walk that measures every screen's last words", () => {
  // On 2026-11-13 the walk failed /saints/ on every look with a foot ("Cyrus, a physician of Alexandria, and John,"
  // 207px inside it): a saint card's life is clamped to three lines, the browser still lays out every line of it,
  // and the walk cut a line by the boxes around its words but not by the words' own box. The page ended 51px above
  // its foot. The walk now starts at the words' own box, and proves its measure on pages of its own first.
  const walk = readFileSync("scripts/last-words-walk.mjs", "utf8");
  const shown = walk.slice(walk.indexOf("const shown = (el, top, bottom) => {"), walk.indexOf("const drawn = (el)"));

  it("cuts a line by its own box first, then by every box around it", () => {
    expect(shown).toContain("for (let p = el; p && p !== document.body; p = p.parentElement) {");
    expect(shown).not.toContain("el.parentElement;");
  });

  it("proves its measure before every walk: a clamped life passes, words and a button in the foot fail", () => {
    expect(walk).toMatch(/const proved = await selfTest\(browser\);\nif \(SELF_TEST \|\| !proved\) \{/);
    const cases = walk.slice(walk.indexOf("const CASES = ["), walk.indexOf("async function selfTest"));
    expect(cases).toMatch(/clamped to three lines[\s\S]*?-webkit-line-clamp:3;overflow:hidden[\s\S]*?false,/);
    expect(cases).toMatch(/a paragraph whose last line rests in the foot[\s\S]*?true,/);
    expect(cases).toMatch(/a button resting in the foot[\s\S]*?true,/);
    // A phone lays a page with no viewport of its own out 980px wide, where the clamped life is five lines and
    // the old measure passed it too.
    expect(walk).toContain('<meta name="viewport" content="width=device-width, initial-scale=1">');
  });
});
