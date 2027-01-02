/**
 * The screens of Purify: an address said as the kind of screen it is.
 *
 * The owner, 2026-10-28: "a system that tracks the user's usage on each
 * screen ... so we know which screens they close the app, leave, whatever".
 * /bible/john/3 and /bible/romans/8 are one screen, "A Bible chapter", and
 * /saints/john-chrysostom is "A saint's page". The admin's Screens view sums
 * page views by these (lib/admin/screensSummary.ts), and the count sent when
 * the app is put away names the screen by one of these words and never by its
 * address (lib/analytics/screenCount.ts), so a count cannot say which saint
 * or which reader's profile was open.
 *
 * ── The list only grows ─────────────────────────────────────────────────
 *
 * The apps carry this file in their bundle, and the server takes a screen
 * only from SCREENS (lib/security/schemas.ts). An app that is never updated
 * keeps sending the words it shipped with, so a word is never renamed or
 * removed: a new screen is a new word, and a word nobody sends any more is
 * harmless. lib/analytics/__tests__/screens.test.ts holds that every page the
 * app has today lands on a word of its own, so a new route that nobody named
 * fails there rather than hiding in "other".
 *
 * Pure, and safe in the browser: no names here. The admin's English names for
 * these words are SCREEN_NAMES in lib/admin/screensSummary.ts.
 */

export const SCREENS = [
  // The tabs.
  "today",
  "bible",
  "discover",
  "prayers",
  "you",
  // Scripture.
  "bible-chapter",
  "bible-verses",
  "reading-plans",
  "reading-plan",
  "walkthroughs",
  "walkthrough",
  "walkthrough-chapter",
  // Prayer.
  "prayers-today",
  "morning-prayers",
  "evening-prayers",
  "prayer",
  "own-rule",
  "hours",
  "hour",
  "akathists",
  "akathist",
  "learning-to-pray",
  "prayer-lesson",
  "chants",
  "chant",
  "campaigns",
  "campaign",
  "campaign-new",
  // The saints and the Church.
  "saints",
  "saint",
  "saint-work",
  "saint-web",
  "calendar",
  "fasting",
  "councils",
  "council",
  "council-document",
  "history",
  "history-age",
  "history-entry",
  "heresies",
  "heresy",
  // Study.
  "theology",
  "doctrine",
  "theology-topic",
  "theology-step",
  "theology-reading",
  "topics",
  "topic",
  "apologetics",
  "apologetics-answer",
  "fathers-on",
  "fathers-on-struggle",
  "florilegium",
  "dictionary",
  "catechism",
  "catechism-collections",
  "catechism-collection",
  "who-said-it",
  "reading",
  "reading-collection",
  "reading-paths",
  "reading-path",
  "reading-councils",
  "reading-council",
  // Your books (2.0): every book of the Fathers begun, each where it was left.
  "reading-books",
  // The Library's two lists (N24): every theme, and the traditions.
  "reading-themes",
  "reading-traditions",
  "start",
  "first-liturgy",
  // "Come with me on Sunday" (N28): the page a friend opens, and the page it is made on. By name alone: what the invitation
  // says stands after the # of its address, and no visit carries that (lib/parishes/__tests__/come.test.ts).
  "invitation",
  "invite",
  // The reader's own.
  "account-settings",
  // The users' Vault (N86): what a reader has earned, read and kept. By name alone, as all of these.
  "vault",
  "saved",
  "journal",
  "settings",
  "profile",
  "community",
  "parishes",
  "sign-in",
  // Purify Wrapped (N85): the reader's own year, told once it is over.
  "wrapped",
  // Purify itself.
  "plus",
  "whats-new",
  "about",
  "faq",
  "legal",
  "support",
  // Retired (2.1): its address leads to the contact page. The word stays, as every word does.
  "language-editor",
  "email-lists",
  // The shop.
  "shop",
  "shop-item",
  "shop-category",
  "shop-store",
  "cart",
  "checkout",
  "shop-other",
  "seller",
  // The QR on the EIKON thank-you card: the Plus that comes with an order.
  "order-gift",
  "gift-card",
  "give",
  "give-thanks",
  // Anything else.
  "other",
] as const;

export type ScreenKey = (typeof SCREENS)[number];

/**
 * Patterns, the first that fits wins, so a fixed word comes before the
 * wildcard beside it (/prayers/morning before /prayers/*). "*" is one
 * segment of the address, "**" is one or more.
 */
