/**
 * A flag that turns on the page's root as a reader moves never restyles the
 * whole page (build 103 notes 1 and 6).
 *
 * The owner, 2026-12-05, on the Community profile's editor, its Favorite
 * verse's book list open: "this specific part is super unoptimized and
 * laggy". The list's filter box takes focus as it opens, so the keyboard
 * comes with it, and lib/ui/keyboardFlag.ts turns html[data-keyboard="up"].
 * app/globals.css hid what stands in the bars at the foot with a rule that
 * ended in `*`, and a flag on <html> before a `*` has the browser restyle
 * every element of the page each time it turns. Measured on the export at a
 * phone's speed (CPU 4x): 1,202 of the editor's 1,316 elements, 60 to 90ms,
 * each time the keyboard came or went, in every field of the app; with the
 * parts that say visible of themselves named instead, 57 to 80 elements and
 * about 6ms.
 *
 * The same day, on "going back from a book to the library has a lag delay":
 * the reading bars' leaving (body[data-reader-away], lib/ui/scrollAway.ts)
 * let go of every part of three bars with `*`, so each turn of a reader's
 * scroll restyled the page (Genesis 1: 2,161 of 2,414 elements, 74 to 157ms),
 * and so did each opening and leaving of a reading page, which turns
 * body[data-reader-screen], named in the same rule. Said once, in
 * --bar-touch, which the bars' controls read: about 90 elements, 9 to 19ms.
 *
 * So no rule keyed on a flag of the page's root ends in an element it does
 * not name (`*`, or pseudo-classes alone), unless the flag is one that turns
 * the whole page by its nature, named below with its reason; and the rule
 * that hides a bar's parts under the keyboard names each part that says
 * visible of itself. What comes to say visible of itself (in app/globals.css,
 * a component's class or its style) is named in that rule, or shown here to
 * stand in no bar at the foot, with the reason, or it is the bar itself
 * (whose own hiding is !important).
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

import { asWorn } from "@/lib/looks/__tests__/asWorn";

const ROOT = path.resolve(__dirname, "../../..");
const read = (p: string) => readFileSync(path.join(ROOT, p), "utf8");
const CSS = asWorn().replace(/\/\*[\s\S]*?\*\//g, "");

/** Innermost rules: a selector list and its declarations (at-rules' own heads never match). */
const RULES = [...CSS.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({ selector: m[1].trim(), body: m[2] }));

/** Split at a separator outside brackets and parentheses. */
function splitTop(s: string, sep: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let cur = "";
  for (const ch of s) {
    if (ch === "(" || ch === "[") depth++;
    else if (ch === ")" || ch === "]") depth--;
    if (ch === sep && depth === 0) {
      out.push(cur.trim());
      cur = "";
    } else cur += ch;
  }
  out.push(cur.trim());
  return out.filter(Boolean);
}

/** The compound a selector styles: what follows its last combinator. */
function subject(sel: string): string {
  let depth = 0;
  let start = 0;
  for (let i = 0; i < sel.length; i++) {
    const ch = sel[i];
    if (ch === "(" || ch === "[") depth++;
    else if (ch === ")" || ch === "]") depth--;
    else if (depth === 0 && /[\s>+~]/.test(ch)) start = i + 1;
  }
  return sel.slice(start).trim();
}

/** What a selector begins with: its first compound. */
function first(sel: string): string {
  let depth = 0;
  for (let i = 0; i < sel.length; i++) {
    const ch = sel[i];
    if (ch === "(" || ch === "[") depth++;
    else if (ch === ")" || ch === "]") depth--;
    else if (depth === 0 && /[\s>+~]/.test(ch)) return sel.slice(0, i);
  }
  return sel;
}

/**
 * A compound that names nothing of its own (no tag, class, id or attribute):
 * `*`, `::before`, `:nth-child(2)`, `*:focus-visible`, `:is(*)`. A flag
 * turning before one has the browser restyle everything under the flag.
 */
