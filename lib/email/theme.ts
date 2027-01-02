/**
 * What a Purify email looks like.
 *
 * The app has four reading modes in app/globals.css: the default night, plus
 * candlelight, monastery and parchment. An email that arrives in the same
 * colours as the app the reader already has open reads as the same product,
 * so these are those modes, narrowed to the handful of values an email can
 * actually use. Nothing here is per-message: one mode is active for every
 * email Purify sends, and changing EMAIL_MODE below changes all of them.
 *
 * WHY TOKENS AND NOT INLINE HEX. Every email module used to carry its own
 * copies of #1a1720, #3a3540, #8a8580 and #b8892f, which is why the layout
 * could be changed in one place and still come out looking like four different
 * products. lib/email/__tests__/theme.test.ts fails on a hex literal in any
 * email module, so a new email cannot start a fifth palette.
 *
 * Pure and dependency-free: the templates, the legacy senders and the tests
 * all read it, and it must stay importable from anywhere.
 */

export type EmailMode = "night" | "candlelight" | "monastery" | "parchment";

export type EmailTheme = {
  /** Behind the letter. */
  canvas: string;
  /** The letter itself. */
  card: string;
  /** Headings and the values a reader is meant to find again. */
  heading: string;
  /** Running text. */
  body: string;
  /** Labels, footers, the sign-off. */
  muted: string;
  /** Hairlines between rows. */
  line: string;
  /** The edge of a quiet, outlined button (Unsubscribe), as the kit's letters draw it. */
  rule: string;
  /** Buttons. */
  accent: string;
  /** Text on the accent. */
  onAccent: string;
  /** The small line above the heading that says what the email is about. */
  label: string;
  /** A feast day, a tracking number, anything the eye should land on. */
  mark: string;
  /**
   * Links inside running text, underlined (lib/email/blocks.ts link), so a
   * link is found by its line and not only by a colour.
   */
  link: string;
  /** A recessed well: a quoted support message, a reviewer's note. */
  well: string;
  cardRadius: number;
  buttonRadius: number;
  /** Tells a client not to invert what is already dark. */
  scheme: "dark" | "light";
  /**
   * The cross at the top, from public/. Off-white, so it only works on the
   * dark modes; parchment shows the wordmark alone until a dark mark exists.
   */
  crossPath: string | null;
};

export const EMAIL_THEMES: Record<EmailMode, EmailTheme> = {
  // Dark, the app's default, as the kit's letters wear it (his word,
  // 2026-11-13 about 16:44 UTC, "keep all the emails default Purify colors",
  // and at 18:53 UTC the account and order emails with them). Each value is
  // one of KIT_DARK's slots below, named beside it, or Dark's own well
  // (KIT_NIGHT.ground); lib/email/__tests__/theme.test.ts holds them there.
  // Until then the inks were near Dark and not it: a heading #f4f4f5, body
  // #d6d6da, a purple grey #a39ea8 for quiet words, the page the well #0b0b0e.
  night: {
    canvas: "#101013", // ground: the app's page
    card: "#1d1d20", // raised: the app's card
    heading: "#ffffff", // ink
    body: "#c3c3c4", // body
    muted: "#939395", // quiet
    line: "#28282b", // line
    rule: "#404042", // rule
    accent: "#ffffff", // button
    onAccent: "#101013", // onButton
    label: "#939395", // quiet: the small line above the heading, as the kit's letters set it
    // White, as the app's own Dark palette marks a feast since 1.8; it was
    // the gold #d4af37 (refinement 2: no gold or yellow in Purify).
    mark: "#ffffff", // ink
    link: "#ffffff", // ink
    well: "#0b0b0e", // KIT_NIGHT.ground, Dark's own well
    cardRadius: 16,
    buttonRadius: 999,
    scheme: "dark",
    crossPath: "/purify-cross-mark.png",
  },
  // Black and light grey since 2026-09-25, in step with the app's
  // Candlelight palette in app/globals.css (it was warm amber).
  candlelight: {
    canvas: "#050505",
    card: "#18181b",
    heading: "#e4e4e7",
    body: "#d4d4d8",
    muted: "#a1a1aa",
    line: "#2e2e33",
    rule: "#46464d",
    accent: "#e4e4e7",
    onAccent: "#0a0a0a",
    label: "#a1a1aa",
    mark: "#e4e4e7",
    link: "#e4e4e7",
    well: "#111113",
    cardRadius: 12,
    buttonRadius: 6,
    scheme: "dark",
    crossPath: "/purify-cross-mark.png",
  },
  monastery: {
    canvas: "#080b11",
    card: "#171e2b",
    heading: "#dbe4f4",
    body: "#d3dbe9",
    muted: "#8fa2c4",
    line: "#26324a",
    rule: "#3a4a68",
    accent: "#aebedd",
    onAccent: "#0d1119",
    label: "#aebedd",
    mark: "#dbe4f4",
    link: "#aebedd",
    well: "#101622",
    cardRadius: 14,
    buttonRadius: 8,
    scheme: "dark",
    crossPath: "/purify-cross-mark.png",
  },
  parchment: {
    canvas: "#e6dcc4",
    card: "#f1e8d4",
    heading: "#2b2317",
    body: "#2b2317",
    muted: "#6b5a45",
    line: "#d6c7a4",
    rule: "#b9a77f",
    accent: "#962820",
    onAccent: "#f6eedd",
    label: "#962820",
    mark: "#962820",
    link: "#962820",
    well: "#e9dcbf",
    cardRadius: 3,
    buttonRadius: 3,
    scheme: "light",
    crossPath: null,
  },
};

