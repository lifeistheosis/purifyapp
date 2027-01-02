import fs from "node:fs";
import path from "node:path";

import sharp from "sharp";
import { describe, expect, it } from "vitest";

import rows from "@/data/calendar/profiled-saints.json";
import { COVER_ART } from "@/lib/reading/coverArt";
import type { SaintBrief } from "@/lib/saints/brief";
import { ICON_RIGHTS, MISSING_ATTRIBUTION, UNVERIFIED_ICONS } from "@/lib/saints/iconRights";
import { SITE_URL } from "@/lib/site";
import { SAINT_WORDS_SLUGS } from "@/lib/today/saintWords";
import { allSayings } from "@/lib/today/saying";

import {
  APP_ONLY_ICONS,
  BAND_PORTRAIT,
  bandPoint,
  faceRows,
  COVER_FACES,
  DESERT_FATHERS,
  ICON_FOCUS,
  PORTRAIT_FADE,
  SAINT_FACES,
  SAYING_FACES,
  SHAREABLE_ICONS,
  coverFile,
  faceShift,
  iconPoint,
  placePortrait,
  portraitFade,
  quoteFace,
  saintPicture,
  sayingFace,
  standsOn,
} from "../saintFaces";

// The day's saint's face on Today (1.8, the owner's round 12: "St. John
// Chrysostom" himself): his cover portrait where there is one, else the icon
// the app carries, else no picture.

const BRIEFS = rows as SaintBrief[];
/** Every carried icon that may stand beside words: on a card too, or on the app's own screen alone. */
const RECORDED: ReadonlySet<string> = new Set([...SHAREABLE_ICONS, ...APP_ONLY_ICONS]);
const brief = (slug: string) => BRIEFS.find((s) => s.slug === slug)!;

describe("the faces Today knows", () => {
  it("are the streamed cover portraits of the reading room, saint by saint", () => {
    const streamed = Object.fromEntries(
      Object.entries(COVER_ART)
        .filter(([, art]) => art.kind === "streamed")
        .map(([slug, art]) => [slug, art.focusY]),
    );
    expect(
      SAINT_FACES,
      "lib/today/saintFaces.ts is behind lib/reading/coverArt.ts: copy each streamed cover's slug and focusY",
    ).toEqual(streamed);
  });

  it("each live where the covers' registry says, on the website's side of the build", () => {
    for (const slug of Object.keys(SAINT_FACES)) {
      expect(COVER_ART[slug].file, slug).toBe(coverFile(slug));
      expect(fs.existsSync(path.join(process.cwd(), "public", coverFile(slug))), slug).toBe(true);
    }
  });
});

