import fs from "node:fs";
import path from "node:path";

import { createElement as h, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { MessagesProvider } from "@/components/i18n/MessagesProvider";
import { Trip } from "@/components/prayers/home/Trip";
import { getMessages } from "@/lib/i18n";
import { hourPrayer } from "@/lib/prayers/hourPrayer";
import { MY_RULE_KEY, addItem, emptyMyRule, parseMyRule, todayRuleCard, type MyRule } from "@/lib/prayers/myRule";
import { HOUR_RULES, ruleIdForHour } from "@/lib/prayers/ruleForHour";
import { serviceArt } from "@/lib/prayers/serviceArt";
import { REACH, TRIP, WING, panelSize, placeOf, settlesOn, standsAt } from "@/lib/prayers/trip";
import { TRIP_MARK, TRIP_PAINT } from "@/lib/prayers/tripPaint";

/**
 * The day's three prayers at the head of Prayers (2.1, N25, Ven's word: "i want a full redesign"): the icons of the
 * morning, the noon and the evening, whole, the hour's in the middle. What he saw on Android 122 was one picture with
 * words across Christ's face, and a row under it whose description was cut off.
 */

const ROOT = process.cwd();
const read = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8");
const CSS = read("components/prayers/home/prayers-home.css");
const en = getMessages("en");
type ProviderProps = Parameters<typeof MessagesProvider>[0];
const draw = (node: ReactNode) => renderToStaticMarkup(h(MessagesProvider, { locale: "en", messages: en } as ProviderProps, node));

/** A JPEG's own width and height, from its start-of-frame marker. */
function jpeg(file: string): { width: number; height: number } {
  const b = fs.readFileSync(path.join(ROOT, "public", file));
  for (let i = 2; i < b.length; i += 2 + b.readUInt16BE(i + 2)) {
    if (b[i + 1] >= 0xc0 && b[i + 1] <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(b[i + 1])) return { height: b.readUInt16BE(i + 5), width: b.readUInt16BE(i + 7) };
  }
  throw new Error(`${file}: no size`);
}

describe("the three icons", () => {
  it("are the three prayers' own, in the order of the day, each in the shape of its panel", () => {
    expect(TRIP.map((p) => p.id)).toEqual(HOUR_RULES);
    for (const p of TRIP) {
      expect(p.src, p.id).toBe(serviceArt(p.id).src);
      // Whole: what is drawn has the file's own shape, so nothing of an icon is cut away.
      expect({ width: p.width, height: p.height }, p.id).toEqual(jpeg(p.src));
      const { w, h: tall } = panelSize(p);
      expect(Math.abs(w / tall - p.width / p.height), p.id).toBeLessThan(0.006);
    }
  });

  it("have one area, so none is larger for being narrow, and all three stand on the stage without touching", () => {
    const sizes = TRIP.map(panelSize);
    const areas = sizes.map(({ w, h: tall }) => w * tall);
    expect(Math.max(...areas) / Math.min(...areas)).toBeLessThan(1.02);
    sizes.forEach((lit, i) => {
      expect(lit.h).toBeLessThanOrEqual(337);
      sizes.forEach((wing, j) => {
        if (i === j) return;
        const half = (wing.w * WING) / 2;
        expect(REACH - half - lit.w / 2, `${i} beside ${j}`).toBeGreaterThan(4);
        expect(REACH + half, `${j} on the stage`).toBeLessThanOrEqual(391 / 2);
      });
    });
  });

  it("are never drawn past their own pixels on a phone by more than a third", () => {
    // The stage is at most 1.15 pixels to the unit in one column (--u), on a phone of three pixels to the point.
    for (const p of TRIP) expect((panelSize(p).w * 1.15 * 3) / p.width, p.id).toBeLessThanOrEqual(1.34);
  });

  it("turn as one ring: what follows stands after, what goes before stands before, and the third goes round behind", () => {
    HOUR_RULES.forEach((_, lit) => {
      expect(placeOf(lit, lit)).toBe(0);
      expect(placeOf((lit + 1) % 3, lit)).toBe(1);
      expect(placeOf((lit + 2) % 3, lit)).toBe(-1);
      // Drawn one whole panel on, the three stand as they will once the next one is lit.
      for (const p of [0, 1, 2]) expect(placeOf(p, lit, 0.9999), `${p} over ${lit}`).toBeCloseTo(placeOf(p, (lit + 1) % 3) === -1 ? -0.9999 : placeOf(p, (lit + 1) % 3), 3);
    });
    expect(standsAt(0)).toEqual({ across: 0, scale: 1 });
    expect(standsAt(1)).toEqual({ across: REACH, scale: WING });
    expect(standsAt(-1)).toEqual({ across: -REACH, scale: WING });
    // Half way round it is behind the middle one, as small as a wing, and nothing is ever past the wings' own places.
    expect(standsAt(1.5)).toEqual({ across: 0, scale: WING });
    for (let at = -1.5; at <= 1.5; at += 0.05) expect(Math.abs(standsAt(at).across)).toBeLessThanOrEqual(REACH + 0.001);
  });

  it("settle on the next one when drawn a third of the way or thrown, and go back otherwise", () => {
    expect(settlesOn(0, 0.2, 0)).toBe(0);
    expect(settlesOn(0, 0.5, 0)).toBe(1);
    expect(settlesOn(0, -0.5, 0)).toBe(2);
    expect(settlesOn(2, 0.15, 3)).toBe(0);
    expect(settlesOn(1, 0.5, -4)).toBe(1);
  });
});

describe("which one is lit", () => {
  const names = { kind: "names" } as const;
  const own = (...halves: ("morning" | "evening")[]): MyRule => halves.reduce((rule, half) => addItem(rule, half, names), emptyMyRule());
  const READERS: [string, string | null][] = [
    ["with no rule of their own", null],
    ["with a morning of their own", JSON.stringify(own("morning"))],
    ["with an evening of their own", JSON.stringify(own("evening"))],
    ["with both", JSON.stringify(own("morning", "evening"))],
    ["whose kept rule cannot be read", "{not json"],
  ];

  it.each(READERS)("is the same before the first paint and after it, at every hour, for a reader %s", (_, kept) => {
    const script = new Function("document", "localStorage", "Date", TRIP_PAINT);
    for (let hour = 0; hour < 24; hour++) {
      const said: Record<string, string> = {};
      script(
        { querySelectorAll: (q: string) => (q === `[${TRIP_MARK}]` ? [{ setAttribute: (k: string, v: string) => (said[k] = v) }] : []) },
        { getItem: (k: string) => (k === MY_RULE_KEY ? kept : null) },
        class {
          getHours = () => hour;
        },
      );
      const id = ruleIdForHour(hour);
      const { part } = hourPrayer(id, todayRuleCard(parseMyRule(kept), id));
      expect(said, `${hour}:00`).toEqual({ "data-lit": part, "data-now": part });
    }
  });

  it("is said to the stylesheet by one word, and the stylesheet stands the three where the ring does", () => {
    HOUR_RULES.forEach((lit, i) => {
      HOUR_RULES.forEach((id, p) => {
        const place = placeOf(p, i);
        const rule = [...CSS.matchAll(/((?:\[data-lit="\w+"\] \.ph-panel\[data-panel="\w+"\],?\s*)+)\{([^}]*)\}/g)].find((m) => m[1].includes(`[data-lit="${lit}"] .ph-panel[data-panel="${id}"]`))?.[2] ?? "";
        if (place === 0) expect(rule, `${id} under ${lit}`).toContain("z-index: 3;");
        else expect(rule, `${id} under ${lit}`).toMatch(new RegExp(`--at: ${place};\\s*--size: ${WING};`));
        // The name under a wing is that wing's own, and the words under the middle one are its own.
        if (place !== 0) expect(CSS).toContain(`.ph-side[data-side="${place < 0 ? "before" : "after"}"] > [data-of="${id}"]`);
        else expect(CSS).toContain(`[data-lit="${lit}"] :is(.ph-says > [data-of="${id}"]`);
      });
    });
    expect(CSS).toContain(`calc(var(--at) * var(--ahead) * ${REACH} * var(--u))`);
  });
});

