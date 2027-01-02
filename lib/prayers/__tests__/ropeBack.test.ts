import fs from "node:fs";
import path from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import arcMap from "@/data/prayers/rope-arc.json";
import upCloseGeometry from "@/data/prayers/rope-up-close.json";
import skins from "@/data/prayers/rope-skins.json";

import {
  DEFAULT_SKIN,
  KNOT_COUNTS,
  ARC_COMPUTER,
  ROPE_ARC,
  ROPE_LINES,
  ROPE_SKINS,
  TURN_PLACES,
  UP_CLOSE_FRAMES,
  UP_CLOSE_FRAMINGS,
  choiceFrom,
  placeFor,
  ropeArcArt,
  ropeArcAt,
  ropeArcPiece,
  ropeArcSprites,
  ropeArt,
  ropeDone,
  upCloseFits,
  upCloseFrame,
  upCloseFraming,
} from "../rope";
import { readRopeSessions } from "../storage";

// The prayer rope, back in 2.1 (his yes of 2026-12-19 to docs/plans/v2.1/suggestions/rope-3d-2.md: "beautiful. add
// haptic feedback every time the person clicks also", and the same morning "yes free for everyone, ambience stays
// plus. and we will be introducing prayer rope skins/designs."; the build: docs/plans/v2.1/rope-build.md).

const ROOT = process.cwd();
const read = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8");
const screen = read("components/prayers/PrayerRope.tsx");
const upClose = read("components/prayers/RopeUpClose.tsx");
const endLamp = read("components/prayers/RopeEndLamp.tsx");

describe("a reader's old rope, read back", () => {
  it("keeps the old rope's prayers as their ids, so a choice kept before 1.6 is found again", () => {
    // The old rope's four lines, as its settings kept them (components/prayers/PrayerRope.tsx before 5ebf50f3a), written
    // out here: read from the history, they were missing wherever the repository had been fetched without it.
    const oldLines = [
      "Lord Jesus Christ, Son of God, have mercy on me, a sinner.",
      "Lord Jesus Christ, have mercy on me.",
      "Most Holy Theotokos, save us.",
      "Holy God, Holy Mighty, Holy Immortal, have mercy on us.",
    ];
    expect(ROPE_LINES.map((l) => l.id)).toEqual(oldLines);
  });

  it("reads the old settings back, and a part it does not know as the default", () => {
    expect(choiceFrom({ knotCount: 100, line: "Most Holy Theotokos, save us.", haptics: false, bell: true })).toEqual({ knotCount: 100, line: "Most Holy Theotokos, save us.", look: "side" });
    expect(choiceFrom({ knotCount: 77, line: "Some other words" })).toEqual({ knotCount: 33, line: ROPE_LINES[0].id, look: "side" });
    expect(choiceFrom(null)).toEqual({ knotCount: 33, line: ROPE_LINES[0].id, look: "side" });
    // 2.1's look is kept beside them; one it does not know is the side.
    expect(choiceFrom({ knotCount: 50, look: "up-close" }).look).toBe("up-close");
    expect(choiceFrom({ look: "sideways" }).look).toBe("side");
    expect([...KNOT_COUNTS]).toEqual([33, 50, 100]);
  });

  it("keeps the choice where the old rope kept it, and adds nothing up", () => {
    const lib = read("lib/prayers/rope.ts");
    expect(lib).toContain('const SETTINGS_KEY = "purify.rope.settings";');
    // Its other fields left as they were.
    expect(lib).toContain("JSON.stringify({ ...(readKept() ?? {}), ...choice })");
    // No total of ropes or knots anywhere on the screen (the old rope's header: a number that only goes up is a score).
    expect(screen).not.toMatch(/readRopeSessions|sessions\.length|total(Knots|Ropes)/);
  });

  it("has every word it shows in all 21 languages, the old rope's own translations brought back where they were", () => {
    const keys = ["prayers.rope.title", "prayers.rope.tapNext", "prayers.rope.yourRope", "prayers.rope.prayed", "prayers.rope.glory", "prayers.rope.look", "prayers.rope.lookSide", "prayers.rope.lookUpClose", "prayers.rope.lookUpCloseLocked", "prayers.rope.knots", "prayers.rope.prayerLine", "prayers.rope.ofTotal", "prayers.rope.advanceAria", ...ROPE_LINES.flatMap((l) => [l.name, l.words])];
    for (const f of fs.readdirSync(path.join(ROOT, "lib/i18n/messages"))) {
      const cat = JSON.parse(read(`lib/i18n/messages/${f}`)) as Record<string, string>;
      for (const k of keys) expect(cat[k], `${f}: ${k}`).toBeTruthy();
    }
  });
});

