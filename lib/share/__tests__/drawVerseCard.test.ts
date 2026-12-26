import fs from "node:fs";

import { describe, expect, it } from "vitest";

import { paintPicture, paintQuote, type LoadedImage, type PaintEnv } from "@/lib/share/drawVerseCard";
import {
  DEFAULT_STYLE,
  ICON,
  MAX_ENLARGE,
  QUOTE_LOOKS,
  QUOTE_STYLE,
  planPicture,
  planQuote,
  type Measure,
  type PictureStyle,
  type QuoteLayout,
  type QuoteMeasure,
  type QuotePicture,
  type QuoteSubject,
  type Shape,
} from "@/lib/share/verseCard";

/**
 * The drawing, watched on a stand-in canvas: every call is written down with
 * the font and the opacity it was made in, so a test can say where each
 * letter and each picture went. The picture's own rule, that an icon is
 * never written over, and its signature at the foot are held here, on what
 * is actually painted, and not only on the plan.
 */
type Call = { op: string; args: unknown[]; font: string; alpha: number; direction: string };

const size = (font: string) => Number(/(\d+(?:\.\d+)?)px/.exec(font)?.[1] ?? 10);
const measure: Measure = (text, s) => text.length * s * 0.5;

function standIn() {
  const calls: Call[] = [];
  // A canvas takes the page's direction until it is told: here a page in Arabic.
  const state: Record<string, unknown> = { font: "10px serif", globalAlpha: 1, fillStyle: "#000", textAlign: "start", direction: "rtl" };
  const ctx = new Proxy(state, {
    get(target, prop: string) {
      if (prop in target) return target[prop];
      return (...args: unknown[]) => {
        calls.push({ op: prop, args, font: String(target.font), alpha: Number(target.globalAlpha), direction: String(target.direction) });
        if (prop === "measureText") return { width: measure(String(args[0]), size(String(target.font))) };
        if (prop === "createLinearGradient" || prop === "createRadialGradient") return { addColorStop() {} };
        return undefined;
      };
    },
    set(target, prop: string, value) {
      target[prop] = value;
      return true;
    },
  }) as unknown as CanvasRenderingContext2D;
  return { ctx, calls };
}

const faces = { serif: "Lora, serif", sans: "DM Sans, sans-serif" };
const picture = (width: number, height: number): LoadedImage => ({ source: { tag: "picture" } as unknown as CanvasImageSource, width, height });
/** The Christ look's own file (/sections/prayers.v4.jpg), which has the pixels to fill its place in every shape. */
const ICON_IMAGE = picture(1290, 1359);
const MARK_IMAGE = picture(177, 311);

const LUKE_11_13 = {
  text: "If ye then, being evil, know how to give good gifts unto your children: how much more shall your heavenly Father give the Holy Spirit to them that ask him?",
  reference: "Luke 11:13",
  note: "King James Version",
};

function paint(style: Partial<PictureStyle>, icon: LoadedImage = ICON_IMAGE) {
  const plan = planPicture(LUKE_11_13, { ...DEFAULT_STYLE, ...style }, { words: measure, reference: measure, note: measure })!;
  const { ctx, calls } = standIn();
  paintPicture(ctx, plan, faces, { look: plan.look.kind === "icon" ? icon : null, mark: MARK_IMAGE });
  const texts = calls.filter((c) => c.op === "fillText");
  const images = calls.filter((c) => c.op === "drawImage");
  return { plan, calls, texts, images };
}