describe("the saint's band picture", () => {
  it("is his cover portrait, with his icon for when it cannot be had", () => {
    expect(saintPicture(brief("john-chrysostom"), false)).toEqual({
      kind: "cover",
      src: "/covers/authors/john-chrysostom.v1.jpg",
      avif: "/covers/authors/john-chrysostom.v1.avif",
      fallback: "/saints/icons/john-chrysostom.v2.jpg",
      focusY: 20,
    });
  });

  it("is asked of the website in the apps, as the reading room's covers are", () => {
    const pic = saintPicture(brief("john-chrysostom"), true);
    expect(pic).toMatchObject({ kind: "cover", src: `${SITE_URL}/covers/authors/john-chrysostom.v1.jpg` });
    // The icon he falls back to is the app's own, there with no signal.
    expect(pic?.kind === "cover" ? pic.fallback : null).toBe("/saints/icons/john-chrysostom.v2.jpg");
  });

  it("is his cover alone when the app carries no icon of him", () => {
    // No saint with a cover portrait is without his icon now (St Jerome stood
    // here until build 93 note 12 gave him one, St Hosius until its note 1), so
    // the case is a saint's brief with its icon taken away.
    const bare = { ...brief("hosius-of-cordova"), iconUrl: undefined };
    expect(saintPicture(bare, false)).toMatchObject({ kind: "cover", fallback: null });
  });

  it("is one picture everywhere for St Hosius: his books' painting, on his page as on his round", () => {
    // The arbiter's word (2026-11-11, build 93 note 1): by the covers' rule for
    // a Western saint the East did not paint, his books' painting of about 1879
    // is his icon too, cut from the same file, so the plate under his name is gone.
    const icon = "/saints/icons/hosius-of-cordova.v2.jpg";
    expect(brief("hosius-of-cordova").iconUrl).toBe(icon);
    expect(saintPicture(brief("hosius-of-cordova"), false)).toMatchObject({ kind: "cover", src: "/covers/authors/hosius-of-cordova.v1.jpg", fallback: icon });
    expect(ICON_RIGHTS["hosius-of-cordova.v2.jpg"]).toMatchObject({ status: "verified", artist: "Ángel María de Barcia Pavón", workDate: "c. 1879", license: "Public domain" });
    expect(fs.existsSync(path.join(process.cwd(), "public", icon))).toBe(true);
  });

  it("is his icon when he has no cover portrait", () => {
    const icon = BRIEFS.find((s) => s.iconUrl && !(s.slug in SAINT_FACES))!;
    expect(saintPicture(icon, false)).toEqual({ kind: "icon", src: icon.iconUrl, focusY: ICON_FOCUS });
  });

  it("is none for a saint with neither, and for no saint", () => {
    const bare = BRIEFS.find((s) => !s.iconUrl && !(s.slug in SAINT_FACES))!;
    expect(bare).toBeDefined();
    expect(saintPicture(bare, false)).toBeNull();
    expect(saintPicture(null, false)).toBeNull();
  });
});

// His face when his words are shared as a picture (1.8, round 3 r3-11): where
// the face is on each cover and which way he looks, so the Portrait stands
// him on the side he looks from and the Seal is cut round his face.
describe("his face on the picture of his words", () => {
  // The picture the app carries for St John, for when his cover cannot be had (sheet r3-23, card 1).
  const CHRYSOSTOM_MOSAIC = { src: "/saints/icons/john-chrysostom.v2.jpg", point: [0.53, 0.39], looks: "ahead" };

  it("is placed on every cover Today knows, and on no other", () => {
    expect(Object.keys(COVER_FACES).sort()).toEqual(Object.keys(SAINT_FACES).sort());
    for (const [slug, [x, y, looks]] of Object.entries(COVER_FACES)) {
      expect(x, slug).toBeGreaterThan(0);
      expect(x, slug).toBeLessThan(1);
      expect(y, slug).toBeGreaterThan(0);
      expect(y, slug).toBeLessThan(0.6);
      expect(["left", "right", "ahead"], slug).toContain(looks);
    }
    // The sheet's own, kept; St Augustine looks up to the right, to the light.
    expect(COVER_FACES["john-chrysostom"]).toEqual([0.3, 0.25, "left"]);
    expect(COVER_FACES["augustine-of-hippo"][2]).toBe("right");
  });

  it("is his cover, asked of the website in the apps, where it is", () => {
    const chrysostom = brief("john-chrysostom");
    expect(quoteFace(chrysostom, false)).toEqual({ src: "/covers/authors/john-chrysostom.v1.jpg", point: [0.3, 0.25], looks: "left", fallback: CHRYSOSTOM_MOSAIC });
    expect(quoteFace(chrysostom, true)?.src).toBe(`${SITE_URL}/covers/authors/john-chrysostom.v1.jpg`);
  });

  it("falls back only to a carried icon whose rights are recorded, never one in the debt", () => {
    for (const file of RECORDED) {
      expect(ICON_RIGHTS[file], file).toBeDefined();
      expect(MISSING_ATTRIBUTION, file).not.toContain(file);
    }
    // St John Chrysostom's carried icon is the Hosios Loukas mosaic since sheet r3-23, its rights
    // recorded: with no signal it is his face, never the cross.
    expect(quoteFace(brief("john-chrysostom"), true)?.fallback).toEqual(CHRYSOSTOM_MOSAIC);
    // St Cyprian has no cover; his icon's rights are recorded, so it is his face.
    expect(quoteFace(brief("cyprian-of-carthage"), true)).toEqual({ src: "/saints/icons/cyprian-of-carthage.jpg", point: [0.49, 0.32], looks: "ahead", fallback: null });
    // A saint with neither a cover nor a recorded icon has none.
    const none = BRIEFS.find((s) => !(s.slug in SAINT_FACES) && !(s.iconUrl && RECORDED.has(s.iconUrl.replace("/saints/icons/", ""))))!;
    expect(quoteFace(none, false)).toBeNull();
    expect(quoteFace(null, false)).toBeNull();
  });

  it("is known for every saint whose words Today shows, St Alexander of Alexandria too since his picture was cleared", () => {
    const faceless = SAINT_WORDS_SLUGS.filter((slug) => !quoteFace(brief(slug), false));
    expect(faceless).toEqual([]);
  });
});