function featureless(compound: string): boolean {
  const c = compound;
  for (let i = 0; i < c.length; ) {
    const ch = c[i];
    if (ch === "*") {
      i++;
      continue;
    }
    if (ch !== ":") {
      if (/[.#[a-zA-Z]/.test(ch)) return false;
      i++;
      continue;
    }
    let j = i + 1;
    if (c[j] === ":") j++;
    const from = j;
    while (j < c.length && /[\w-]/.test(c[j])) j++;
    const name = c.slice(from, j);
    if (c[j] === "(") {
      let depth = 0;
      let k = j;
      for (; k < c.length; k++) {
        if (c[k] === "(") depth++;
        else if (c[k] === ")" && --depth === 0) break;
      }
      // :is() and :where() name what every one of their selectors names.
      if ((name === "is" || name === "where") && !splitTop(c.slice(j + 1, k), ",").every((s) => featureless(subject(s)))) return false;
      j = k + 1;
    }
    i = j;
  }
  return true;
}

/**
 * Flags of the page's root are written with their element (`html[...]`,
 * `body[...]`, `:root[...]`), save these, which stand on <html> and are
 * written bare.
 */
const BARE_ROOT_FLAGS = ["data-motion", "data-toast-up", "data-candle-season", "data-launch"];
const onRoot = (head: string) =>
  /^(?::(?:where|is)\()?(?:html|body|:root)(?![\w-])/.test(head) || BARE_ROOT_FLAGS.some((f) => new RegExp(`\\[${f}(?![\\w-])`).test(head));
const flagsOf = (head: string) => [...head.matchAll(/\[([\w-]+)|\.([\w-]+)/g)].map((m) => m[1] ?? m[2]);

/** Flags of the root that turn the whole page by their nature, and before which a rule may style every element. */
const WHOLE_PAGE: Record<string, string> = {
  "data-theme-switch": "the palette changing: every colour on the page changes, and the flag holds every transition still for that moment",
  "data-reading-mode": "the reader's palette, chosen in Settings: every colour on the page changes with it",
  "data-look": "the reader's palette, chosen in Settings: every colour on the page changes with it",
  "data-motion": "the reader's motion setting, chosen in Settings",
  "is-native": "set once as the app starts, before the page is drawn",
  "print-part": "printing a part, when the page is laid out for paper",
  "data-input":
    "how the reader last reached for the page, pointer or keys (components/ui/InputModality.tsx): it turns when they change between them, never as they read, scroll or type",
};

const BARS = ':is([data-screen-edge="bottom"], .now-playing-lift, [data-foot-bar]):not(:focus-within)';

/** The parts of a bar that say visible of themselves, named in the keyboard's rule. */
const NAMED = [".mini-player-card", ".mini-player-pill", ".reader-dock-card", ".reader-dock-pill", ".reader-dock-ground", "[data-dock-title]"];

/** Rules that say visible of an element that is itself a bar at the foot: the bar's own hiding is !important. */
const THE_BAR_ITSELF: Record<string, { file: string[] }> = {
  "[data-reader-pill]": { file: ["components/bible/MobileChapterPill.tsx", "components/reading/TextPill.tsx", "components/saints/MobileWorkPill.tsx"] },
  "[data-tab-bar]": { file: ["components/nav/MobileTabBar.tsx"] },
};

/** Rules that say visible of an element that stands in no bar at the foot, and why. */
const IN_NO_FOOT_BAR: Record<string, string> = {
  "[data-plates-row]": "the top bar's plates (components/nav/MobileTopBar.tsx), at the top of the screen",
  ".saint-doors-pin": "a saint's doors, pinned under the top bar (components/saints/SaintDoors.tsx)",
  ".compose-fold": "the compose page's fold at its top (components/community/ComposePage.tsx)",
  "[data-launch-frame]": "the launch picture over the whole screen, before the app is drawn",
  "[data-launch-stage]": "the launch picture over the whole screen, before the app is drawn",
  ".chant-in-bar": "the chant control in the top bar's plates (components/player/ChantInBar.tsx, drawn by MobileTopBar)",
  ".prayer-screen[data-open]": "the prayer's own screen over the whole phone (components/prayers/screen/PrayerScreen.tsx); it goes over the bars",
  ".prayer-screen": "the same, on paper and where no script runs, where it stands in the page",
  "[data-print-part]": "a printed part and what is in it, in print only",
};

/** Files whose classes or script say visible of an element, and why none of it stands in a bar at the foot. */
const FILES_IN_NO_FOOT_BAR: Record<string, string> = {
  "components/community/profile/ProfileDoors.tsx": "a profile's doors, in the page",
  "components/community/profile/ProfileBadges.tsx": "a badge's note on a profile, in the page",
  "components/history/EventJourney.tsx": "the journey's board and its steps, in the page",
  "components/councils/atlasEngine.ts": "the councils' atlas, in the page",
  "components/reading/OpenBook.tsx": "the Library's open book and its turning pages, in the page",
  "components/player/SaveOffline.tsx": "the saved line in Now Playing, a sheet RootFrame draws beside the bars and not in one",
};

describe("a flag on the page's root never restyles the whole page", () => {
  it("no rule keyed on a flag of the root styles every element under it, unless the flag turns the whole page by its nature", () => {
    const bad: string[] = [];
    let seen = 0;
    for (const r of RULES) {
      for (const sel of splitTop(r.selector, ",")) {
        const head = first(sel);
        if (head === sel || !onRoot(head) || !featureless(subject(sel))) continue;
        seen++;
        if (!flagsOf(head).some((f) => f in WHOLE_PAGE)) bad.push(sel);
      }
    }
    // The palette's, the motion setting's and the rest are seen, so the reading is reading.
    expect(seen).toBeGreaterThan(15);
    expect(bad, "name the parts the rule is for, or say the flag can turn a whole page and why").toEqual([]);
  });

  it("the reading bars say their leaving once, and the controls that take touch of themselves read it", () => {
    const leave = RULES.find((r) => r.selector.includes("body[data-reader-away] [data-reader-pill]") && /--bar-touch:\s*none/.test(r.body));
    expect(leave, "the bars' leaving says --bar-touch: none").toBeDefined();
    expect(leave!.body).toMatch(/pointer-events:\s*none/);
    for (const sel of splitTop(leave!.selector, ",")) expect(featureless(subject(sel)), sel).toBe(false);
    // Each control a bar lets take touch reads the bar's word.
    const plates = RULES.find((r) => r.selector === "[data-mobile-topbar][data-plates] :is(a, button)");
    expect(plates?.body).toMatch(/pointer-events:\s*var\(--bar-touch,\s*auto\)/);
    const inner = RULES.find((r) => r.selector.includes("[data-reader-pill] .pointer-events-auto"));
    expect(inner?.body).toMatch(/pointer-events:\s*var\(--bar-touch,\s*auto\)/);
    expect(splitTop(inner!.selector, ",")).toEqual(["[data-reader-pill] .pointer-events-auto", "[data-tab-bar] .pointer-events-auto"]);
    // And the bars let nothing take touch any other way: only the class the rule above reads.
    for (const f of [
      "components/reading/TextPill.tsx",
      "components/bible/MobileChapterPill.tsx",
      "components/saints/MobileWorkPill.tsx",
      "components/nav/MobileTabBar.tsx",
      "components/nav/MobileTopBar.tsx",
    ]) {
      const src = read(f);
      expect(src, f).not.toMatch(/pointerEvents|\[pointer-events:/);
      for (const m of src.matchAll(/pointer-events-([\w-]+)/g)) expect(["none", "auto"], `${f}: pointer-events-${m[1]}`).toContain(m[1]);
    }
  });

  it("the parts that say visible of themselves are named, and hidden with their bar", () => {
    const rule = RULES.find((r) => r.selector.startsWith(`html[data-keyboard="up"] ${BARS} :is(`));
    expect(rule, "the rule that hides a bar's parts").toBeDefined();
    const named = subject(rule!.selector).replace(/^:is\(|\)$/g, "").split(",").map((s) => s.trim());
    expect(named).toEqual(NAMED);
    expect(rule!.body).toMatch(/visibility:\s*hidden\s*!important/);
    // The bar itself still steps away whole.
    const bar = RULES.find((r) => r.selector === `html[data-keyboard="up"] ${BARS}`);
    expect(bar?.body).toMatch(/opacity:\s*0\s*!important/);
    expect(bar?.body).toMatch(/visibility:\s*hidden\s*!important/);
  });

  it("everything in app/globals.css that says visible is named, the bar itself, or in no bar at the foot", () => {
    const unplaced: string[] = [];
    let seen = 0;
    for (const r of RULES) {
      if (!/visibility:\s*visible/.test(r.body)) continue;
      for (const sel of splitTop(r.selector, ",")) {
        seen++;
        const s = subject(sel);
        const hit = (feature: string) => s.includes(feature);
        // A part a bar names is the element styled; a place in no bar may hold it anywhere in the selector.
        if (NAMED.some(hit) || Object.keys(THE_BAR_ITSELF).some(hit) || Object.keys(IN_NO_FOOT_BAR).some((f) => sel.includes(f))) continue;
        unplaced.push(sel);
      }
    }
    expect(seen).toBeGreaterThan(10);
    expect(unplaced, "name it in the keyboard's rule, or say here why it stands in no bar at the foot").toEqual([]);
  });

  it("the bars that say visible of themselves are the bars at the foot (their own hiding wins)", () => {
    for (const [feature, { file }] of Object.entries(THE_BAR_ITSELF)) {
      const attr = feature.slice(1, -1);
      for (const f of file) {
        const src = read(f);
        const at = src.indexOf(attr);
        expect(at, `${attr} in ${f}`).toBeGreaterThan(0);
        // The opening tag it stands in: from its "<" to the line that closes it.
        const open = src.lastIndexOf("<", at);
        const close = src.slice(at).search(/\n\s*\/?>\s*\n/);
        const tag = src.slice(open, at + close);
        expect(tag, `${attr} and data-screen-edge on one element in ${f}`).toContain('data-screen-edge="bottom"');
      }
    }
  });

  it("no component says visible of an element unless it is shown to stand in no bar at the foot", () => {
    const files: string[] = [];
    const walk = (dir: string) => {
      for (const name of readdirSync(path.join(ROOT, dir))) {
        const p = `${dir}/${name}`;
        // Tests, and the website's routes, which draw nothing.
        if (name === "__tests__" || name === "node_modules" || p === "app/api") continue;
        if (statSync(path.join(ROOT, p)).isDirectory()) walk(p);
        else if (/\.(tsx|ts)$/.test(name)) files.push(p);
      }
    };
    walk("components");
    walk("app");
    const says: string[] = [];
    for (const f of files) {
      const src = read(f)
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .replace(/^\s*\/\/.*$/gm, "")
        // Not an element's visibility: the document's, and overflow.
        .replace(/visibilityState\s*[!=]==?\s*"visible"/g, "")
        .replace(/overflow[XY]?\s*:\s*"visible"/g, "");
      const script = /visibility\s*[:=][^;\n]*["'`]visible["'`]/.test(src);
      let utility = false;
      for (const m of src.matchAll(/"([^"\n]*)"|'([^'\n]*)'|`([^`]*)`/g)) {
        const text = m[1] ?? m[2] ?? m[3] ?? "";
        if (text.split(/\s+/).some((t) => /^(?:[\w[\]&=@*.:-]+:)?visible$|^\[visibility:visible\]$/.test(t))) utility = true;
      }
      if (script || utility) says.push(f);
    }
    expect(says.sort()).toEqual(Object.keys(FILES_IN_NO_FOOT_BAR).sort());
  });
});