describe("the picture as it is painted", () => {
  it("writes nothing over an icon: the icon above, the words under it, and no cross", () => {
    for (const look of ["christ", "trinity"]) {
      for (const shape of ["story", "square", "post"] as const) {
        const { plan, texts, images } = paint({ look, shape });
        const figure = plan.height * ICON[shape].wordsFrom;
        // One picture, the icon, inside its own part at the top.
        expect(images, `${look} ${shape}`).toHaveLength(1);
        const [, , , , , dx, dy, dw, dh] = images[0].args as number[];
        expect([dx, dw]).toEqual([0, plan.width]);
        expect(dy).toBe(0);
        expect(dy + dh).toBeLessThanOrEqual(Math.round(plan.height * ICON[shape].height));
        // Every letter set below the icon's figure: a letter's top is its baseline less its size.
        for (const call of texts) {
          const [, , y] = call.args as [string, number, number];
          expect(y - size(call.font), `${look} ${shape}: "${call.args[0]}"`).toBeGreaterThanOrEqual(figure);
        }
      }
    }
  });

  // 2.0 (his word, 2026-12-06: "ensure every single option and whole system pumps out high quality photos
  // to share"): a look's picture too small for its place was stretched to fill it, the Trinity's 1114 by
  // 870 tile 1.32 times on a story, a Father's 600 by 750 cover 1.8 times. Now it stands at the size it
  // stays sharp, in the middle at the top, its sides and its foot fading into the ground.
  it("never draws a look's picture past MAX_ENLARGE: one too small stands sharp in the middle, faded at its edges", () => {
    for (const shape of ["story", "square", "post"] as const) {
      for (const small of [picture(600, 750), picture(1114, 870)]) {
        const { plan, images } = paint({ look: "trinity", shape }, small);
        const [, , sw, sh, dx, dy, dw, dh] = images[0].args.slice(1) as number[];
        expect(Math.max(dw / sw, dh / sh), `${shape} ${small.width}x${small.height}`).toBeLessThanOrEqual(MAX_ENLARGE + 1e-9);
        expect(dy).toBe(0);
        expect(dx + dw / 2).toBeCloseTo(plan.width / 2, 6);
        expect(dy + dh).toBeLessThanOrEqual(Math.round(plan.height * ICON[shape].height));
      }
    }
    // The Trinity's tile on a story, which used to be stretched: as wide as the picture and sharp, a little short of its place.
    const { plan, images } = paint({ look: "trinity", shape: "story" }, picture(1114, 870));
    const [, , , , , , , dw, dh] = images[0].args as number[];
    expect(dw).toBe(plan.width);
    expect(dh).toBeCloseTo(870 * MAX_ENLARGE, 6);
  });

  it("lights the cross over the words on every other look", () => {
    const { plan, images, calls } = paint({ look: "light" });
    expect(images).toHaveLength(1);
    expect(images[0].args[0]).toBe(MARK_IMAGE.source);
    expect(images[0].args[2]).toBe(plan.mark!.top);
    // Above the first line of the words.
    expect(plan.mark!.top + plan.mark!.height).toBeLessThan(plan.words.top);
    expect(calls.some((c) => c.op === "save")).toBe(true);
  });

  it("sets the whole verse, line by line, then the reference and the Bible it is from", () => {
    const { plan, texts } = paint({});
    const written = texts.map((c) => String(c.args[0]));
    const verseLines = written.slice(0, plan.words.lines.length);
    expect(verseLines.join(" ")).toBe(LUKE_11_13.text);
    // The reference letter by letter, spaced, in capitals.
    expect(written.join("")).toContain("LUKE 11:13");
    expect(written).toContain("King James Version");
  });

  // Found on the live site, 2026-12-25: under Arabic and Urdu a verse in English was drawn, saved and sent
  // with its full stop at the front of its last line (".that was made").
  it("sets its words the way they run, whatever the page's language", () => {
    for (const call of paint({}).texts) expect(call.direction, String(call.args[0])).toBe("ltr");
    const arabic = { text: "فِي الْبَدْءِ كَانَ الْكَلِمَةُ.", reference: "يوحنا 1:1", note: "فاندايك" };
    const plan = planPicture(arabic, DEFAULT_STYLE, { words: measure, reference: measure, note: measure })!;
    const { ctx, calls } = standIn();
    paintPicture(ctx, plan, faces, { look: null, mark: MARK_IMAGE });
    const written = calls.filter((c) => c.op === "fillText");
    const way = (words: string) => written.find((c) => String(c.args[0]).includes(words))?.direction;
    expect([way("الْبَدْءِ"), way("يوحنا"), way("فاندايك")]).toEqual(["rtl", "rtl", "rtl"]);
    // The name at the foot is English on every picture.
    expect(written.at(-1)!.direction).toBe("ltr");
  });

  it("signs it Purify App at the foot, last and lowest", () => {
    for (const look of ["light", "horizon", "christ", "trinity", "plain"]) {
      const { plan, texts } = paint({ look });
      const foot = texts.slice(-"Purify App".length);
      expect(foot.map((c) => c.args[0]).join(""), look).toBe("Purify App");
      for (const c of foot) expect(c.args[2]).toBe(plan.foot.baseline);
      const lowest = Math.max(...texts.slice(0, -foot.length).map((c) => c.args[2] as number));
      expect(plan.foot.baseline).toBeGreaterThan(lowest);
      expect(texts.map((c) => String(c.args[0])).join("")).not.toMatch(/purifyapp\.net/i);
    }
  });

  it("sets bold capitals in the sans at its heaviest, and the serif at its reading weight", () => {
    const caps = paint({ font: "caps" }).texts[0];
    expect(caps.font).toMatch(/^800 \d+px DM Sans/);
    expect(String(caps.args[0])).toBe(String(caps.args[0]).toUpperCase());
    expect(paint({}).texts[0].font).toMatch(/^500 \d+px Lora/);
  });
});