// The face beside the words on Today's bands (round 3 r3-21, the owner's pick
// A): which side he stands on, and where his portrait stands in the band.
describe("the speaker on a band", () => {
  it("stands on the side he looks from, so he looks into his words", () => {
    expect(standsOn("left")).toBe("right");
    expect(standsOn("right")).toBe("left");
    // One who faces us keeps the end, where the saint's face stood before: the right, or the left in Arabic and Urdu.
    expect(standsOn("ahead")).toBe("right");
    expect(standsOn("ahead", true)).toBe("left");
    // St John Chrysostom looks left, St Antony right, as the sheet drew them.
    expect(standsOn(COVER_FACES["john-chrysostom"][2])).toBe("right");
    expect(standsOn(COVER_FACES["anthony-the-great"][2])).toBe("left");
  });

  it("lands his face where the sheet set it: a third of the way down, 78% across on the right, 20% on the left", () => {
    const band = { width: 358, height: 216 };
    const [cx, cy] = COVER_FACES["john-chrysostom"];
    const p = placePortrait(band, [cx, cy], "right");
    // The sheet's own figures: 1.45 times the band, four wide by five tall.
    expect(p.height).toBeCloseTo(216 * BAND_PORTRAIT.zoom, 6);
    expect(p.width).toBeCloseTo(p.height * 0.8, 6);
    expect(p.left + cx * p.width).toBeCloseTo(0.78 * 358, 6);
    expect(p.top + cy * p.height).toBeCloseTo(0.33 * 216, 6);
    const [ax, ay] = COVER_FACES["anthony-the-great"];
    const q = placePortrait({ width: 358, height: 243 }, [ax, ay], "left");
    expect(q.left + ax * q.width).toBeCloseTo(0.2 * 358, 6);
    expect(q.top + ay * q.height).toBeCloseTo(0.33 * 243, 6);
  });

  it("covers the band from top to foot and reaches its edge on his side, his face never cut, on every cover", () => {
    for (const band of [
      { width: 358, height: 216 },
      { width: 358, height: 300 },
      { width: 358, height: 460 },
      { width: 310, height: 216 },
    ]) {
      for (const [slug, [x, y, looks]] of Object.entries(COVER_FACES)) {
        for (const side of [standsOn(looks), standsOn(looks, true)]) {
          const p = placePortrait(band, [x, y], side);
          const why = `${slug} ${side} ${band.width}x${band.height}`;
          expect(p.top, why).toBeLessThanOrEqual(0);
          expect(p.top + p.height, why).toBeGreaterThanOrEqual(band.height - 1e-9);
          if (side === "right") expect(p.left + p.width, why).toBeGreaterThanOrEqual(band.width - 1e-9);
          else expect(p.left, why).toBeLessThanOrEqual(0);
          // His face well inside the band.
          const fx = p.left + x * p.width;
          const fy = p.top + y * p.height;
          expect(fx, why).toBeGreaterThan(0.1 * band.width);
          expect(fx, why).toBeLessThan(0.9 * band.width);
          expect(fy, why).toBeGreaterThan(0.15 * band.height);
          expect(fy, why).toBeLessThan(0.6 * band.height);
        }
      }
    }
  });

  it("stands an icon of many from its own top, so Christ at its head is whole on every width", () => {
    const face = sayingFace({ attribution: "Abba Isaac" }, true)!;
    expect(face.src).toBe("/saints/icons/fathers-of-sinai.jpg");
    // The card as it stood on phones of 360 and 434, a tablet of 834 and the website: Christ's head is the icon's first 8%.
    for (const band of [{ width: 318, height: 412 }, { width: 392, height: 341 }, { width: 718, height: 230 }, { width: 838, height: 230 }]) {
      const p = placePortrait(band, bandPoint(face.src, face.point), standsOn(face.looks), 618 / 800);
      expect(p.top, `${band.width}x${band.height}`).toBe(0);
    }
    // One man's portrait is placed by his face, as before.
    expect(bandPoint("/covers/authors/anthony-the-great.v1.jpg", [0.5, 0.3])).toEqual([0.5, 0.3]);
  });

  // On January 4, 2027 the round button lay on the last face of the fourth row, on every tablet, and at 434 its edge did.
  it("has no face of an icon of many under the share button, at any width and for any length of saying", () => {
    const band = fs.readFileSync(path.join(process.cwd(), "components/today/SpeakerBand.tsx"), "utf8");
    expect(band).toContain("size-[30px]");
    expect(band).toContain('side ? "bottom-2.5 right-2.5"');
    const src = "/saints/icons/fathers-of-sinai.jpg";
    const rows = faceRows(src)!;
    expect(rows.length).toBe(5);
    const covered: string[] = [];
    let most = 0;
    for (let width = 300; width <= 900; width += 2)
      for (let height = 216; height <= 470; height++) {
        const was = placePortrait({ width, height }, bandPoint(src, [0.46, 0.29]), "right", 618 / 800);
        const p = placePortrait({ width, height }, bandPoint(src, [0.46, 0.29]), "right", 618 / 800, rows);
        if (p.top !== 0 || p.height < height || p.left + p.width < width - 0.01) covered.push(`${width}x${height} does not cover the band`);
        if (rows.some(([a, b]) => b * p.height > height - 40 && a * p.height < height - 10)) covered.push(`${width}x${height}`);
        most = Math.max(most, Math.abs(p.height / was.height - 1));
      }
    expect(covered).toEqual([]);
    // It is the same icon to the eye: never an eighth larger or smaller than it was.
    expect(most).toBeLessThan(0.125);
    // One speaker's own portrait is not touched.
    expect(faceRows("/covers/authors/anthony-the-great.v1.jpg")).toBeNull();
  });

  it("stops growing once it is as wide as the band, so a long saying does not make a giant of him", () => {
    const tall = placePortrait({ width: 358, height: 400 }, [0.5, 0.3], "right");
    expect(tall.width).toBeCloseTo(358, 6);
    expect(tall.height).toBeCloseTo(358 / 0.8, 6);
    // Taller still, it only covers the band.
    expect(placePortrait({ width: 358, height: 520 }, [0.5, 0.3], "right").height).toBe(520);
  });
});