const RULES: readonly (readonly [string, ScreenKey])[] = [
  ["/", "today"],
  ["/discover", "discover"],

  ["/bible", "bible"],
  ["/bible/multi", "bible-verses"],
  ["/bible/*/*", "bible-chapter"],
  ["/plans", "reading-plans"],
  ["/plans/*", "reading-plan"],
  ["/walkthroughs", "walkthroughs"],
  ["/walkthroughs/*", "walkthrough"],
  ["/walkthroughs/*/*", "walkthrough-chapter"],

  ["/prayers", "prayers"],
  ["/prayers/today", "prayers-today"],
  ["/prayers/morning", "morning-prayers"],
  ["/prayers/evening", "evening-prayers"],
  ["/prayers/personal", "own-rule"],
  ["/prayers/personal/*", "own-rule"],
  ["/prayers/names", "own-rule"],
  ["/prayers/hours", "hours"],
  ["/prayers/hours/*", "hour"],
  ["/prayers/akathists", "akathists"],
  ["/prayers/akathists/*", "akathist"],
  ["/prayers/learning", "learning-to-pray"],
  ["/prayers/learning/*", "prayer-lesson"],
  ["/prayers/*", "prayer"],
  ["/chants", "chants"],
  ["/chants/*", "chant"],
  ["/campaigns", "campaigns"],
  ["/campaigns/mine", "campaigns"],
  ["/campaigns/new", "campaign-new"],
  // /campaigns/detail?id= is the apps' way to a campaign; the website uses /campaigns/<id>.
  ["/campaigns/*", "campaign"],

  ["/saints", "saints"],
  ["/saints/*", "saint"],
  ["/saints/*/web", "saint-web"],
  ["/saints/*/*", "saint-work"],
  ["/calendar", "calendar"],
  ["/fasting", "fasting"],
  ["/councils", "councils"],
  ["/councils/*", "council"],
  ["/councils/*/*", "council-document"],
  ["/history", "history"],
  ["/history/ages/*", "history-age"],
  ["/history/*", "history-entry"],
  ["/history/apostolic-succession/*", "history-entry"],
  ["/history/apostolic-succession/*/*", "history-entry"],
  ["/heresies", "heresies"],
  ["/heresies/*", "heresy"],

  ["/theology", "theology"],
  ["/theology/doctrine", "doctrine"],
  ["/theology/*", "theology-topic"],
  ["/theology/path/*", "theology-step"],
  ["/theology/*/read", "theology-reading"],
  ["/topics", "topics"],
  ["/topics/*", "topic"],
  ["/apologetics", "apologetics"],
  ["/apologetics/*", "apologetics-answer"],
  ["/fathers-on", "fathers-on"],
  ["/fathers-on/*", "fathers-on-struggle"],
  ["/florilegium", "florilegium"],
  ["/florilegium/*", "florilegium"],
  // A starter's own page (1.9, build 89 note 6): one of four whole passages to begin a gathering with.
  ["/florilegium/begin/*", "florilegium"],
  ["/dictionary", "dictionary"],
  ["/catechism", "catechism"],
  ["/catechism/collections", "catechism-collections"],
  ["/catechism/collections/*", "catechism-collection"],
  ["/who-said-it", "who-said-it"],
  ["/reading", "reading"],
  ["/reading/books", "reading-books"],
  ["/reading/themes", "reading-themes"],
  ["/reading/traditions", "reading-traditions"],
  ["/reading/collections/*", "reading-collection"],
  ["/reading/paths", "reading-paths"],
  ["/reading/paths/*", "reading-path"],
  ["/reading/councils", "reading-councils"],
  ["/reading/councils/*", "reading-council"],
  ["/start", "start"],
  ["/start/first-liturgy", "first-liturgy"],
  ["/start/first-liturgy/*", "first-liturgy"],
  // Its seven questions (2.1, N31).
  ["/start/*", "start"],
  ["/come", "invitation"],
  ["/parishes/invite", "invite"],

  ["/account", "you"],
  ["/account/**", "account-settings"],
  ["/vault", "vault"],
  ["/saved", "saved"],
  ["/journal", "journal"],
  // The page the journal is written on (1.9, Fable round 3): the journal's own.
  ["/journal/write", "journal"],
  ["/settings", "settings"],
  // The reading modes' own page (1.9): every palette on its shelf. Settings' own.
  ["/settings/reading-mode", "settings"],
  // Settings' parts (2.1, round 12, 7).
  ["/settings/*", "settings"],
  ["/wrapped", "wrapped"],
  ["/u/*", "profile"],
  // A shared journal page (1.9, step 3): a page of the journal, read by its visitor.
  ["/p/*", "journal"],
  ["/community", "community"],
  ["/community/**", "community"],
  ["/parishes", "parishes"],
  ["/signin", "sign-in"],
  ["/signup", "sign-in"],
  ["/signout", "sign-in"],
  ["/forgot", "sign-in"],
  ["/reset", "sign-in"],
  ["/set-password", "sign-in"],

  ["/premium", "plus"],
  ["/pricing", "plus"],
  // "Your plan": the reader's own subscription, not a reading plan.
  ["/plan", "plus"],
  ["/whats-new", "whats-new"],
  // Every release before the newest (2.1): a part of What's new, which alone leads there.
  ["/whats-new/earlier", "whats-new"],
  ["/about", "about"],
  // Photo credits (1.9): a part of About, which alone leads there.
  ["/credits", "about"],
  // The GNU GPL beside the Almeida (1.9): reached from the Almeida's line under a chapter, so a part of the Bible.
  ["/credits/gpl", "bible"],
  ["/faq", "faq"],
  ["/privacy", "legal"],
  ["/terms", "legal"],
  ["/support", "support"],
  ["/support/**", "support"],
  ["/language-editor", "language-editor"],
  ["/email/unsubscribe", "email-lists"],
  // The welcome email's first-week guide, asked for by the reader's own tap (lib/email/retention/firstWeekAsk.ts).
  ["/email/first-week", "email-lists"],
  // Where the change-of-email links land (Admin's 80536b131): part of account settings.
  ["/email/change", "account-settings"],

  // The gift card (2.0): opened from its email, and given on the website.
  ["/gift/card", "gift-card"],
  ["/give/thanks", "give-thanks"],
  ["/give", "give"],
  ["/gift", "order-gift"],
  ["/shop", "shop"],
  ["/shop/icons/*", "shop-item"],
  ["/shop/category/*", "shop-category"],
  ["/shop/stores", "shop-store"],
  ["/shop/cart", "cart"],
  ["/shop/checkout/**", "checkout"],
  ["/shop/sell", "seller"],
  ["/shop/sell/**", "seller"],
  ["/shop/seller", "seller"],
  ["/shop/seller/**", "seller"],
  ["/shop/ambassador", "shop-other"],
  ["/shop/policies", "shop-other"],
  ["/shop/support", "shop-other"],
  ["/shop/request", "shop-other"],
  ["/shop/requests", "shop-other"],
  ["/shop/orders", "shop-other"],
  ["/shop/orders/**", "shop-other"],
  ["/shop/messages", "shop-other"],
  ["/shop/messages/**", "shop-other"],
  // A piece at its own address, /shop/<kind>/<address> (lib/shop/address.ts, 2026-12-19), after every fixed word
  // above; the icons' /shop/icons/* is named with them.
  ["/shop/*/*", "shop-item"],
  // A seller's storefront: /shop/<store>, after every fixed word above.
  ["/shop/*", "shop-store"],
];

