import { readFileSync } from "node:fs";
import { join } from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import { NEED_ICONS, needWhole } from "@/lib/campaigns/need";
import { NINE_ICON } from "@/lib/campaigns/nine";
import en from "@/lib/i18n/messages/en.json";

/**
 * The picture that asks others to pray (2.1, N46; his Yes of 2026-12-26: "I want it to be shareable"). What would go wrong if
 * this broke: the name of a sick person in a picture that goes from phone to phone; words across an icon, or an icon cut or
 * stretched; or an icon gone soft, where his word of 2026-12-06 is that everything shared comes out sharp.
 */

const state = vi.hoisted(() => ({ picture: true }));
vi.mock("../drawVerseCard", () => ({ loadPicture: async () => (state.picture ? { source: "the icon", width: 0, height: 0 } : null) }));

import { PRAY_CARD, iconBox, inLines, prayCard } from "../prayCard";
import { FOOT, MAX_ENLARGE } from "../verseCard";

const ICONS = [...NEED_ICONS.map(needWhole), NINE_ICON];
const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
/** Half an em to a letter. */
const size = (font: string) => Number(/([\d.]+)px/.exec(font)![1]);
const wide = (text: string, font: string) => text.length * size(font) * 0.5;

describe("the icon", () => {
  it("stands whole in its own shape, in the middle of its place, over the words", () => {
    const { top, height, width } = PRAY_CARD.icon;
    for (const icon of ICONS) {
      const { x, y, w, h } = iconBox(icon);
      expect(Math.abs(w / h - icon.width / icon.height), icon.src).toBeLessThan(0.002);
      expect(w, icon.src).toBeLessThanOrEqual(width);
      expect(Math.abs(x + w / 2 - PRAY_CARD.width / 2), icon.src).toBeLessThanOrEqual(1);
      expect(y, icon.src).toBeGreaterThanOrEqual(top);
      expect(y + h, icon.src).toBeLessThanOrEqual(top + height);
    }
    // The words stand under it, and clear of the app's name.
    const { title, line } = PRAY_CARD;
    expect(top + height + title.gap + title.size + line.gap + line.most * line.height).toBeLessThan(PRAY_CARD.height - FOOT.bottom - FOOT.size);
  });

  it("is never drawn further past its own pixels than any picture the app shares (MAX_ENLARGE)", () => {
    const soft = ICONS.map((icon) => [icon.src, iconBox(icon).h / icon.height] as const).filter(([, times]) => times > MAX_ENLARGE + 0.005);
    expect(soft.map(([src, times]) => `${src}: ${times.toFixed(2)}`)).toEqual([]);
  });
});

describe("words broken into lines", () => {
  const measure = (text: string) => text.length;

  it("are broken between words, and what does not fit is left out a whole word at a time", () => {
    expect(inLines("Someone asks for your prayers.", 12, 3, measure)).toEqual(["Someone asks", "for your", "prayers."]);
    expect(inLines("Someone asks for your prayers.", 12, 2, measure)).toEqual(["Someone asks", "for your"]);
    expect(inLines("Someone asks for your prayers.", 100, 2, measure)).toEqual(["Someone asks for your prayers."]);
  });

  it("give a word wider than the line a line of its own, and nothing for no words", () => {
    expect(inLines("a Gottesgebärerin b", 5, 3, measure)).toEqual(["a", "Gottesgebärerin", "b"]);
    expect(inLines(" \n ", 5, 2, measure)).toEqual([]);
  });
});

