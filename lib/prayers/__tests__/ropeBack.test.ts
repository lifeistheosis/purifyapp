import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import skins from "@/data/prayers/rope-skins.json";

import { DEFAULT_SKIN, KNOT_COUNTS, ROPE_LINES, ROPE_SKINS, TURN_PLACES, choiceFrom, placeFor, ropeArt, ropeDone } from "../rope";

// The prayer rope, back in 2.1 (his yes of 2026-12-19 to docs/plans/v2.1/suggestions/rope-3d-2.md: "beautiful. add
// haptic feedback every time the person clicks also", and the same morning "yes free for everyone, ambience stays
// plus. and we will be introducing prayer rope skins/designs."; the build: docs/plans/v2.1/rope-build.md).

const ROOT = process.cwd();
const read = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8");
const screen = read("components/prayers/PrayerRope.tsx");

describe("a reader's old rope, read back", () => {
  it("keeps the old rope's prayers as their ids, so a choice kept before 1.6 is found again", () => {
    // The old rope's four lines, as its settings kept them (components/prayers/PrayerRope.tsx before 5ebf50f3a).
    const old = execFileSync("git", ["show", "5ebf50f3a^:components/prayers/PrayerRope.tsx"], { cwd: ROOT, encoding: "utf8" });
    const oldLines = [...old.slice(old.indexOf("const LINES = ["), old.indexOf("] as const;")).matchAll(/"([^"]+)"/g)].map((m) => m[1]);
    expect(oldLines).toHaveLength(4);
    expect(ROPE_LINES.map((l) => l.id)).toEqual(oldLines);
  });

  it("reads the old settings back, and a part it does not know as the default", () => {
    expect(choiceFrom({ knotCount: 100, line: "Most Holy Theotokos, save us.", haptics: false, bell: true })).toEqual({ knotCount: 100, line: "Most Holy Theotokos, save us." });
    expect(choiceFrom({ knotCount: 77, line: "Some other words" })).toEqual({ knotCount: 33, line: ROPE_LINES[0].id });
    expect(choiceFrom(null)).toEqual({ knotCount: 33, line: ROPE_LINES[0].id });
    expect([...KNOT_COUNTS]).toEqual([33, 50, 100]);
  });

  it("keeps the choice and each rope prayed where the old rope kept them, and adds nothing up", () => {
    const lib = read("lib/prayers/rope.ts");
    expect(lib).toContain('const SETTINGS_KEY = "purify.rope.settings";');
    expect(lib).toContain('const SESSIONS_KEY = "purify.rope.sessions";');
    // Its other fields left as they were, and the sessions in the old shape the sync carries.
    expect(lib).toContain("JSON.stringify({ ...(readKept() ?? {}), ...choice })");
    expect(lib).toContain("list.push({ id, startedAt, knots: choice.knotCount, line: choice.line });");
    // No total of ropes or knots anywhere on the screen (the old rope's header: a number that only goes up is a score).
    expect(screen).not.toMatch(/readRopeSessions|sessions\.length|total(Knots|Ropes)/);
  });

  it("has every word it shows in all 21 languages, the old rope's own translations brought back where they were", () => {
    const keys = ["prayers.rope.title", "prayers.rope.tapNext", "prayers.rope.yourRope", "prayers.rope.prayed", "prayers.rope.glory", "prayers.rope.knots", "prayers.rope.prayerLine", "prayers.rope.ofTotal", "prayers.rope.advanceAria", ...ROPE_LINES.flatMap((l) => [l.name, l.words])];
    for (const f of fs.readdirSync(path.join(ROOT, "lib/i18n/messages"))) {
      const cat = JSON.parse(read(`lib/i18n/messages/${f}`)) as Record<string, string>;
      for (const k of keys) expect(cat[k], `${f}: ${k}`).toBeTruthy();
    }
  });
});

