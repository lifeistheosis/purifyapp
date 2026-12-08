import { describe, expect, it } from "vitest";

// The kit's own builder (the Fable designer's), read as it is: importing it
// draws nothing and writes nothing (its writes run only as a script).
import * as kitBuild from "../../../docs/brand/kit/email/build.mjs";

import {
  bars,
  columns,
  days,
  esc,
  figures,
  footEnd,
  identity,
  type KitDay,
  label,
  linkRow,
  money,
  opening,
  pairs,
  para,
  pen,
  saintCard,
  shell,
  signOff,
} from "../kit";
import { LEGAL_ADDRESS, LEGAL_NAME } from "@/lib/legal/entity";
import { KIT_DARK, KIT_NIGHT } from "../theme";

/**
 * The palettes are held to the kit builder's own computation from the kit's
 * tokens, so a change to the kit fails here until the email theme follows it.
 * The letters are held to the clean letter's rules (look 4, below).
 */

const build = kitBuild as {
  PALETTES: Record<string, { wears: Record<string, string> }>;
  SENT: Record<string, string>;
  NIGHT: Record<string, string>;
};

const KIT_ASSETS = { cross: "img/cross.png" };

describe("the kit's palette", () => {
  it("is the builder's own, and it is Dark: the one palette an email is sent in", () => {
    expect(KIT_DARK).toEqual(build.SENT);
    expect(build.SENT).toBe(build.PALETTES.Dark.wears);
    for (const [slot, colour] of Object.entries(KIT_NIGHT)) expect(colour, slot).toBe(build.NIGHT[slot]);
  });

  // His word, 2026-11-13: "keep all the emails default Purify colors". The
  // app's default palette is Dark (app/globals.css: --color-night #101013,
  // --color-night-soft #1d1d20, --color-night-deep #0b0b0e, --color-paper
  // #ffffff, --color-gold #eaeaec). It failed while the fast's Sunday email
  // wore Night sky (#05070d, #0f1420) and every letter carried a light scheme
  // (#ffffff ground, #49424e ink).
  it("stands on the app's default ground, card, well, ink and accent", () => {
    expect(KIT_DARK.ground).toBe("#101013");
    expect(KIT_DARK.raised).toBe("#1d1d20");
    expect(KIT_NIGHT.ground).toBe("#0b0b0e");
    expect(KIT_DARK.ink).toBe("#ffffff");
    expect(KIT_DARK.festal).toBe("#eaeaec");
  });

  it("is the only one: the email theme holds no Night sky and no light scheme for the kit's letters", async () => {
    const theme = (await import("../theme")) as Record<string, unknown>;
    expect(theme.KIT_NIGHT_SKY).toBeUndefined();
    expect(theme.KIT_LIGHT).toBeUndefined();
  });

  it("never wears parchment", () => {
    for (const paper of ["#f1e8d4", "#e7dcc1", "#e6dcc4"]) {
      expect(KIT_DARK.ground).not.toBe(paper);
      expect(KIT_DARK.raised).not.toBe(paper);
    }
  });
});

/**
 * The clean letter (look 4; his word, 2026-12-08: "we will be revamping every email design to make it minimal and
 * clean and optimized", and his yes the same day: "yea ship these new designs"). Until look 4 these two letters
 * were held, character for character, to the kit's own builder (docs/brand/kit/email/build.mjs), which keeps
 * looks 1 to 3 as their record. From look 4 the letters are designed here, in lib/email/, and held to the look's
 * rules: every word in the app's sans, one heading and at most one quiet line, the foot centred and ending on who
 * sent it, the LLC's registered address and the site, every link 44px tall.
 */