const COMPILED = RULES.map(([pattern, screen]) => ({ parts: pattern.split("/").filter(Boolean), screen }));

/**
 * The address as a reader would say it: no fragment, no query, one trailing
 * slash dropped, so /prayers/evening/ (the apps' export writes the slash) and
 * /prayers/evening are one page. The same rule as cleanPath() in
 * lib/admin/rollups.ts, which is server-only.
 */
export function screenPath(path: string | null | undefined): string {
  let p = (path || "/").split("#")[0].split("?")[0];
  if (p.length > 1 && p.endsWith("/")) p = p.slice(0, -1);
  return p || "/";
}

function fits(parts: readonly string[], segs: readonly string[]): boolean {
  for (let i = 0; i < parts.length; i++) {
    if (parts[i] === "**") return segs.length > i;
    if (i >= segs.length) return false;
    if (parts[i] !== "*" && parts[i] !== segs[i]) return false;
  }
  return parts.length === segs.length;
}

/** The screen an address shows. Anything this does not know is "other". */
export function screenOf(path: string | null | undefined): ScreenKey {
  const segs = screenPath(path).toLowerCase().split("/").filter(Boolean);
  for (const rule of COMPILED) if (fits(rule.parts, segs)) return rule.screen;
  return "other";
}

export function isScreen(word: unknown): word is ScreenKey {
  return typeof word === "string" && (SCREENS as readonly string[]).includes(word);
}