describe("as it is drawn", () => {
  afterEach(() => vi.unstubAllGlobals());

  /** The card on a stand-in canvas: where each picture and each word went. */
  async function drawn(title: string, line: string, dir: "ltr" | "rtl" = "ltr") {
    const pen: Record<string, unknown> = {};
    const words: { text: string; top: number; foot: number; wide: number; direction: unknown }[] = [];
    const pictures: unknown[][] = [];
    const does: Record<string, (...args: never[]) => unknown> = {
      measureText: (text: string) => ({ width: wide(text, String(pen.font)) }),
      drawImage: (...args: unknown[]) => pictures.push(args),
      fillText: (text: string, _x: number, y: number) => {
        const high = size(String(pen.font));
        const top = pen.textBaseline === "top" ? y : y - high;
        words.push({ text, top, foot: top + high, wide: wide(text, String(pen.font)), direction: pen.direction });
      },
    };
    const canvas = { width: 0, height: 0, getContext: () => new Proxy(pen, { get: (held, key: string) => held[key] ?? does[key] ?? (() => {}) }), toBlob: (done: (made: Blob) => void) => done(new Blob(["a picture"])) };
    vi.stubGlobal("document", { createElement: () => canvas, fonts: { load: async () => [] } });
    const made = await prayCard({ icon: NINE_ICON, title, line, family: "DM Sans", dir });
    return { made, words, pictures, canvas };
  }

  it("has the icon once, whole, the title and the line under it, and the app's name at the foot, none upon another", async () => {
    const { made, words, pictures, canvas } = await drawn(en["prayNew.shareTitle"], en["prayNew.shareText"]);
    expect(made).toBeInstanceOf(Blob);
    expect([canvas.width, canvas.height]).toEqual([PRAY_CARD.width, PRAY_CARD.height]);
    const { x, y, w, h } = iconBox(NINE_ICON);
    expect(pictures).toEqual([["the icon", x, y, w, h]]);
    expect(words.map((word) => word.text)).toEqual(["Pray with me", "Someone asks for your prayers.", FOOT.text]);
    words.reduce((above, word) => (expect(word.top, word.text).toBeGreaterThan(above), word.foot), y + h);
    expect(words.at(-1)!.foot).toBeLessThan(canvas.height);
  });

  it("holds longer words of another language: the title is set smaller, the line in two, and both read from their own side", async () => {
    const { words } = await drawn("With a good many letters more", "Somebody asks for your prayers tonight. ".repeat(4), "rtl");
    const [title, ...rest] = words;
    expect(title.wide).toBeLessThanOrEqual(PRAY_CARD.title.width);
    expect(rest).toHaveLength(PRAY_CARD.line.most + 1);
    words.reduce((above, word) => (expect(word.top, word.text).toBeGreaterThanOrEqual(above), word.foot), 0);
    expect(words.map((word) => word.direction)).toEqual(["rtl", "rtl", "rtl", "ltr"]);
    // And never smaller than can be read on a phone.
    const [long] = (await drawn("A title of more letters than any one line of the card can hold", "")).words;
    expect(long.foot - long.top).toBe(PRAY_CARD.title.least);
  });

  it("is none where the icon cannot be had, and then the link goes alone", async () => {
    state.picture = false;
    expect((await drawn("Pray with me", "Someone asks for your prayers.")).made).toBeNull();
    state.picture = true;
    // Nor where the phone has no room to hand a picture on.
    expect(read("components/community/pray/SharePrayer.tsx")).toMatch(/const went = card \? await shareImage\(.*\) : "failed";\n\s*\/\/[^\n]*\n\s*if \(\(went === "failed" \|\| went === "full"\) && \(await shareOut\(/);
  });
});

describe("it names nobody", () => {
  it("in its words, its file's name or the text beside it", () => {
    const share = read("components/community/pray/SharePrayer.tsx");
    for (const key of ["prayNew.shareTitle", "prayNew.shareText", "prayNew.nine"] as const) expect(en[key], key).not.toMatch(/[{}]/);
    expect(share).toMatch(/export function SharePrayer\(\{ icon, line, url, onSay \}/);
    expect(share).toMatch(/shareImage\(card, "[a-z-]+\.png", `\$\{title\}\. \$\{line\}\\n\$\{link\}`\)/);
    expect(share).toContain('const title = t("prayNew.shareTitle");');
    // Its two callers give it a line of the catalog and nothing of whoever is asked for.
    expect(read("components/community/pray/PrayerPage.tsx").match(/<SharePrayer [^\n]*/g)).toEqual([expect.stringContaining('line={t("prayNew.shareText")}')]);
    expect(read("components/community/pray/NinePage.tsx").match(/<SharePrayer [^\n]*/g)).toEqual([expect.stringContaining('line={t("prayNew.nine")}')]);
  });

  it("and is offered for none that only some may open: while it waits for its first read, or kept to a circle", () => {
    expect(read("components/community/pray/PrayerPage.tsx")).toContain("{held || campaign.circle ? null : <SharePrayer ");
  });
});

it("is made only where a picture can be handed on: a computer that would only save it is given the link", async () => {
  const { sharesPictures } = await import("../shareImage");
  const can = (canShare?: (what: { files: File[] }) => boolean) => {
    vi.stubGlobal("navigator", { canShare });
    return sharesPictures();
  };
  expect(can()).toBe(false);
  expect(can(() => false)).toBe(false);
  expect(can(({ files }) => files.length === 1 && files[0].type === "image/png")).toBe(true);
  expect(
    can(() => {
      throw new TypeError("no files here");
    }),
  ).toBe(false);
  vi.unstubAllGlobals();
});