/**
 * A quote's picture (round 3 r3-11 and r3-11b), painted on stand-ins: the
 * picture's own canvas and every layer it draws a part on. Every call and
 * every property set is written down, so a test can say no canvas filter was
 * ever used (a filter is not in every phone's web view), how the portrait was
 * toned and faded, that the flowers were multiplied in, and that the name at
 * the foot came last.
 */
type Event = { on: string; op: string; args: unknown[]; font: string; shadowBlur: number; composite: string };

function recorder(name: string, events: Event[]) {
  const state: Record<string, unknown> = { font: "10px serif", globalAlpha: 1, fillStyle: "#000", textAlign: "start", shadowBlur: 0, globalCompositeOperation: "source-over" };
  // save() and restore() keep and give back the drawing state, as a canvas does.
  const kept: Record<string, unknown>[] = [];
  const ctx = new Proxy(state, {
    get(target, prop: string) {
      if (prop in target) return target[prop];
      return (...args: unknown[]) => {
        events.push({ on: name, op: prop, args, font: String(target.font), shadowBlur: Number(target.shadowBlur), composite: String(target.globalCompositeOperation) });
        if (prop === "save") kept.push({ ...target });
        if (prop === "restore") Object.assign(target, kept.pop() ?? {});
        if (prop === "measureText") {
          const w = measure(String(args[0]), size(String(target.font)));
          return { width: w, actualBoundingBoxAscent: size(String(target.font)) * 0.7, actualBoundingBoxLeft: 0, actualBoundingBoxRight: w };
        }
        if (prop === "createLinearGradient" || prop === "createRadialGradient") return { addColorStop() {} };
        if (prop === "createImageData") return { data: new Uint8ClampedArray(Number(args[0]) * Number(args[1]) * 4) };
        if (prop === "createPattern") return { pattern: true };
        return undefined;
      };
    },
    set(target, prop: string, value) {
      events.push({ on: name, op: `set:${prop}`, args: [value], font: String(target.font), shadowBlur: Number(target.shadowBlur), composite: String(target.globalCompositeOperation) });
      target[prop] = value;
      return true;
    },
  }) as unknown as CanvasRenderingContext2D;
  return ctx;
}

const quoteMeasure: QuoteMeasure = {
  width: (font, text) => [...text].length * font.size * 0.5,
  ink: (font) => ({ ascent: font.size * 0.7, left: 0, right: font.size * 0.62 }),
};
const SUBJECT: QuoteSubject = {
  name: "St. John Chrysostom",
  head: "Golden-Mouth",
  byline: "Archbishop of Constantinople, †407",
  source: "The Paschal Homily",
  pageHead: "In his own words",
  pageRight: "November 13",
  ring: "St. John Chrysostom · †407",
  lit: "free",
};
const FACE: QuotePicture = { width: 600, height: 750, point: [0.3, 0.25], looks: "left" };
const COVER_IMAGE = picture(600, 750);
const FLOWER = picture(520, 642);