/**
 * The mode every Purify email is sent in. Night is the app's default, so it is
 * the one a reader recognises. One line to change, and the owner sees all four
 * side by side before it is changed.
 */
export const EMAIL_MODE: EmailMode = "night";

export const T: EmailTheme = EMAIL_THEMES[EMAIL_MODE];

/**
 * Fonts, named and never fetched. A letter linked Google Fonts until 1.9, so
 * a mail client that loads stylesheets called Google as the letter opened;
 * the owner's yes to 145 (2026-11-10) took the link out, as 143 took every
 * outside load out of the pages. Lora and DM Sans show where a reader has
 * them; everywhere else Georgia and Arial, the two faces every mail client has
 * had for twenty years, which sit close enough that the layout does not move.
 * Gmail always showed these, since it strips the stylesheet link.
 *
 * From look 4 every word is the sans (his word, 2026-12-08: "we will be
 * revamping every email design to make it minimal and clean"), and where a
 * reader has no DM Sans the sans is each system's own, as the retention
 * emails' round 2 set it: Segoe UI first, since Outlook on Windows takes the
 * first name it knows, then Android's Roboto, then Apple's. Arial was the
 * fallback until then. SERIF stays for the old letter alone (kit.ts shell,
 * `sans: false`).
 */
export const SERIF = "Lora,Georgia,'Times New Roman',serif";
export const SANS = "'DM Sans','Segoe UI',Roboto,-apple-system,BlinkMacSystemFont,'Helvetica Neue',Arial,sans-serif";

// ── The design kit's email look (his yes, 2026-11-13: "yes look") ───────
//
// The kit's emails (docs/brand/kit/email/, the Fable designer's) draw with
// named slots: the page, a raised card, the ink and its shares, hairlines, a
// chart's quiet marks, the button, a feast's rubric and its cross, the
// calendar's fasting registers with the disc each mark stands in, and money's
// three hues.
//
// ONE PALETTE (his word, 2026-11-13 about 16:44 UTC: "keep all the emails
// default Purify colors"): Dark, the app's default, written inline in every
// letter, on a dark screen and on a light one, in a fast and out of it. Until
// round 3 the Sunday email wore Night sky in the Nativity Fast and every
// letter turned to a clean light where a reader's screen was light; both are
// gone, and no letter holds a colour that is not here.
//
// The values are the kit's own, computed by its builder from
// docs/brand/kit/tokens.css and app/globals.css (build.mjs SENT);
// lib/email/__tests__/kit.test.ts holds these to that builder, so a change in
// the kit shows here as a failing test, not as a drift.