describe("the ropes a device still holds", () => {
  afterEach(() => vi.unstubAllGlobals());
  const held = (sessions: unknown) =>
    vi.stubGlobal("window", { localStorage: { getItem: (k: string) => (k === "purify.rope.sessions" ? JSON.stringify(sessions) : null) } });
  const rope = (id: string, startedAt: unknown) => ({ id, startedAt, knots: 33, line: ROPE_LINES[0].id });

  it("hands on those from before 1.6, and none begun since the rope came back", () => {
    const old = [rope("a", "2026-06-01T05:00:00.000Z"), rope("b", "2026-12-18T23:59:59.999Z")];
    held([...old, rope("c", "2026-12-19T00:00:00.000Z"), rope("d", "2026-12-26T12:00:00.000Z"), rope("e", "2027-01-01T06:00:00.000Z")]);
    expect(readRopeSessions()).toEqual(old);
    held([rope("f", ""), rope("g", undefined)]);
    expect(readRopeSessions()).toEqual([]);
  });

  it("is what the prayer sync sends, and all it sends of the rope", () => {
    expect(read("lib/prayers/sync.ts")).toContain("rope: { sessions: readRopeSessions() },");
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

  // The privacy page says of the rope's sessions "Nothing new is recorded", and from December 19 a finished rope was.
  it("keeps no record of a rope prayed, as the privacy page says", () => {
    const lib = read("lib/prayers/rope.ts");
    expect(`${lib}${screen}`).not.toMatch(/recordRopePrayed|SESSIONS_KEY|startedAt/);
    expect(lib.match(/localStorage\.setItem\((\w+)/g)).toEqual(["localStorage.setItem(SETTINGS_KEY"]);
    expect(screen).not.toMatch(/localStorage|apiFetch|fetch\(/);
  });

  it("ticks under the thumb on every tap (his word), in the apps and where a browser can", () => {
    const next = screen.slice(screen.indexOf("const next = useCallback("), screen.indexOf("const pick ="));
    expect(next).toMatch(/haptic\("light"\);[\s\S]*setCount/);
    // The app's own helper: the phone's haptics in the apps, a short vibration on the website.
    expect(read("lib/ui/motion.ts")).toMatch(/Haptics\.impact\([\s\S]*navigator\.vibrate/);
  });

  it("sets off and comes to rest softly, never past its knot, and at once with motion reduced", () => {
    // How it moves is ropeGlide.test.ts's; both looks move by it.
    const view = screen.slice(screen.indexOf("function RopeView("));
    expect(view).toContain("const on = glide(at.current, speed.current, target.current, now - last);");
    expect(view).toMatch(/if \(place < target\.current \|\| reduced\) \{\s*at\.current = place;\s*speed\.current = 0;/);
    expect(view).toMatch(/if \(reduced\) \{\s*draw\(\);\s*return;/);
    expect(view).not.toMatch(/cubic-bezier|spring|overshoot|easeOut/);
    // The whole field is the knot's button, so a tap anywhere counts.
    expect(screen).toMatch(/<button\s+type="button"\s+onClick=\{next\}[\s\S]*?className="absolute inset-0 z-0 cursor-pointer"/);
  });
});

describe("the rope is drawn from frames rendered once", () => {
  it("is each knot, the bead and the cord at each resting angle of the arc, in its standing light and the hand's, for every skin", () => {
    // Black wool is the rope (his word: skins come later, each at his word), and every skin listed has its pictures and
    // its map, light to carry.
    expect(DEFAULT_SKIN).toBe("black-wool");
    expect(ROPE_SKINS).toContain(DEFAULT_SKIN);
    for (const skin of ROPE_SKINS) {
      const map = ropeArcSprites(skin);
      for (const pass of ["dark", "lit"] as const) {
        const file = path.join(ROOT, "public", ropeArcArt(skin, pass));
        expect(fs.existsSync(file), `${skin} ${pass}`).toBe(true);
        expect(fs.statSync(file).size, `${skin} ${pass}`).toBeLessThan(250_000);
        const head = fs.readFileSync(file);
        expect(head.subarray(0, 4).toString()).toBe("RIFF");
        expect(head.subarray(8, 12).toString()).toBe("WEBP");
        // Every piece (the four knots, the bead, the cord) at every resting angle the pass holds, whole in its picture.
        const { from, to, sprites } = map[pass];
        expect(Object.keys(sprites).sort()).toEqual(["0", "1", "2", "3", "bead", "cord"]);
        for (const list of Object.values(sprites)) {
          expect(list).toHaveLength(to - from + 1);
          for (const p of list) expect(p.ax > 0 && p.ax < p.w && p.ay > 0 && p.ay < p.h).toBe(true);
        }
      }
      // The lit pass reaches as far round as the hand's band can: the band fades out 128px from the hand's line.
      expect(map.lit.to * ROPE_ARC.place).toBeGreaterThanOrEqual(128 + ROPE_ARC.place / 2);
    }
    // An unknown skin is drawn as the default, never as a missing picture.
    expect(ropeArcArt("no-such-skin", "lit")).toBe(ropeArcArt(DEFAULT_SKIN, "lit"));
    expect(ropeArcSprites("no-such-skin")).toEqual(ropeArcSprites(DEFAULT_SKIN));
    // The straight strip it replaced stays, the way back.
    for (const pass of ["dark", "lit"] as const) expect(fs.existsSync(path.join(ROOT, "public", ropeArt(DEFAULT_SKIN, pass)))).toBe(true);
    expect(screen).toContain("export const PLACE_PX = ROPE_ARC.place;");
    expect(read("scripts/rope/arc.html")).toContain("const PLACE_PX = 116, STEP = 0.44, K = STEP / PLACE_PX, SCALE = +(q.get(\"scale\") || 2);");
    expect(arcMap.place).toBe(116);
  });

  it('bends as his still: a "(" of 280px whose deepest point is the knot in hand, 116px in, the bead after every ten', () => {
    // His words: "can you make it ( type of design rather than virtical", "do a bigger curve", "move left", and to the
    // still (docs/plans/v2.1/rope-arc/still.jpg), "build and push live".
    expect(ROPE_ARC.radius).toBe(280);
    expect(ROPE_ARC.inset).toBe(116);
    // The knot in hand stands on the hand's line, its deepest point, 116px in from the screen's edge.
    const hand = ropeArcAt(0, 240 - ROPE_ARC.inset, 321);
    expect(hand.x).toBeCloseTo(240 - 116, 6);
    expect(hand.y).toBeCloseTo(321, 6);
    expect(screen).toContain("const apexX = computer ? ARC_COMPUTER_APEX_PX : width - ROPE_ARC.inset;");
    // Above and below, the rope curves away toward the edge, the same either side.
    const above = ropeArcAt(-2, 124, 321), below = ropeArcAt(2, 124, 321);
    expect(above.x).toBeGreaterThan(hand.x + 60);
    expect(above.x).toBeCloseTo(below.x, 6);
    expect(321 - above.y).toBeCloseTo(below.y - 321, 6);
    // Ten knots, then the bead; no two neighbouring knots alike.
    const pieces = Array.from({ length: 33 }, (_, q) => ropeArcPiece(q));
    expect(pieces.filter((p) => p === "bead")).toHaveLength(3);
    expect(pieces[10]).toBe("bead");
    for (let q = 1; q < pieces.length; q++) expect(pieces[q], `place ${q}`).not.toBe(pieces[q - 1]);
    // The cord under every knot, the farthest from the hand drawn first, and each piece between two resting angles
    // drawn as the nearer whole with the next over it, the same outline: nothing doubled (the Up close lesson).
    const view = screen.slice(screen.indexOf("function RopeView("));
    expect(view.indexOf('drawArcPiece(g, picture, pass, "cord"')).toBeLessThan(view.indexOf("drawArcPiece(g, picture, pass, ropeArcPiece(q)"));
    expect(view).toContain("places.sort((a, c) => Math.abs(c - at.current) - Math.abs(a - at.current));");
    const piece = screen.slice(screen.indexOf("function drawArcPiece("));
    expect(piece).toContain("one(near, 1);");
    expect(piece).toContain("const over = share > 0.001 ? handOver(share, place.behind) : 0;");
    expect(piece).toContain("if (over < 1) one(near, 1);");
    expect(piece).toContain("if (over > 0) one(near + 1, over);");
    expect(piece).toContain("g.rotate(-turn);");
    // Mirrored for a right-to-left language: a ")" down the left side.
    expect(view.match(/rtl:-scale-x-100/g)).toHaveLength(2);
    expect(view).toContain('"pointer-events-none absolute inset-y-0 end-0 z-0');
    // The end's cross stands where the knot in hand was.
    expect(screen).toContain("style={{ top: \"var(--rope-hand, 50%)\", ...(computer ? {} : { insetInlineEnd: ROPE_ARC.inset - 50 }) }}");
    expect(screen).toMatch(/className="rope-end-lamp pointer-events-none absolute z-0 grid w-\[100px\] -translate-y-1\/2 place-items-center"/);
  });

  it("lights the knot in hand with a soft band of the lit turn, a pool of light and never rays or a glow", () => {
    const css = read("app/globals.css");
    const rule = css.slice(css.indexOf(".rope-hand-light {"), css.indexOf("}", css.indexOf(".rope-hand-light {")));
    expect(rule).toMatch(/mask-image: linear-gradient\(180deg, transparent, rgb\(0 0 0 \/ 0\.15\) 24px, [^;]*#000 88px, #000 168px, [^;]*transparent 256px\);/);
    expect(rule).not.toMatch(/conic|radial|blur|shadow/);
    // The band is its box, as far above the hand's line as below it, and the lit rope is drawn in it alone: a second
    // canvas the height of the screen was two thirds dark work on every frame.
    expect(screen).toContain("export const HAND_LIGHT_PX = 128;");
    expect(screen).toContain('<div className="rope-hand-light absolute inset-x-0" style={{ top: `calc(var(--rope-hand, 50%) - ${HAND_LIGHT_PX}px)`, height: HAND_LIGHT_PX * 2 }}>');
    expect(screen).toContain("[lit.current, map.lit, pictures.lit, hy - HAND_LIGHT_PX, HAND_LIGHT_PX * 2],");
    expect(screen).toContain("g.setTransform(dpr, 0, 0, dpr, 0, -top * dpr);");
  });

  it("holds the knot in hand level with the count, in the light of the fixed still", () => {
    // The hand's line is the count's middle, measured again when the words around it change size.
    expect(screen).toContain("const handY = useHandLine(section, countLine);");
    // Found before the page is painted and written onto the page itself, so the rope is never seen at the middle first:
    // a page switch in the apps has taken its picture before a state set there is drawn (the gate for build 116).
    expect(screen).toContain('s.style.setProperty("--rope-hand", `${line}px`);');
    expect(screen).toMatch(/function useHandLine\([\s\S]{0,140}useLayoutEffect\(\(\) => \{/);
    expect(screen).toMatch(/function useRoomToSpare\([\s\S]{0,60}useLayoutEffect\(\(\) => \{/);
    expect(screen).toContain('<p ref={countLine} data-rope-count="" className="pe-24 font-sans text-paper" aria-live="polite">');
    expect(screen).toContain("const line = Math.round(a.top - b.top + a.height / 2);");
    expect(screen).toContain("const hy = hand.current ?? (parseFloat(getComputedStyle(b).getPropertyValue(\"--rope-hand\")) || height / 2);");
    expect(screen).toContain("const { x, y, f } = ropeArcAt(k, place.apexX, place.hy, place.zoom);");
    // The hand's light as strong as the fixed still's spot at the knot (260 at 10.8 units, decay 1.6: about 5.9).
    expect(skins.skins["black-wool"].hand).toBe(5.9);
  });

  it("is free for every reader: the rope, its knots and its prayers; only Up close is Plus (Ambience stays Plus inside Pray with)", () => {
    // The one lock on the screen is Up close's, in Look; the knots and the prayer carry none.
    expect(screen.match(/<PlusLock /g)).toHaveLength(1);
    expect(screen).toContain('locked={plus === false ? { value: "up-close", label: t("prayers.rope.lookUpCloseLocked") } : undefined}');
    expect(screen.match(/locked=\{/g)).toHaveLength(1);
    // Up close stands only for Plus (or Plus expected on the device while the answer comes), where the page is upright.
    expect(screen).toContain("const hasPlus = plus === true || (plus === null && expectedPlus === true);");
    expect(screen).toContain('const upClose = choice.look === "up-close" && hasPlus && fits;');
    // A reader without Plus who taps it meets Plus, and the choice is not changed.
    expect(screen).toMatch(/if \(look === "up-close" && plus === false\) \{\s*upgrade\.open\("general"\);\s*return;/);
    expect(screen).toContain("<PrayWith ");
  });

  it("ends as a prayer ends: Purify's cross drawn in where the last knot was, Glory to God, nothing under it moving", () => {
    // Purify's own mark in the rope's place (down the side, or on the knot in hand Up close), and the close under the
    // count. The owner, 2026-12-19, on the rope's end: "replace the candle with our logo"; 2026-12-26: no glow behind it.
    expect(endLamp).toMatch(/data-rope-end=""\s+data-moment=""[\s\S]*?<div className="rule-complete-lamp">\s*<PurifyMark size=\{30\} \/>/);
    expect(endLamp).toContain('import { PurifyMark } from "@/components/ui/PurifyMark";');
    expect(endLamp).not.toMatch(/Lampada|Candle/);
    expect(screen).toContain("<RopeEndLamp");
    expect(upClose).toContain("<RopeEndLamp");
    expect(screen).toContain('<T k="prayers.rope.glory" />');
    // The close's own lines hold the place's height from the first knot (a sizer never seen), so the controls under
    // it do not move when the rope ends.
    expect(screen).toMatch(/<div aria-hidden className="invisible col-start-1 row-start-1">\s*<RopeEndLines \/>/);
    const css = read("app/globals.css");
    expect(css).toContain("[data-moment] .rule-complete-lamp rect {\n animation: finish-line 420ms var(--ease-house) var(--when) backwards;");
    expect(css).toMatch(/:where\(\[data-motion="reduce"\]\) \[data-moment\] :is\(\.rule-complete-lamp rect,[^)]*\[data-rope-end-words\][^)]*\[data-rope-end-after\][^)]*\) \{\n animation: none;/);
    // The rope's last knot stays in the light as it fades: nothing slides on past the rope's end.
    expect(screen).toContain("<RopeView place={done ? null : placeFor(count)} handY={handY} reduced={reduced} skin={DEFAULT_SKIN} computer={computer} />");
  });

  it("lives at its own address, the old one sent to it", () => {
    expect(fs.existsSync(path.join(ROOT, "app/(app)/prayers/prayer-rope/page.tsx"))).toBe(true);
  });
});

describe("Up close, for Plus (his pick of 2026-12-19, \"use this design\")", () => {
  it("is one short loop of a single knot's travel, for every skin and framing, light to carry", () => {
    expect(UP_CLOSE_FRAMES).toBe(16);
    expect(Object.keys(UP_CLOSE_FRAMINGS).sort()).toEqual(["short", "tall"]);
    let total = 0;
    for (const skin of ROPE_SKINS) {
      for (const framing of ["tall", "short"] as const) {
        const dir = path.join(ROOT, "public/art/rope", skin, "up-close", framing);
        expect(fs.readdirSync(dir).filter((f) => f.endsWith(".webp")).sort()).toEqual(Array.from({ length: UP_CLOSE_FRAMES }, (_, i) => `${String(i).padStart(2, "0")}.webp`));
        for (let i = 0; i < UP_CLOSE_FRAMES; i++) {
          const file = path.join(ROOT, "public", upCloseFrame(skin, framing, i));
          const head = fs.readFileSync(file);
          expect(head.subarray(8, 12).toString(), file).toBe("WEBP");
          expect(fs.statSync(file).size, file).toBeLessThan(90_000);
          total += fs.statSync(file).size;
        }
      }
    }
    // Black wool's two loops together stay under one and a half megabytes in the app.
    expect(total).toBeLessThan(1_500_000);
    // The loop wraps: picture 16 is picture 0, and an unknown skin is the default.
    expect(upCloseFrame(DEFAULT_SKIN, "tall", UP_CLOSE_FRAMES)).toBe(upCloseFrame(DEFAULT_SKIN, "tall", 0));
    expect(upCloseFrame("no-such-skin", "short", 3)).toBe(upCloseFrame(DEFAULT_SKIN, "short", 3));
  });

  it("is rendered as a loop that closes: one twist for every knot, the cord's twist moving with them", () => {
    const scene = read("scripts/rope/upclose.html");
    expect(scene).toContain("const twist = ((n) => {");
    expect(scene).toContain("m.quaternion.setFromUnitVectors(Z, curve.getTangentAt(u).normalize()); m.rotateZ(twist);");
    // Two alike strands at a turn and a half a knot: after one knot's travel the cord is the same picture.
    expect(scene).toContain("const TURNS = 1.5;");
    expect(scene).toContain("const a = ph + ((u - mid) * L / STEP - t) * TURNS * Math.PI * 2;");
    // The render writes the geometry the app reads, and the knot in hand stands at the foot of each framing.
    expect(read("scripts/rope/render.mjs")).toContain('fs.writeFileSync(path.join(ROOT, "data/prayers/rope-up-close.json")');
    for (const f of Object.values(upCloseGeometry.framings)) expect(f.hand.y / f.h).toBeGreaterThan(0.75);
  });

  it("frames a tall phone and a 9:16 one, and stands only where the page is upright", () => {
    expect(upCloseFraming(390, 844 - 48)).toBe("tall");
    expect(upCloseFraming(360, 800 - 48)).toBe("tall");
    expect(upCloseFraming(414, 736 - 48)).toBe("short");
    expect(upCloseFraming(375, 667 - 48)).toBe("short");
    expect(upCloseFits(800, 1280 - 48)).toBe(true);
    expect(upCloseFits(1280, 800 - 48)).toBe(false);
    expect(upCloseFits(1440, 900 - 48)).toBe(false);
    // Look is offered only there, so a tap on it always changes what is seen.
    expect(screen).toMatch(/\{fits \? \(\s*<Choice\s+legend=\{t\("prayers\.rope\.look"\)\}/);
  });

  it("moves on every frame of the screen, each picture slid along the rope to where it is, still with motion off", () => {
    expect(upClose).toContain("const on = glide(at.current, speed.current, travel, now - last);");
    expect(upClose).toMatch(/if \(reduced\) \{\s*at\.current = travel;\s*speed\.current = 0;\s*draw\(\);/);
    expect(upClose).not.toMatch(/spring|overshoot|bounce|houseEase/i);
    const draw = upClose.slice(upClose.indexOf("const draw = useCallback("), upClose.indexOf("}, [framing]);", upClose.indexOf("const draw = useCallback(")));
    // At rest, the picture as it was rendered.
    expect(draw).toMatch(/if \(share < 0\.001\) \{\s*g\.drawImage\(all\[i % UP_CLOSE_FRAMES\], 0, 0, c\.width, c\.height\);\s*return;/);
    // Never a picture where the rope is not: laid one over the other where each was taken, two showed as two ropes parting
    // on every tap in a phone's browser (his report, 2026-12-19). Between two, each goes through its strips.
    expect(draw.match(/drawImage\(/g)).toHaveLength(2);
    expect(draw).toContain("for (const [sx, sy, sw, sh, dx, dy, dw, dh] of upCloseStrips(framing, by)) g.drawImage(picture, sx, sy, sw, sh, dx, dy, dw, dh);");
    expect(draw).toContain("const over = handOver(share, keeps.current.behind());");
    expect(draw).toContain("if (over < 1) lay(all[i], share / UP_CLOSE_FRAMES);");
    expect(draw).toContain("lay(all[(i + 1) % UP_CLOSE_FRAMES], (share - 1) / UP_CLOSE_FRAMES);");
    expect(upClose).toContain("held.forEach(letGo);");
    // A tap moves it on; a new look never moves the hand on the rope.
    expect(screen).toContain("setTravel((x) => x + 1);");
    const pickLook = screen.slice(screen.indexOf("const pickLook = "), screen.indexOf("return (", screen.indexOf("const pickLook = ")));
    expect(pickLook).not.toMatch(/setCount|countRef/);
  });

  it("keeps its words readable over the wool: a dark island on every palette, the app's halo, the grey lines raised", () => {
    // Up close from the first, and down the side since the "(" passes under the words (his word: "allow the rope to go
    // under the UI it gives the UI more depth"): both looks, the same island and halo.
    expect(screen).toContain('className={cn("rope-page dark-island rope-island relative isolate overflow-hidden bg-night px-5", upClose && "rope-up-close")}');
    const css = read("app/globals.css");
    expect(css).toContain(".rope-island .text-paper\\/60 {\n color: color-mix(in srgb, var(--color-paper) 88%, transparent);");
    // The controls too stand on the halo, at the whole ink, and the island's ink is the dark palette's on every palette
    // (measured: "Your rope" read 2.9 to 4.4:1 on a 9:16 phone without them).
    const words = screen.slice(screen.indexOf('<div className="rope-words doctrine-shadow">'), screen.indexOf("<Sheet open={open}"));
    for (const part of ["data-rope-name", "data-rope-prayer", "data-rope-count", "data-rope-hint", "data-rope-controls", "<PrayWith", 'k="prayers.rope.yourRope"']) expect(words).toContain(part);
    // The room beside the controls is the rope's: on a small phone a thumb there passed no knot.
    expect(words).toMatch(/data-rope-controls="" className="flex flex-col items-start pe-24 \[&>\*\]:pointer-events-auto"/);
    expect(css).toContain(".rope-island .text-paper\\/80 {\n color: var(--color-paper);");
    expect(css).toContain(".rope-island {\n --color-paper: #ffffff;");
    expect(css).toContain('html[data-reading-mode="parchment"] .rope-island .doctrine-shadow {\n text-shadow: 0 2px 18px rgb(0 0 0 / 0.7);');
  });
});

describe("the rope's foot, clear", () => {
  it("keeps Pray with's chant question away from the rope, whose foot and bead its card covered (his report)", () => {
    expect(screen).toContain('<PrayWith className="flex-wrap" ask={false} />');
    const prayWith = read("components/player/PrayWith.tsx");
    expect(prayWith).toContain("const { asking, dismiss } = useChantAsk(audio.playing, ask);");
    // Kept away, it is never scheduled there, so the day's one question is not spent on the rope.
    const chant = read("components/player/PrayWithChant.tsx");
    expect(chant).toMatch(/useEffect\(\(\) => \{\s*\/\/[^\n]*\n\s*if \(!enabled\) return;\s*const off = chantAskLater\(/);
    // Every other prayer screen asks as before.
    expect(read("components/prayers/service/ServiceHeader.tsx")).toContain('<PrayWith className="mt-5 justify-center" />');
  });
});

describe("the rope's foot, clear", () => {
  it("keeps Pray with's chant question away from the rope, whose foot and bead its card covered (his report)", () => {
    expect(screen).toContain('<PrayWith className="flex-wrap" ask={false} />');
    const prayWith = read("components/player/PrayWith.tsx");
    expect(prayWith).toContain("const { asking, dismiss } = useChantAsk(audio.playing, ask);");
    // Kept away, it is never scheduled there, so the day's one question is not spent on the rope.
    const chant = read("components/player/PrayWithChant.tsx");
    expect(chant).toMatch(/useEffect\(\(\) => \{\s*\/\/[^\n]*\n\s*if \(!enabled\) return;\s*const off = chantAskLater\(/);
    // Every other prayer screen asks as before.
    expect(read("components/prayers/service/ServiceHeader.tsx")).toContain('<PrayWith className="mt-5 justify-center" />');
  });
});

describe("the rope's door", () => {
  // On a phone the rope is the Jesus Prayer's own tile in Ways to pray from 2.1 (round 12, 5, his yes of 2026-12-20).
  it("opens from the Jesus Prayer's tile on a phone's Prayers, and beside Learn how to pray it on a computer's", () => {
    expect(read("components/mobile/PrayersMobile.tsx")).toMatch(/href="\/prayers\/prayer-rope"\s+tour="\/prayers\/prayer-rope"\s+heading="h3"\s+label=\{<T k="prayers\.jesusPrayer" \/>\}\s+sub=\{<T k="prayers\.rope\.title" \/>\}/);
    for (const rel of ["components/prayers/PrayersDesktop.tsx"]) {
      const code = read(rel);
      const learn = code.indexOf('<T k="ui.learnHowToPrayIt" />');
      const door = code.indexOf('<Link href="/prayers/prayer-rope" data-rope-door="" data-tour="/prayers/prayer-rope" className={cn(PILL, "relative px-4 text-detail")}>');
      expect(door, rel).toBeGreaterThan(learn);
      expect(code.slice(learn, door), rel).not.toContain("<div");
      const inside = code.slice(door, code.indexOf("</Link>", door));
      expect(inside, rel).toContain('<T k="prayers.rope.title" />');
      // New in 2.1, it is marked on a computer as its tile is on a phone (December 26: only the phone's was).
      expect(inside, rel).toContain('<NewGlow href="/prayers/prayer-rope" className="-inset-px" />');
      expect(inside, rel).toMatch(/<NewFirst href="\/prayers\/prayer-rope" runsOn>/);
    }
  });
});

describe("the rope's address", () => {
  it("lives at its own address, the old one sent to it", () => {
    expect(fs.existsSync(path.join(ROOT, "app/(app)/prayers/prayer-rope/page.tsx"))).toBe(true);
    expect(read("next.config.ts")).toContain('{ source: "/prayers/rope", destination: "/prayers/prayer-rope", permanent: true }');
  });
});

describe("the rope's page holds still (his words on build 115)", () => {
  // "I'm able to scroll up and down" (2026-12-23), "I'm able to scroll down on the prayer rope section" (2026-12-24): the
  // page was at least a screen tall with the tab bar's room under it, 106 to 254px more than any phone shows.
  // scripts/rope-still-walk.mjs draws a finger along it in the export, on phones of every size.
  const css = read("app/globals.css");
  const page = css.slice(css.indexOf("/* The rope's page holds still"), css.indexOf("/* The rope's page on a computer"));

  it("is the screen under its bar and no more, with the room of what floats at its foot kept inside it", () => {
    expect(page).toMatch(/\.rope-page \{\s*--rope-bar: 51px;[^}]*height: calc\(100svh - var\(--rope-bar\)\);\s*padding-bottom: calc\(var\(--rope-foot\) \+ 0\.5rem\);/);
    expect(page).toMatch(/html\.is-native \.rope-page \{\s*--rope-bar: calc\(3rem \+ var\(--inset-top\)\);\s*--rope-foot: calc\(var\(--inset-bottom\) \+ var\(--tab-bar-h\) \+ var\(--now-playing-h\) \+ var\(--readings-flow-h\)\);/);
    expect(page).toMatch(/html\.is-native \.safe-pb:has\(\.rope-page\) \{\s*padding-bottom: 0;/);
    expect(screen).not.toMatch(/min-h-\[calc\(100svh/);
  });

  it("gives a finger nothing to draw, and lets it be drawn only where the words do not fit", () => {
    expect(page).toMatch(/touch-action: pinch-zoom;/);
    expect(page).toMatch(/\.rope-page\[data-rope-over\] \{\s*overflow-y: auto;\s*touch-action: pan-y pinch-zoom;/);
    expect(screen).toContain('s.toggleAttribute("data-rope-over", end - words.offsetTop > room.clientHeight + 1);');
  });

  it("starts under the bar on a phone on its side, where what does not fit goes down and never up behind the bar", () => {
    // 768 wide and wider the column is centred, and a phone on its side (964 by 434) is as wide: the name of the prayer and
    // its words stood above the page, where nothing brings them down (January 1, 2027).
    const wide = css.slice(css.indexOf("/* The rope's page on a computer"), css.indexOf("/* The words and the controls alike stand on the halo there"));
    const column = /\n \.rope-words \{([^}]*)\}/.exec(wide)![1];
    expect([...column.matchAll(/align-content: ([^;]+);/g)].at(-1)![1]).toBe("safe center");
    expect(column).toMatch(/grid-template-rows: minmax\(0\.75rem, 2\.5rem\) auto/);
  });

  it("closes its spaces up together on a short screen, and the frame keeps no room of its own under it", () => {
    expect(page).toContain("grid-template-rows: minmax(0.75rem, 4rem) auto minmax(0.5rem, 0.75rem) auto minmax(0.75rem, 2.5rem) auto minmax(0.375rem, 1.5rem) auto minmax(0.5rem, 3rem) auto minmax(0, 1fr);");
    expect(page).toContain("@container rope (max-height: 31rem)");
    // No look has a picture at the foot of a page, so nothing else asks for room there.
    expect(css).toMatch(/html\.is-native \.safe-pb:has\(\.rope-page\) \{\s*padding-bottom: 0;/);
    // On the website the footer waits on every other page.
    expect(page).toMatch(/@media \(max-width: 47\.99rem\), \(hover: none\) \{\s*main:has\(\.rope-page\) ~ \[data-app-chrome\] footer \{ display: none; \}/);
  });
});

describe("the rope on a computer", () => {
  // His yes of 2026-12-19 to docs/plans/v2.1/rope-arc/desktop.jpg: the words and the rope together in the middle of the
  // window, the rope half as large again beside the words and never under them, its ends fading into the dark.
  const css = read("app/globals.css");
  const block = css.slice(css.indexOf("/* The rope's page on a computer"), css.indexOf("/* The words and the controls alike stand on the halo there"));

  it("stands half as large again beside the words, the knot in hand 480px past the column's start", () => {
    expect(ARC_COMPUTER).toEqual({ zoom: 1.5, maxDegrees: 62, gap: 480, fade: 170 });
    expect(block).toContain("--rope-column: max(2rem, 50vw - 406px);");
    expect(block).toContain("inset-inline-start: calc(var(--rope-column) + 350px);");
    expect(screen).toContain("export const ARC_COMPUTER_APEX_PX = 130;");
    expect(350 + 130).toBe(ARC_COMPUTER.gap);
    // The end's cross stands where the knot in hand was: its middle at the same place.
    expect(block).toContain("inset-inline-start: calc(var(--rope-column) + 430px);");
    expect(430 + 50).toBe(ARC_COMPUTER.gap);
    // The arc never reaches past its box at the angle it stops at (the knot's half width, half as large again, 114px).
    const reach = 130 + ROPE_ARC.radius * ARC_COMPUTER.zoom * (1 - Math.cos((ARC_COMPUTER.maxDegrees * Math.PI) / 180)) + 114;
    expect(reach).toBeLessThan(470);
    expect(screen).toContain("export const ARC_COMPUTER_BOX_PX = 470;");
  });

  it("fills the window under the menu bar with the count at its middle, the page's name for screen readers only", () => {
    expect(block).toMatch(/\.rope-page \{\s*--rope-bar: 73px;/);
    expect(block).toMatch(/display: flex;\s*flex-direction: column;\s*justify-content: center;\s*height: auto;\s*min-height: calc\(100svh - var\(--rope-bar\)\);\s*padding-block: 2rem 3rem;/);
    expect(block).toContain("align-content: center;");
    expect(screen).toContain("md:block md:sr-only native-md-hidden");
  });

  it("fades its ends into the dark and stops before it would turn back, its words on the plain ground", () => {
    expect(block).toContain("mask-image: linear-gradient(180deg, transparent, #000 170px, #000 calc(100% - 170px), transparent);");
    expect(screen).toContain("const maxF = computer ? (ARC_COMPUTER.maxDegrees * Math.PI) / 180 : Infinity;");
    expect(screen).toContain("if (Math.abs(f) + reach > place.maxF + 1e-9) return;");
    expect(screen).toContain("const reach = piece === \"cord\" ? (0.5 * ROPE_ARC.place) / ROPE_ARC.radius : 0;");
    expect(block).toMatch(/\[data-rope-look="side"\] \.doctrine-shadow,\s*html\[data-reading-mode="parchment"\] \[data-rope-look="side"\] \.doctrine-shadow \{\s*text-shadow: none;/);
  });

  it("is drawn from its own sharper pictures, three times the CSS size, every piece at every angle", () => {
    for (const skin of ROPE_SKINS) {
      const map = ropeArcSprites(skin, true);
      expect(map.scale).toBe(3);
      for (const pass of ["dark", "lit"] as const) {
        const file = path.join(ROOT, "public", ropeArcArt(skin, pass, true));
        expect(fs.existsSync(file), `${skin} ${pass} @3x`).toBe(true);
        expect(fs.statSync(file).size, `${skin} ${pass} @3x`).toBeLessThan(400_000);
        expect(Object.keys(map[pass].sprites).sort()).toEqual(["0", "1", "2", "3", "bead", "cord"]);
      }
    }
    expect(screen).toContain('ropePicture(ropeArcArt(skin, "dark", computer))');
  });
});