// The picture's own inner edge stood inside the fade on a band wide for its height, so he began in one upright line
// beside the words: St John Chrysostom's two days on a 434 px phone, and all 213 days with a face on a tablet
// (2026-12-28). The bands' widths are the app's own, measured: phones of 360, 390 and 434, then the website's band in
// its row at 1024 and at 1280 and wider, its column at 834, and the app's on a tablet of 834. The heights are what the
// year's words make them, 216 to 617.
describe("the fade across a portrait", () => {
  const WIDTHS = [317.5, 347.5, 391.5, 302.3, 379.3, 612, 717.5];
  const HEIGHTS = [216, 224, 241, 259, 300, 380, 451, 555, 617];
  const steps = (mask: string) => [...mask.matchAll(/rgb\(0 0 0(?: \/ ([\d.]+))?\) ([\d.]+)%/g)].map((m) => [Number(m[2]), m[1] === undefined ? 1 : Number(m[1])] as const);
  /** How much of him shows at `at` percent of the band's width from the side the words are on. */
  const shows = (fade: readonly (readonly [number, number])[], at: number) => {
    if (at <= fade[0][0]) return fade[0][1];
    for (let i = 1; i < fade.length; i++) {
      const [[a, x], [b, y]] = [fade[i - 1], fade[i]];
      if (at <= b) return x + ((at - a) / (b - a)) * (y - x);
    }
    return fade[fade.length - 1][1];
  };
  const faces = async () => [
    ...Object.entries(COVER_FACES).map(([slug, [x, y, looks]]) => ({ who: slug, point: [x, y] as const, sides: [standsOn(looks), standsOn(looks, true)], aspect: 0.8 })),
    ...(await Promise.all(
      [...RECORDED].map(async (file) => {
        const { width, height } = await sharp(path.join(process.cwd(), "public/saints/icons", file)).metadata();
        return { who: file, point: iconPoint(file) ?? ([0.5, ICON_FOCUS / 100 + 0.04] as const), sides: [standsOn("ahead"), standsOn("ahead", true)], aspect: width! / height! };
      }),
    )),
  ];

  it("is the style sheet's own, step for step, where the picture reaches past it", () => {
    const css = fs.readFileSync(path.join(process.cwd(), "app/globals.css"), "utf8");
    for (const side of ["right", "left"]) {
      const mask = new RegExp(`\\n\\.today-face-${side} \\{\\s*-webkit-mask-image: ([^;]+);`).exec(css)?.[1] ?? "";
      expect(steps(mask), side).toEqual(PORTRAIT_FADE.map((s) => [...s]));
    }
  });

  it("begins from nothing at the picture's own edge: no face shows a line, on any band, on either side", async () => {
    let mended = 0;
    let kept = 0;
    for (const { who, point, sides, aspect } of await faces()) {
      for (const width of WIDTHS) {
        for (const height of HEIGHTS) {
          for (const side of sides) {
            const place = placePortrait({ width, height }, point, side, aspect);
            const why = `${who} ${side} ${width}x${height}`;
            const own = portraitFade({ width }, place, side);
            const fade = own ? steps(own) : PORTRAIT_FADE;
            const across = (x: number) => ((side === "right" ? x : width - x) / width) * 100;
            const edge = across(side === "right" ? place.left : place.left + place.width);
            // Nothing of him at his edge, and still next to nothing a pixel in.
            expect(shows(fade, edge), why).toBeLessThan(0.001);
            expect(shows(fade, edge + 100 / width), why).toBeLessThan(0.05);
            // All of him at the middle of his face, which keeps its place.
            expect(shows(fade, across(place.left + point[0] * place.width)), why).toBe(1);
            if (own) {
              mended += 1;
              expect(own, why).toMatch(new RegExp(`^linear-gradient\\(to ${side}, rgb\\(0 0 0 / 0\\) `));
              expect(edge, why).toBeGreaterThan(55);
            } else {
              kept += 1;
              expect(edge, why).toBeLessThanOrEqual(55);
            }
          }
        }
      }
    }
    expect(mended).toBeGreaterThan(100);
    expect(kept).toBeGreaterThan(100);
  });

  it("is worn by the band's portrait, on both engines", () => {
    const portrait = fs.readFileSync(path.join(process.cwd(), "components/today/FacePortrait.tsx"), "utf8");
    expect(portrait).toContain("const fade = size && place ? portraitFade(size, place, side) : null;");
    expect(portrait).toContain("style={fade ? { WebkitMaskImage: fade, maskImage: fade } : undefined}");
  });
});