describe("the rope slides a knot at a tap", () => {
  it("passes a bead after every ten knots, so the next knot comes into the hand", () => {
    expect([0, 1, 9, 10, 11, 19, 20, 21, 32].map(placeFor)).toEqual([0, 1, 9, 11, 12, 20, 22, 23, 35]);
    // The knot in the hand is never the bead: the bead is the last place of every turn of the strip.
    for (const knots of KNOT_COUNTS) for (let c = 0; c < knots; c++) expect(placeFor(c) % TURN_PLACES, `${knots}: ${c}`).not.toBe(TURN_PLACES - 1);
    expect(ropeDone(32, 33)).toBe(false);
    expect(ropeDone(33, 33)).toBe(true);
  });

  it("keeps a rope prayed once, from the tap itself, never from inside a state update React may run twice", () => {
    const next = screen.slice(screen.indexOf("const next = useCallback("), screen.indexOf("const pick ="));
    expect(next).not.toMatch(/setCount\(\(/);
    expect(next.match(/recordRopePrayed\(/g)).toHaveLength(1);
    expect(next).toContain("if (ropeDone(n, choice.knotCount)) recordRopePrayed(choice, startedAt.current);");
  });

  it("ticks under the thumb on every tap (his word), in the apps and where a browser can", () => {
    const next = screen.slice(screen.indexOf("const next = useCallback("), screen.indexOf("const pick ="));
    expect(next).toMatch(/haptic\("light"\);[\s\S]*setCount/);
    // The app's own helper: the phone's haptics in the apps, a short vibration on the website.
    expect(read("lib/ui/motion.ts")).toMatch(/Haptics\.impact\([\s\S]*navigator\.vibrate/);
  });

  it("slides at one steady speed, never eased or bounced, and at once with motion reduced", () => {
    const view = screen.slice(screen.indexOf("function RopeView("));
    expect(view).toContain("const speed = Math.max(1, Math.ceil(left / 2)) / MS_A_PLACE;");
    expect(view).toContain("at.current = Math.min(target.current, at.current + speed * (now - last));");
    expect(view).toMatch(/if \(reduced\) \{\s*at\.current = place;\s*draw\(\);/);
    expect(view).not.toMatch(/cubic-bezier|spring|overshoot|ease-out|easeOut/);
    // The whole field is the knot's button, so a tap anywhere counts.
    expect(screen).toMatch(/<button\s+type="button"\s+onClick=\{next\}[\s\S]*?className="absolute inset-0 z-0 cursor-pointer"/);
  });
});

describe("the rope is drawn from frames rendered once", () => {
  it("is one turn of ten knots and a bead, in its standing light and in the hand's, light to carry, for every skin", () => {
    // Black wool is the rope (his word: skins come later, each at his word), and every skin listed has its pictures.
    expect(DEFAULT_SKIN).toBe("black-wool");
    expect(ROPE_SKINS).toContain(DEFAULT_SKIN);
    for (const skin of ROPE_SKINS) {
      for (const pass of ["dark", "lit"] as const) {
        const file = path.join(ROOT, "public", ropeArt(skin, pass));
        expect(fs.existsSync(file), `${skin} ${pass}`).toBe(true);
        expect(fs.statSync(file).size, `${skin} ${pass}`).toBeLessThan(90_000);
        // 420 by 2552: eleven places of 232 pixels at twice the CSS size, a whole number of CSS pixels a turn.
        const head = fs.readFileSync(file);
        expect(head.subarray(0, 4).toString()).toBe("RIFF");
        expect(head.subarray(8, 12).toString()).toBe("WEBP");
      }
    }
    // An unknown skin is drawn as the default, never as a missing picture.
    expect(ropeArt("no-such-skin", "lit")).toBe(ropeArt(DEFAULT_SKIN, "lit"));
    expect(screen).toContain("export const PLACE_PX = 116;");
    expect(screen).toContain("export const TURN_PX = PLACE_PX * TURN_PLACES;");
    expect(read("scripts/rope/strip.html")).toContain("const PX = +(q.get(\"px\") || 232 / 0.44);");
  });

  it("lights the knot in hand with a soft band of the lit turn, a pool of light and never rays or a glow", () => {
    const css = read("app/globals.css");
    const rule = css.slice(css.indexOf(".rope-hand-light {"), css.indexOf("}", css.indexOf(".rope-hand-light {")));
    expect(rule).toMatch(/mask-image: linear-gradient\(180deg, transparent calc\(var\(--hand-y, 50%\) - 128px\)/);
    expect(rule).not.toMatch(/conic|radial|blur|shadow/);
    expect(screen).toMatch(/<div className="rope-hand-light absolute inset-0" style=\{handY === null \? undefined : \(\{ "--hand-y": `\$\{handY\}px` \}/);
  });

  it("holds the knot in hand level with the count, in the light of the fixed still", () => {
    // The hand's line is the count's middle, measured again when the words around it change size.
    expect(screen).toContain("const handY = useHandLine(section, countLine);");
    expect(screen).toContain('<p ref={countLine} className="mt-10 font-sans text-paper" aria-live="polite">');
    expect(screen).toContain("setY(Math.round(a.top - b.top + a.height / 2));");
    expect(screen).toContain("const y = (hand.current ?? h / 2) - (within + 0.5) * PLACE_PX - TURN_PX;");
    // The hand's light as strong as the fixed still's spot at the knot (260 at 10.8 units, decay 1.6: about 5.9).
    expect(skins.skins["black-wool"].hand).toBe(5.9);
  });

  it("is free for every reader: no lock on the rope or on Your rope (Ambience stays Plus inside Pray with)", () => {
    expect(screen).not.toMatch(/usePlus|isPlus|PlusLock|PlusGate|requirePlus|plusOnly/);
    expect(screen).toContain("<PrayWith ");
  });

  it("ends as a prayer ends: the lampada lit where the last knot was, Glory to God, nothing under it moving", () => {
    // The rule's own lampada and pool, in the rope's place, and the close under the count.
    expect(screen).toMatch(/data-rope-end=""\s+data-moment=""[\s\S]*?<div className="rule-complete-lamp">\s*<div className="rule-complete-pool" \/>\s*<Lampada size=\{32\} \/>/);
    expect(screen).toContain('<T k="prayers.rope.glory" />');
    // The close's own lines hold the place's height from the first knot (a sizer never seen), so the controls under
    // it do not move when the rope ends.
    expect(screen).toMatch(/<div aria-hidden className="invisible col-start-1 row-start-1">\s*<RopeEndLines \/>/);
    const css = read("app/globals.css");
    expect(css).toContain("[data-rope-end][data-moment] .rule-complete-pool {\n animation: rule-pool-in 1400ms var(--ease-house) both;");
    expect(css).toContain(':where([data-motion="reduce"]) [data-rope-end][data-moment] :is(.rule-complete-pool, .rule-complete-lamp > svg, [data-rope-end-words], [data-rope-end-after]) {\n animation: none;');
    // The rope's last knot stays in the light as it fades: nothing slides on past the rope's end.
    expect(screen).toContain("<RopeView place={done ? null : placeFor(count)} handY={handY} reduced={reduced} skin={DEFAULT_SKIN} />");
  });

  it("lives at its own address, the old one sent to it", () => {
    expect(fs.existsSync(path.join(ROOT, "app/(app)/prayers/prayer-rope/page.tsx"))).toBe(true);
    expect(read("next.config.ts")).toContain('{ source: "/prayers/rope", destination: "/prayers/prayer-rope", permanent: true }');
  });
});