function paintQuoteOn(layout: QuoteLayout, look: string, withFace = true, shape: Shape = QUOTE_STYLE.shape, face: QuotePicture = FACE, image: LoadedImage = COVER_IMAGE) {
  const events: Event[] = [];
  let layers = 0;
  const env: PaintEnv = {
    layer: (w, h) => {
      layers += 1;
      return { canvas: { tag: `layer-${layers}`, w, h } as unknown as CanvasImageSource, ctx: recorder(`layer-${layers}`, events) };
    },
  };
  const style = { ...QUOTE_STYLE, layout, look, shape };
  const plan = planQuote({ text: "Let no one fear death, for the Saviour's death hath set us free.", reference: "x", lang: "en" }, SUBJECT, style, quoteMeasure, withFace ? face : null)!;
  const ctx = recorder("picture", events);
  paintQuote(ctx, plan, faces, { face: withFace ? image : null, mark: MARK_IMAGE, flowers: { "rose-centifolia": FLOWER, "rose-regalis": FLOWER, lavender: FLOWER, olive: FLOWER } }, withFace ? face : null, 1, env);
  return { plan, events, texts: events.filter((e) => e.on === "picture" && e.op === "fillText") };
}

describe("a quote's picture as it is painted", () => {
  it("never sets a canvas filter, in any layout or look", () => {
    for (const layout of ["portrait", "page", "seal"] as const) {
      for (const look of QUOTE_LOOKS) {
        const { events } = paintQuoteOn(layout, look.id);
        expect(events.some((e) => e.op === "set:filter"), `${layout} ${look.id}`).toBe(false);
      }
    }
    expect(fs.readFileSync("lib/share/drawVerseCard.ts", "utf8")).not.toMatch(/\.filter\s*=/);
  });

  it("draws his portrait on a layer of its own: silver by a saturation blend on Night, faded toward the words by masks", () => {
    const { events, plan } = paintQuoteOn("portrait", "night");
    const portrait = events.filter((e) => e.on === "layer-1" || e.on === "layer-2" || e.on.startsWith("layer-"));
    expect(portrait.some((e) => e.op === "drawImage" && e.args[0] === COVER_IMAGE.source)).toBe(true);
    expect(portrait.some((e) => e.op === "fillRect" && e.composite === "saturation")).toBe(true);
    expect(portrait.filter((e) => e.op === "fillRect" && e.composite === "destination-in").length).toBeGreaterThanOrEqual(2);
    // Laid into the picture in his column.
    const laid = events.find((e) => e.on === "picture" && e.op === "drawImage" && String((e.args[0] as { tag?: string }).tag ?? "").startsWith("layer-") && e.args[1] === plan.portrait!.x);
    expect(laid).toBeDefined();
  });

  it("sets every run of an English quote left to right, whatever the page's language", () => {
    for (const layout of ["portrait", "page", "seal"] as const) {
      const { events } = paintQuoteOn(layout, "night");
      const on = events.filter((e) => e.on === "picture" && (e.op === "set:direction" || e.op === "fillText"));
      // The first letter is set only once the way is said, and it is never said otherwise.
      expect(on[0]?.op, layout).toBe("set:direction");
      expect(new Set(on.filter((e) => e.op === "set:direction").map((e) => e.args[0])), layout).toEqual(new Set(["ltr"]));
    }
  });

  it("keeps his own colours on a light look, with no silver", () => {
    const { events } = paintQuoteOn("portrait", "day");
    expect(events.some((e) => e.on.startsWith("layer-") && e.op === "fillRect" && e.composite === "saturation")).toBe(false);
  });

  it("multiplies the flowers into a light ground, so their paper vanishes", () => {
    const { events, plan } = paintQuoteOn("page", "rose");
    const drawn = events.filter((e) => e.on === "picture" && e.op === "drawImage" && e.args[0] === FLOWER.source);
    expect(drawn).toHaveLength(plan.flowers.length);
    expect(drawn.every((e) => e.composite === "multiply")).toBe(true);
  });

  it("lights the one word with its glow, and the word is the one chosen", () => {
    const { texts } = paintQuoteOn("seal", "night");
    const glowing = texts.filter((e) => e.shadowBlur > 0);
    expect(glowing.length).toBeGreaterThan(0);
    expect(new Set(glowing.map((e) => String(e.args[0])))).toEqual(new Set(["free"]));
  });

  it("strikes his seal with his name round its edge, and his face in it", () => {
    const { texts, events } = paintQuoteOn("seal", "night");
    expect(texts.map((e) => String(e.args[0])).join("")).toContain("ST. JOHN CHRYSOSTOM · †407");
    expect(events.some((e) => e.on.startsWith("layer-") && e.op === "drawImage" && e.args[0] === COVER_IMAGE.source)).toBe(true);
    // With no picture of him, the cross is at its heart.
    const bare = paintQuoteOn("seal", "night", false);
    expect(bare.events.some((e) => e.op === "drawImage" && e.args[0] === COVER_IMAGE.source)).toBe(false);
  });

  it("signs every look and layout Purify App at the foot, last", () => {
    for (const layout of ["portrait", "page", "seal"] as const) {
      for (const look of ["night", "fire", "rose"]) {
        const { texts, plan } = paintQuoteOn(layout, look);
        const foot = texts.slice(-"Purify App".length);
        expect(foot.map((e) => e.args[0]).join(""), `${layout} ${look}`).toBe("Purify App");
        for (const e of foot) expect(e.args[2]).toBe(plan.foot.y);
      }
    }
  });
});