// Who stands beside a saying of the Desert Fathers (r3-21 A): one small map,
// so a picture checked later is one entry. The owner's picks of sheet r3-22:
// card 2 for Abba Moses, card 6 for Abba Isaac and any Father with no picture
// of his own.
describe("the Fathers beside their sayings", () => {
  const ANTONY = { src: "/covers/authors/anthony-the-great.v1.jpg", point: [0.48, 0.3], looks: "right", fallback: null };
  const MOSES = { src: "/saints/icons/moses-the-black.v2.jpg", point: [0.49, 0.27], looks: "ahead", seal: [0.49, 0.27, 0.41], fallback: null };
  const SINAI = { src: "/saints/icons/fathers-of-sinai.jpg", point: [0.46, 0.29], looks: "ahead", seal: [0.46, 0.29, 0.29], fallback: null };

  it("is St Antony's cover beside each of his sayings, the one Abba Isaac tells among them", () => {
    const his = allSayings().filter((s) => s.speaker === "anthony-the-great");
    expect(his.length).toBe(8);
    for (const s of his) expect(sayingFace(s, false), s.attribution).toEqual(ANTONY);
    expect(his.some((s) => s.attribution.includes("Abba Isaac"))).toBe(true);
    // Asked of the website in the apps, as the reading room's covers are.
    expect(sayingFace(his[0], true)?.src).toBe(`${SITE_URL}/covers/authors/anthony-the-great.v1.jpg`);
  });

  it("is the fresco of St Moses the Ethiopian beside Abba Moses, cut round his face as the sheet cut it", () => {
    const his = allSayings().filter((s) => s.attribution === "Abba Moses");
    expect(his.length).toBe(3);
    for (const s of his) expect(sayingFace(s, false), s.text).toEqual(MOSES);
    // The app carries it, so it is the same with no signal.
    expect(sayingFace(his[0], true)).toEqual(MOSES);
  });

  it("is the Fathers of Sinai beside Abba Isaac, of whom no icon exists, and beside any Father with no picture of his own", () => {
    const isaac = allSayings().find((s) => s.attribution === "Abba Isaac")!;
    expect(sayingFace(isaac, false)).toEqual(SINAI);
    expect(sayingFace({ attribution: "An elder of Scetis" }, false)).toEqual(SINAI);
    expect(SAYING_FACES[DESERT_FATHERS]).toEqual({ icon: "fathers-of-sinai.jpg" });
    // Never St Isaac the Syrian, another man three centuries later.
    const named = Object.values(SAYING_FACES).map((f) => ("icon" in f ? f.icon : f.cover));
    expect(named.filter((n) => n.startsWith("isaac-the-syrian")), "St Isaac the Syrian's icon, by any of its names").toEqual([]);
  });

  it("names only pictures that are checked: a cover of the reading room, or an icon opened, public domain and recorded", () => {
    for (const [who, face] of Object.entries(SAYING_FACES)) {
      if ("cover" in face) {
        expect(face.cover in COVER_FACES && face.cover in SAINT_FACES, who).toBe(true);
        continue;
      }
      expect(RECORDED.has(face.icon), who).toBe(true);
      const row = ICON_RIGHTS[face.icon];
      expect(row?.status, who).toBe("verified");
      expect(row?.license, who).toBe("Public domain");
      expect(row && "evidenceUrl" in row ? row.evidenceUrl : "", who).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
      expect(fs.existsSync(path.join(process.cwd(), "public/saints/icons", face.icon)), who).toBe(true);
    }
  });

  it("gives St Moses's own page the checked fresco in place of the modern icon with no rights", () => {
    const moses = brief("moses-the-ethiopian");
    expect(moses.iconUrl).toBe("/saints/icons/moses-the-black.v2.jpg");
    expect(quoteFace(moses, false)).toEqual(MOSES);
    expect(fs.existsSync(path.join(process.cwd(), "public/saints/icons/moses-the-black.jpg"))).toBe(false);
  });

  it("takes a Father's picture as one entry, has the cross where none stands, and refuses an icon whose rights are not recorded", () => {
    const moses = allSayings().find((s) => s.attribution === "Abba Moses")!;
    const isaac = allSayings().find((s) => s.attribution === "Abba Isaac")!;
    const recorded = "pimen-the-great.jpg";
    expect(SHAREABLE_ICONS.has(recorded)).toBe(true);
    // One entry: a recorded icon with no face placed by eye stands by the head of a standing figure.
    const withIsaac = { ...SAYING_FACES, "Abba Isaac": { icon: recorded } };
    expect(sayingFace(isaac, false, withIsaac)).toEqual({ src: `/saints/icons/${recorded}`, point: [0.5, ICON_FOCUS / 100 + 0.04], looks: "ahead", fallback: null });
    // With no entry and no picture for all the Fathers, the cross.
    const { [DESERT_FATHERS]: _all, ...own } = SAYING_FACES;
    void _all;
    expect(sayingFace(isaac, false, own)).toBeNull();
    // St Antony keeps his own whatever stands for the rest.
    expect(sayingFace(allSayings()[0], false, own)).toEqual(ANTONY);
    // An icon in the rights debt is no face, whatever an entry says: never a stand-in.
    const unsettled = Object.keys(UNVERIFIED_ICONS)[0];
    if (unsettled) expect(sayingFace(moses, false, { "Abba Moses": { icon: unsettled } })).toBeNull();
  });
});

