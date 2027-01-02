import { DEFAULT_PALETTE_HERE } from "./frontPage";
import { MARBLE_FOR_ALL } from "./marble";

// The palette ids the pre-paint script in app/layout.tsx may apply before
// React runs.
//
// A hand-kept literal list on purpose, not a projection of READING_THEMES:
// the script is a string injected into <head>, it must not depend on the
// bundling order of anything else, and the list is what
// lib/reader/__tests__/prepaint.test.ts holds against READING_THEMES so a
// palette added to the registry cannot be forgotten here. "default" is not
// listed because it is the absence of the attribute.
//
// A look (1.9) is not in that list: it has two of its own below, by what it
// is worn over.
//
// Applying is optimistic. The script cannot consult entitlements (they are
// async and it runs before paint), so it applies whatever the device stored
// and components/theme/AppThemeController.tsx corrects it a frame later when
// the reader is not entitled. That was already true for Candlelight and
// Monastery; the collection palettes follow the same rule.

export const PREPAINT_THEME_IDS: readonly string[] = [
  "candlelight",
  "monastery",
  "parchment",
  "black",
  "councils",
  "cappadocian",
];

// The looks (1.9), by what each is worn over: `data-look` alone over Dark,
// and over Light with Light's own mode beside it (themeAttributes in
// lib/reader/readingModes.ts, which the test holds these two lists to).
export const PREPAINT_LOOKS_DARK: readonly string[] = ["nightsky", "dawn", "incense", "athos", "forest", "mosaic", "damask"];
export const PREPAINT_LOOKS_LIGHT: readonly string[] = ["jordan", "blush", "rose", "lavender", "olive", "stone", "linen", "christmas2026", "marble2026"];

// A palette the app no longer offers, and what stands in for it, mirrored
// from RETIRED_THEMES in lib/reader/readingModes.ts as a literal: a device
// that still stores Fire opens in Candlelight from the first paint, Galilee
// in Forest, Patmos in Linen and Desert in Roses, not in Dark for a frame. Each stand-in is
// one the script applies below: a palette of PREPAINT_THEME_IDS, or a look of
// the two lists above, so the stand-in is worn as it would be if chosen.
export const PREPAINT_RETIRED: Readonly<Record<string, string>> = { fire: "candlelight", galilee: "forest", patmos: "linen", desert: "rose" };

/** The storage key, mirrored from lib/reader/readingModes.ts as a literal. */
const KEY = "purify.reader.theme";
/** Candlelight at Vespers (1.9), mirrored from lib/reader/vespers.ts: the switch, and the night's two moments. */
const VESPERS = "purify.reader.vespers";
const VESPERS_WINDOW = "purify.reader.vespers.window";
/** The sunrise a reader's own pick is worn until (lib/reader/vespers.ts, passTonight): through it, their palette and not Candlelight. */
const VESPERS_PASS = "purify.reader.vespers.pass";
/** The season's look (2.0), mirrored from lib/reader/christmas.ts as literals: the look and the keepsake. */
const CHRISTMAS = "christmas2026";
const KEEPSAKE_KEY = "purify.keepsake.christmas2026";
/** The look of 2026 (N85), mirrored from lib/reader/marble.ts: the look and its keepsake. */
const MARBLE = "marble2026";
const MARBLE_KEY = "purify.keepsake.marble2026";

export const THEME_PREPAINT = [
  "(function(){try{",
  `var t=localStorage.getItem('${KEY}');`,
  // A palette the app no longer offers reads as its stand-in.
  `var r=${JSON.stringify(PREPAINT_RETIRED)};if(t&&Object.prototype.hasOwnProperty.call(r,t))t=r[t];`,
  // Through the night kept by AppThemeController, while the switch is on:
  // Candlelight, so the app opens after dark already in it.
  `if(localStorage.getItem('${VESPERS}')==='1'){`,
  `var w=(localStorage.getItem('${VESPERS_WINDOW}')||'').split(','),n=Date.now();`,
  // Not on a night the reader picked a palette of their own in: that pick is worn until its sunrise.
  `if(w.length===2&&n>=+w[0]&&n<+w[1]&&!(n<+localStorage.getItem('${VESPERS_PASS}'))){t='candlelight';var night=1;}}`,
  "var d=document.documentElement;",
  // Through December 2026 the root says it is the season, for the picker, and opening the app in it keeps
  // the look for good, on the device before anything is drawn (the keepsake); a reader who keeps it has its
  // page in Settings after the season. The look itself is worn only once chosen, stored as any palette is
  // and painted below with them: the reader's own stays (build 108 note 1, his word of 2026-12-06: "keep the
  // theme the user was already using"). In a guard of its own: a storage that refuses the write, or anything
  // else here, leaves the reader's own palette painted below as it always was.
  "try{var c=new Date();if(c.getFullYear()===2026&&c.getMonth()===11){d.setAttribute('data-season','christmas');",
  `if(!localStorage.getItem('${KEEPSAKE_KEY}'))localStorage.setItem('${KEEPSAKE_KEY}','2026-12-'+('0'+c.getDate()).slice(-2));}`,
  `var k=[];if(localStorage.getItem('${KEEPSAKE_KEY}'))k.push('${CHRISTMAS}');`,
  `if(${MARBLE_FOR_ALL}||localStorage.getItem('${MARBLE_KEY}'))k.push('${MARBLE}');`,
  "if(k.length)d.setAttribute('data-keepsakes',k.join(' '));}catch(e){}",
  // The website's front page wears its own default palette, whatever the reader chose (his word of 2026-12-06,
  // "ensure the web design default is on default color for when users go to see it"); the apps' Today keeps
  // the reader's. The rule is lib/reader/frontPage.ts's, as an expression over location.
  `if(${DEFAULT_PALETTE_HERE})t=null;`,
  `if(t&&${JSON.stringify(PREPAINT_THEME_IDS)}.indexOf(t)>-1){`,
  "d.setAttribute('data-reading-mode',t);}",
  // A look: itself over Dark, or over Light with Light's mode beside it.
  `else if(t&&${JSON.stringify(PREPAINT_LOOKS_DARK)}.indexOf(t)>-1){`,
  "d.setAttribute('data-look',t);}",
  `else if(t&&${JSON.stringify(PREPAINT_LOOKS_LIGHT)}.indexOf(t)>-1){`,
  "d.setAttribute('data-reading-mode','parchment');d.setAttribute('data-look',t);}",
  "}catch(e){}})();",
].join("");