describe("the pieces draw the clean letter", () => {
  const WEEK: KitDay[] = [
    { weekday: "Sun", date: "15", name: "St. Paisius Velichkovsky", kind: "saint", fast: "fish" },
    { weekday: "Mon", date: "16", name: "Holy Apostle and Evangelist Matthew", kind: "feast", fast: "fish" },
    { weekday: "Fri", date: "20", name: "Forefeast of the Entrance of the Theotokos", kind: "feast", fast: "strict" },
  ];
  const p = pen(KIT_DARK);
  const foot = (kind: Parameters<typeof identity>[1]["kind"], button = "Unsubscribe") => `<p style="margin:0">${esc("You are getting this because you turned on a list in your Purify settings.")}</p>
  ${footEnd(p, { href: "https://purifyapp.net/unsubscribe", text: button })}
  ${identity(p, { kind, address: LEGAL_ADDRESS, site: "https://purifyapp.net" })}`;
  const reader = shell(p, {
    title: "The week ahead",
    preheader: "St. Paisius Velichkovsky, the Apostle Matthew, and the Entrance of the Theotokos.",
    kind: "Sunday, November 15",
    rows: [
      opening(p, { title: "The week ahead", sub: "November 15 to 21" }),
      days(p, WEEK),
      saintCard(p, {
        small: "This week in the library",
        name: "St. Paisius Velichkovsky",
        epithet: "Elder of Neamț · Reviver of Hesychasm",
        picture: "img/paisius-velichkovsky.jpg",
        alt: "St. Paisius Velichkovsky",
        href: "https://purifyapp.net/saints/paisius-velichkovsky",
        action: "Read the life",
      }),
      signOff(p),
    ],
    foot: foot("newsletter"),
    assets: KIT_ASSETS,
  });
  const brief = shell(p, {
    title: "The owner's brief",
    preheader: "Yesterday on one screen.",
    kind: "The owner's brief",
    rows: [
      opening(p, { eyebrow: "Friday, November 13", title: "Yesterday", sub: "Two things need you." }),
      label(p, "Readers"),
      figures(p, [
        { value: "1,240", name: "Visitors", against: "86 more than Wednesday" },
        { value: "58", name: "New readers", against: "4 fewer" },
        { value: "4", name: "Plus starts", against: "1 cancellation" },
      ]),
      columns(p, { title: "Visitors, the last seven days", days: ["F", "S", "S", "M", "T", "W", "T"], values: [1010, 1180, 1420, 1090, 1130, 1154, 1240] }),
      label(p, "Money in"),
      money(p, {
        total: "$212.40",
        parts: [
          { slot: "shop", name: "Shop", amount: "$124.00", cents: 12400 },
          { slot: "plus", name: "Purify Plus", amount: "$58.40", cents: 5840 },
          { slot: "box", name: "EIKON Box", amount: "$30.00", cents: 3000 },
        ],
        given: "Given back: $5.00.",
        back: "$207.40 kept.",
      }),
      label(p, "Opened most"),
      bars(p, [{ name: "Morning prayers", count: 312 }]),
      label(p, "Searched for and not found"),
      pairs(p, [{ words: "akathist of thanksgiving", value: "6 times" }]),
      linkRow(p, "https://purifyapp.net/admin#tab=orders", "Open orders"),
      para(p, esc("The week ahead goes out at 9:00 unless you hold it."), 2),
    ],
    foot: foot("internal", "Change the hour or the weekly day"),
    assets: KIT_ASSETS,
  });

  it("sets every word in the app's sans, with no italics", () => {
    for (const html of [reader, brief]) {
      expect(html).not.toMatch(/Lora|Georgia|Times New Roman|[^-]serif\b/);
      expect(html).not.toMatch(/font-style:italic/);
      expect(html).toContain("font-family:'DM Sans','Segoe UI',Roboto");
    }
  });

  it("opens on one heading and one quiet line, and no night sky", () => {
    expect(reader).toMatch(/<h1 class="t-ink e-head" style="margin:0;font-family:[^"]*;font-size:28px;line-height:34px;font-weight:700;/);
    expect(reader).toContain(">November 15 to 21</p>");
    expect(brief).toContain(">Friday, November 13 · Two things need you.</p>");
    expect(reader).not.toContain("nativity-night");
  });

  it("ends on a centred foot: why it came, the quiet button, who sent it, the LLC's registered address, the site", () => {
    expect(reader).toMatch(/<td align="center" class="t-quiet" style="padding:20px 0 0;text-align:center;/);
    expect(reader).toContain(`>${LEGAL_NAME === "Purify Orthodox LLC" ? "This is a newsletter from Purify Orthodox LLC" : ""}</p>`);
    expect(brief).toContain(">This is an internal email from Purify Orthodox LLC</p>");
    for (const html of [reader, brief]) {
      expect(html).toContain(`<p style="margin:0">${LEGAL_ADDRESS}</p>`);
      expect(html).toContain(">purifyapp.net</a>");
    }
  });

  it("draws money in the admin's Money chart colours, given back in its red", () => {
    for (const c of [KIT_DARK.shop, KIT_DARK.plus, KIT_DARK.box]) expect(brief).toContain(`bgcolor="${c}"`);
    expect(brief).toContain(`<span class="t-back" style="color:${KIT_DARK.back};">Given back: $5.00.</span>`);
  });

  it("keeps every link 44px tall", () => {
    for (const html of [reader, brief]) {
      for (const m of html.matchAll(/<a href="[^"]+"[^>]*style="([^"]*)"/g)) {
        const style = m[1];
        const ok = /padding:13px 0;[^"]*line-height:18px/.test(style) || /padding:13px 22px;[^"]*line-height:16px/.test(style) || /display:block;padding:15px 18px/.test(style) || /text-decoration:none$/.test(style);
        expect(ok, style).toBe(true);
      }
    }
  });
});