describe("the three as they are drawn", () => {
  const html = draw(h(Trip));

  it("carries every name, line and Begin from the start, the morning's in the middle until the clock is known", () => {
    expect(html).toMatch(/<div class="ph-trip" data-lit="morning" data-trip="">/);
    expect(html.match(/class="ph-panel"/g)).toHaveLength(3);
    for (const [key, address] of [["today.prayNow.morningFallback", "/prayers/morning"], ["prayers.rule.midday.title", "/prayers/midday"], ["today.prayNow.eveningFallback", "/prayers/evening"]]) {
      expect(html).toContain(`<h2 class="ph-name">${en[key]}</h2>`);
      // The picture, and the Begin under its name.
      expect(html.split(`href="${address}`).length - 1, address).toBe(2);
    }
    expect(html.match(new RegExp(`>${en["today.prayNow.begin"]}<`, "g"))).toHaveLength(3);
  });

  it("puts no word on a picture: each link holds its icon alone, and says its name to a screen reader", () => {
    const panels = [...html.matchAll(/<a [^>]*class="ph-panel"[^>]*>([\s\S]*?)<\/a>/g)];
    expect(panels).toHaveLength(3);
    for (const [whole, inside] of panels) {
      expect(inside).toMatch(/^<img [^>]*alt=""[^>]*\/>$/);
      expect(whole).toMatch(/aria-label="[^"]+ prayers"/);
    }
  });

  it("reads as one page to whoever does not see it: what is not lit is hidden, and the wings' small names are not said twice", () => {
    expect(CSS).toMatch(/\.ph-side > span,\s*\.ph-says > div \{\s*opacity: 0;\s*visibility: hidden;/);
    expect(html.match(/<p aria-hidden="true" class="ph-side"/g)).toHaveLength(2);
    // A name wider than its place grows outward, never behind the icon in the middle: its place begins 115 steps from the
    // stage's middle, past half the widest icon, and the name holds to that side.
    expect(CSS).toMatch(/\.ph-side \{[^}]*left: calc\(50% \+ \(var\(--at\) \* var\(--ahead\) \* 153 - 38\) \* var\(--u\)\);[^}]*width: calc\(76 \* var\(--u\)\);[^}]*justify-items: safe center;/);
    expect(REACH - 38).toBeGreaterThan(Math.max(...TRIP.map((p) => panelSize(p).w)) / 2 + 8);
    expect(CSS).toMatch(/\.ph-side\[data-side="before"\] \{\s*--at: -1;\s*direction: rtl;/);
    expect(CSS).toMatch(/\[dir="rtl"\] \.ph-side\[data-side="before"\] \{\s*direction: ltr;/);
  });

  it("moves with motion on alone, follows a finger without waiting, and leaves the page's own scroll to it", () => {
    expect(CSS).toMatch(/:where\(\[data-motion="full"\]\) \.ph-panel \{\s*transition: transform 360ms var\(--ease-house\);/);
    expect(CSS).toMatch(/\.ph-trip\[data-drawn\] \.ph-panel \{\s*transition: none;/);
    expect(CSS).not.toMatch(/^\s*animation:/m);
    expect(CSS).toMatch(/\.ph-stage \{[^}]*touch-action: pan-y;/);
    expect(read("components/prayers/home/Trip.tsx")).toContain("if (!prefersReducedMotion()) put(now);");
  });
});