// The faces for the saints' words (round 3 sheet r3-23, the owner's picks):
// each the picture his own page shows too, cut and placed as the sheet cut it.
describe("the faces for the saints' words", () => {
  const PICKS = {
    "john-chrysostom": "john-chrysostom.v2.jpg",
    "cyril-of-jerusalem": "cyril-of-jerusalem.v2.jpg",
    "photius-the-great": "photius-the-great.v2.jpg",
    "justinian-the-great": "justinian-the-great.v2.jpg",
  } as const;

  it("is each saint's own picture on his page, opened, public domain and recorded, in place of the file with no source", () => {
    for (const [slug, file] of Object.entries(PICKS)) {
      expect(brief(slug).iconUrl, slug).toBe(`/saints/icons/${file}`);
      const row = ICON_RIGHTS[file];
      expect(row?.status, slug).toBe("verified");
      expect(row?.license, slug).toBe("Public domain");
      expect(row && "evidenceUrl" in row ? (row.evidenceUrl ?? "").startsWith("https://commons.wikimedia.org/wiki/File:") : false, slug).toBe(true);
      expect(RECORDED.has(file), slug).toBe(true);
      expect(fs.existsSync(path.join(process.cwd(), "public/saints/icons", file.replace(".v2.jpg", ".jpg"))), `${slug}: the old file is gone`).toBe(false);
    }
  });

  it("stands beside the words of St Cyril, St Photius and St Justinian, the face and its circle as the sheet cut them", () => {
    expect(quoteFace(brief("cyril-of-jerusalem"), false)).toEqual({ src: "/saints/icons/cyril-of-jerusalem.v2.jpg", point: [0.42, 0.32], looks: "ahead", seal: [0.42, 0.32, 0.49], fallback: null });
    expect(quoteFace(brief("photius-the-great"), false)).toEqual({ src: "/saints/icons/photius-the-great.v2.jpg", point: [0.52, 0.3], looks: "ahead", seal: [0.52, 0.3, 0.32], fallback: null });
    expect(quoteFace(brief("justinian-the-great"), false)).toEqual({ src: "/saints/icons/justinian-the-great.v2.jpg", point: [0.5, 0.27], looks: "ahead", seal: [0.5, 0.27, 0.51], fallback: null });
    // Carried, so the same with no signal.
    expect(quoteFace(brief("photius-the-great"), true)?.src).toBe("/saints/icons/photius-the-great.v2.jpg");
  });

  it("keeps St John Chrysostom's streamed cover online, and the mosaic for when it cannot be had", () => {
    const face = quoteFace(brief("john-chrysostom"), true);
    expect(face?.src).toBe(`${SITE_URL}/covers/authors/john-chrysostom.v1.jpg`);
    expect(face?.fallback).toEqual({ src: "/saints/icons/john-chrysostom.v2.jpg", point: [0.53, 0.39], looks: "ahead" });
  });

  it("shows St Alexander of Alexandria's engraving, cleared on 2026-11-11, where his words kept the cross (build 93 note 1)", () => {
    expect(quoteFace(brief("alexander-of-alexandria"), false)).toEqual({ src: "/saints/icons/alexander-of-alexandria.jpg", point: [0.48, 0.36], looks: "ahead", fallback: null });
    // Carried, so the same with no signal.
    expect(quoteFace(brief("alexander-of-alexandria"), true)?.src).toBe("/saints/icons/alexander-of-alexandria.jpg");
  });
});

