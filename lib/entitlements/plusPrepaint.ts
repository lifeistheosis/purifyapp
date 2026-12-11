// A reader's Plus, known before the first paint (2.1; his report of 2026-12-11:
// "the plus shows up for a split second when the website loads in").
//
// The bars draw the Plus pill only for a reader who does not hold Plus or Pro
// (the computer's bar and the phone's, docs/plans/v2.1/topbar-revamp/). But the
// page's HTML is drawn before anyone is known: on the website by the server,
// in the apps by the export. So the pill stood in that first frame for every
// holder, and went when React read the tier the device keeps
// (lib/entitlements/usePremiumTier.ts, "purify:premiumTier"). This sets
// `data-holds-plus` on <html> before anything paints when that kept tier is
// Plus or Pro, and app/globals.css hides every pill marked `data-plus-pill`
// under it; usePremiumTier keeps the attribute in step with each answer after.
//
// No imports, so the string depends on nothing else's bundling order, as
// lib/streak/streakPrepaint.ts; lib/entitlements/__tests__/plusPrepaint.test.ts
// runs it against a stored device.

/** The attribute on <html>, and the key the tier is kept under (usePremiumTier). */
export const HOLDS_PLUS_ATTR = "data-holds-plus";

export const PLUS_PREPAINT = [
  "(function(){try{",
  "var t=window.localStorage.getItem('purify:premiumTier');",
  "if(t==='plus'||t==='pro')document.documentElement.setAttribute('data-holds-plus','');",
  "}catch(e){}})();",
].join("");