export const KIT_SLOTS = [
  "ground",
  "raised",
  "ink",
  "body",
  "quiet",
  "line",
  "rule",
  "mark",
  "button",
  "onButton",
  "rubric",
  "fastStrict",
  "fastFish",
  "fastWineOil",
  "fastFree",
  "fastFast",
  "fastStrictTint",
  "fastFishTint",
  "fastWineOilTint",
  "fastFreeTint",
  "fastFastTint",
  "festal",
  "shop",
  "plus",
  "box",
  "back",
  "tier1",
  "tier2",
  "tier3",
  "tier4",
  "tier5",
] as const;

export type KitSlot = (typeof KIT_SLOTS)[number];
export type KitWears = Record<KitSlot, string>;

/** Dark, the app's default: the one palette a letter is sent in, written inline. */
export const KIT_DARK: KitWears = {
  ground: "#101013",
  raised: "#1d1d20",
  ink: "#ffffff",
  body: "#c3c3c4",
  quiet: "#939395",
  line: "#28282b",
  rule: "#404042",
  mark: "#6b6b6d",
  button: "#ffffff",
  onButton: "#101013",
  rubric: "#e2e2e5",
  fastStrict: "#e05656",
  fastFish: "#60b8ac",
  fastWineOil: "#b28ee2",
  fastFree: "#28c88c",
  fastFast: "#aaaab0",
  fastStrictTint: "#2b191c",
  fastFishTint: "#1a2627",
  fastWineOilTint: "#25202e",
  fastFreeTint: "#132823",
  fastFastTint: "#242427",
  festal: "#eaeaec",
  // Money's colours are the money chart's own, as the admin panel draws it
  // (app/admin/admin-theme.css, --adm-money-*, its dark theme): greys for
  // money in, the lightest for Plus, and red for money given back (his word,
  // 2026-12-08, on Money: "better colors for the chart? white/grey/etc", "do
  // red for expenses"; and on his brief's bar: "better color for this"). They
  // were the kit's blue, green and pink.
  shop: "#b3b3b3",
  plus: "#f2f2f2",
  box: "#666666",
  back: "#ff5c5c",
  // The goals game's tiers (his word, 2026-11-24), for the owner's level-up
  // email alone (docs/brand/kit/email/milestone.html): the kit's --k-tier-*,
  // as the panel's --adm-tier-* (app/admin/admin-theme.css). The fifth is
  // gold, his own exception for his own goals (lib/ui/__tests__/noGold.test.ts).
  tier1: "#3fcf74",
  tier2: "#5aa8ff",
  tier3: "#b78cff",
  tier4: "#ff9a4d",
  tier5: "#f4c542",
};

/**
 * Ven's own emails, on the one design (docs/plans/update-notes/system/system.md; his Yes of January 1, 2027): Dark by
 * its roles, as the app keeps them (lib/looks/roles.json), held there by lib/email/__tests__/theme.test.ts. Only what
 * goes to him wears it (lib/email/ownerKit.ts): his brief, a goal he reached, a new message, a store that asks to open.
 * The readers' letters wear KIT_DARK above. Money keeps KIT_DARK's three, the money chart's own.
 */
export const OWNER_DARK = {
  page: "#101013",
  card: "#1d1d20",
  fill: "#2a2a2e",
  line: "#36363a",
  ink: "#ffffff",
  quiet: "#a8a8ac",
  accent: "#ffffff",
  on: "#101013",
  red: "#ed695e",
  green: "#5abb87",
} as const;

/** The Nativity card's night: Dark's own well and its ink's shares, as the card is in the app (`dark-island`). */
/** With its ink and its quiet words (the retention look's night card, lib/email/retention/look.ts): the builder's NIGHT, held to it by kit.test.ts. */
export const KIT_NIGHT = { ground: "#0b0b0e", line: "#28282b", words: "#c2c2c3", ink: "#ffffff", quiet: "#9d9d9f" } as const;

/**
 * The Christmas card's red, for the free week's two letters alone (lib/email/christmasCard.ts, his word of
 * 2026-12-25: "ensure its a new unique email though and designed"). The 2026 Christmas look's own holly red
 * (app/globals.css), white, and white a little quieter: 8.5 and 6.7 to 1 on it.
 */
export const CHRISTMAS_CARD = { ground: "#9e1623", ink: "#ffffff", quiet: "#f6dfe1" } as const;