// A face in a small round frame (1.9, build 89 note 2). Beside the studies
// that quote him, St Basil's face stood half out of its frame: the frame was
// cut about the portrait's middle, and his portrait has him at its right.
// What a reader would notice if this broke: a Father's vestment in the frame
// and his face cut by its edge, or the frame showing past the picture's side.
describe("a face in a small round frame", () => {
  /** The frame brings a portrait this close in Theology's rows and on its shelf of faces. */
  const ZOOM = 1.4;

  it("leaves a portrait that has him in its middle where it was", () => {
    expect(faceShift(0.5, ZOOM)).toBe(0);
    expect(faceShift(0.5, 1)).toBe(0);
  });

  it("has no room to move a portrait it does not bring closer", () => {
    for (const across of [0.2, 0.74, 0.9]) expect(faceShift(across, 1)).toBeCloseTo(0, 10);
  });

  it("brings every cover's face nearer the middle, and never shows past the picture's side", () => {
    const faces = Object.entries(COVER_FACES);
    expect(faces.length).toBeGreaterThan(40);
    for (const [slug, [across]] of faces) {
      const shift = faceShift(across, ZOOM);
      // Where his face stands across the frame: it was (across - 0.5) * zoom from the middle.
      const now = across + shift;
      const before = 0.5 + (across - 0.5) * ZOOM;
      expect(Math.abs(now - 0.5), slug).toBeLessThanOrEqual(Math.abs(before - 0.5) + 1e-9);
      // Inside the frame's circle with room about it: its middle three fifths.
      expect(now, slug).toBeGreaterThanOrEqual(0.3);
      expect(now, slug).toBeLessThanOrEqual(0.7);
      // The picture's two sides are still at or past the frame's.
      expect(across - ZOOM * across + shift, slug).toBeLessThanOrEqual(1e-9);
      expect(across + ZOOM * (1 - across) + shift, slug).toBeGreaterThanOrEqual(1 - 1e-9);
    }
    // St Basil, who stands at his portrait's right: from 0.84 of the way across to 0.64.
    expect(COVER_FACES["basil-the-great"][0] + faceShift(COVER_FACES["basil-the-great"][0], ZOOM)).toBeCloseTo(0.636, 3);
  });

  it("is what Theology's faces are cut by, and only where a face's place is known", () => {
    const read = (file: string) => fs.readFileSync(path.join(process.cwd(), file), "utf8");
    const face = read("components/today/SaintFace.tsx");
    expect(face).toContain("const fx = cover && across !== undefined ? across : null;");
    expect(face).toContain("transform: `translateX(${+(faceShift(fx, zoom) * 100).toFixed(2)}%) scale(${zoom})`,");
    // Left out, the frame is cut about the middle, as it always was.
    expect(face).toContain("? { transform: `scale(${zoom})`, transformOrigin: `50% ${focusY}%` }");
    expect(read("components/theology/FatherFace.tsx")).toContain("across={father?.slug ? COVER_FACES[father.slug]?.[0] : undefined}");
    expect(read("components/theology/FathersShelf.tsx")).toContain("across={COVER_FACES[f.slug]?.[0]}");
    // Today's saint in his window's round frame too (1.9, Theology's T5: it
    // was cut about the portrait's middle, so St Basil stood at its edge).
    expect(read("components/today/SaintWindow.tsx")).toContain("zoom={1.4} across={COVER_FACES[saint.slug]?.[0]}");
    // A picture is not mirrored: its frame keeps its direction in Arabic.
    expect(read("components/theology/FatherFace.tsx")).toMatch(/aria-hidden\s+dir="ltr"/);
  });
});