/**
 * 2.0 (his word, 2026-12-06, on shared pictures that looked about 720p: "make the fix and ensure every single
 * option and whole system pumps out high quality photos to share"). His portrait was stretched to fill its
 * column, up to 2.6 times a cover and 9.5 times a carried icon on a story. No picture is drawn past
 * MAX_ENLARGE now, and the website's larger copies (lib/share/largePictures.ts) give a cover the pixels to
 * fill the column again.
 */
describe("a quote's pictures, never stretched", () => {
  /** A carried icon, a Father's cover, and that cover's larger copy (scripts/share-pictures.mjs). */
  const SIZES = [
    [315, 420],
    [600, 750],
    [1536, 1920],
  ] as const;
  const enlarged = (e: Event, w: number, h: number) => {
    const a = e.args.slice(1) as number[];
    return a.length === 8 ? Math.max(a[6] / a[2], a[7] / a[3]) : a.length === 4 ? Math.max(a[2] / w, a[3] / h) : 1;
  };

  it("draws his portrait, his plate and his seal at MAX_ENLARGE at most, in every layout and shape", () => {
    // The limit itself: past about 1.15 a picture shows soft on a phone held close.
    expect(MAX_ENLARGE).toBeLessThanOrEqual(1.15);
    for (const [w, h] of SIZES) {
      const image = picture(w, h);
      const face: QuotePicture = { width: w, height: h, point: [0.5, 0.25], looks: "left", seal: [0.5, 0.25, 0.3] };
      for (const layout of ["portrait", "page", "seal"] as const) {
        for (const shape of ["story", "post", "square"] as const) {
          const { events } = paintQuoteOn(layout, "night", true, shape, face, image);
          for (const e of events.filter((x) => x.op === "drawImage" && x.args[0] === image.source)) {
            expect(enlarged(e, w, h), `${w}x${h} ${layout} ${shape}`).toBeLessThanOrEqual(MAX_ENLARGE + 1e-9);
          }
        }
      }
    }
  });

  it("gives his larger copy the whole column, his cover as much as stays sharp, and a picture too small no portrait", () => {
    const at = (w: number, h: number) => {
      const image = picture(w, h);
      const face: QuotePicture = { width: w, height: h, point: [0.5, 0.25], looks: "left" };
      const { plan, events } = paintQuoteOn("portrait", "night", true, "story", face, image);
      const drawn = events.find((x) => x.op === "drawImage" && x.args[0] === image.source);
      return { plan, height: drawn ? (drawn.args.slice(1) as number[]).at(-1)! : 0 };
    };
    const large = at(1536, 1920);
    expect(large.height).toBeCloseTo(large.plan.height, 6);
    const cover = at(600, 750);
    expect(cover.height).toBeCloseTo(750 * MAX_ENLARGE, 6);
    expect(cover.height).toBeLessThan(cover.plan.height);
    // A carried icon would stand a quarter of a story high: the words take the form with no portrait.
    const icon = at(315, 420);
    expect(icon.plan.portrait).toBeNull();
    expect(icon.height).toBe(0);
  });
});
