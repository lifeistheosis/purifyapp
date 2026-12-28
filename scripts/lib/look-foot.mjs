// A look's foot in the apps, as app/globals.css says it: how far from the screen's foot it begins (--foot-clear) and
// how much higher its picture stands there than on the website, for the tab bar's height (--foot-up, 2026-12-28).
// One reading for the three walks that hold words to it: scene-check, last-words-walk and prayer-ground-walk.

/** { begins, quarter }: how far from the screen's foot it begins, and where it is a quarter drawn. Null for a look with no foot. */
export function lookFoot(css, look) {
  const sheet = css.replace(/\/\*[\s\S]*?\*\//g, "");
  if (/html\[data-look\]:not\(([^)]*)\) body::after/.exec(sheet)?.[1].includes(`[data-look="${look}"]`)) return null;
  const px = (name) => Number(new RegExp(`html\\[data-look="${look}"\\] \\{[^}]*${name}:\\s*(\\d+)px`).exec(sheet)?.[1] ?? 0);
  const [solid, clear] = [px("--foot-solid"), px("--foot-clear")];
  if (!clear) return null;
  const raised = /html\.is-native:is\(([^)]*)\) \{\s*--foot-up: max\(0px, calc\(var\(--tab-bar-h\) - (\d+)px\)\);/.exec(sheet);
  // The walks' browser is Android's: the first of the bar's two sizes.
  const bar = Number(/--tab-bar-full:\s*(\d+)px/.exec(sheet)?.[1]);
  const up = raised?.[1].includes(`[data-look="${look}"]`) ? bar - Number(raised[2]) : 0;
  // The foot's own fade is a quarter half way between where it is whole and where it is gone (body::after's mask). It was
  // read as 72 percent of --foot-clear, true of most looks and not of the garland, whose foot is whole to its leaves' tips.
  return { begins: up + clear, quarter: up + (solid + clear) / 2 };
}
