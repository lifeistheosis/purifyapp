// Where each part of Plus lives in the app, for a reader who has it: the door under its live screen on their plan
// (components/billing/PlusTry.tsx, `owned`) and on the sheet's welcome after they join (components/billing/UpgradeModal.tsx).
// Until the update notes' N72 only six of the fifteen had one, and the rest, seen on the plan, led nowhere.
//
// Two have none because they have no page: Ambience is a sheet over what is playing, and its live screen is that sheet's own
// sounds; Remember the verse is a card that comes to Today on its day.
//
// Pure, so lib/premium/__tests__/planPosters.test.ts can hold each address to a page of the app.

export const PLUS_PLACES: Readonly<Record<string, string>> = {
  // John 1, where the Greek always pairs with the English verse for verse: Genesis 1 opened on a page with no Greek to tap
  // (build 89 note 12, "the Greek doesn't pull up anything").
  "word-study": "/bible/john/1",
  "reading-modes": "/settings/reading-mode",
  "cross-refs": "/bible/john/1",
  journal: "/journal",
  offline: "/settings/storage",
  compare: "/bible/john/1",
  plans: "/plans",
  florilegium: "/florilegium",
  sync: "/settings/account",
  // The council whose Thread the tile shows.
  "immersive-history": "/history/council-of-florence",
  profile: "/account/profile/edit",
  "supporter-mark": "/settings/account",
  "discord-frames": "/settings",
};
