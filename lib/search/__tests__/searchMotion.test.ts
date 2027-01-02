// The one search opens and closes in one movement (N18), on the page it was
// asked from, and Back gives its answers back.
//
// His words: "pressing the search created a weird visual bug and isn't
// smooth when transitioning to that acreen" (2026-11-13), and of Android 122
// "the universal search system is buggy and unoptimized. it needs a clean
// smooth redesign". What a reader would notice if this broke: a page cut
// away to an empty one and the words coming after; a field that appears
// beside the magnifier that was tapped; a screen that goes by a cut; the
// answers gone after one of them was opened; anything moving for a reader
// who asked for stillness.
//
// Read as text: the screen is a client component and vitest runs in node
// (vitest.config.ts). The frames are looked at on the built app, by
// scripts/search-motion-walk.mjs and the walk's section 44.

import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

const ROOT = process.cwd();
const read = (file: string) => fs.readFileSync(path.join(ROOT, file), "utf8").replace(/\r\n/g, "\n");
const code = (file: string) =>
  read(file)
    .replace(/\{\s*\/\*(?:(?!\*\/)[\s\S])*\*\/\s*\}/g, "")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "");
const css = read("components/search/search.css").replace(/\/\*[\s\S]*?\*\//g, "");
const phone = css.slice(0, css.indexOf("@media (min-width: 768px)"));
const screen = code("components/search/CommandPalette.tsx");

/** The bodies of the rules whose selector is exactly this. */
const rule = (selector: string) => {
  const bodies: string[] = [];
  for (let at = phone.indexOf(`\n${selector} {`); at >= 0; at = phone.indexOf(`\n${selector} {`, at + 1)) bodies.push(phone.slice(phone.indexOf("{", at) + 1, phone.indexOf("}", at)));
  return bodies.join("\n");
};
/** The body of a function declared as `const <name> = useCallback(...)`, up to the next declaration at its depth. */
const fn = (name: string) => {
  const at = screen.indexOf(`  const ${name} = `);
  if (at < 0) return "";
  const next = screen.slice(at + 1).search(/\n {2}(const|function|useEffect|useLayoutEffect|if \()/);
  return screen.slice(at, next < 0 ? undefined : at + 1 + next);
};

describe("the search opens in the tap, in one movement (N18)", () => {
  it("covers the page first and brings its words 40ms after, in the times a page leaves and arrives in", () => {
    expect(rule('[data-at="open"] .search-ground')).toContain("transition-delay: 0s;");
    expect(rule(".search-ground") + rule(".search-sheet,\n.search-back,\n.search-esc")).toContain("transition: opacity var(--duration-route-exit) var(--ease-house)");
    expect(rule('[data-at="open"] :is(.search-sheet, .search-back, .search-esc)')).toContain("transition: opacity var(--duration-route-enter) var(--ease-house) 40ms;");
  });

  it("moves opacity and one transform, and nothing else", () => {
    const moved = [...css.matchAll(/transition(?:-property)?:\s*([^;]+);/g)].flatMap(([, list]) => list.split(",").map((one) => one.trim().split(/\s+/)[0]));
    expect(moved.length).toBeGreaterThan(5);
    for (const property of moved) expect(["opacity", "transform", "visibility", "none"]).toContain(property);
  });

  it("brings the field out of the magnifier that was tapped, its own laid over it", () => {
    const aim = screen.slice(screen.indexOf("function aim("), screen.indexOf("const REST"));
    expect(aim).toContain('from.querySelector("svg")');
    expect(aim).toContain('run?.querySelector(".search-glass")');
    expect(rule('.search-screen:not([data-at="open"], [data-run="none"]) .search-run')).toContain("translate3d(var(--run-x, 0), var(--run-y, 0), 0)");
    // It is put there without travelling there: the way back is the transition's first, or the field never leaves its place.
    expect(rule(".search-screen[data-still] .search-run")).toContain("transition: none;");
    expect(screen.slice(screen.indexOf("function lay("), screen.indexOf("function aim("))).toMatch(/aim\(screen, from\);\s*screen\.dataset\.still = "";\s*void screen\.offsetWidth;\s*delete screen\.dataset\.still;/);
    expect(fn("show")).toMatch(/lay\(screen, opener\);\s*screen\.dataset\.at = "open";/);
    // Left behind an answer's page it was still marked open, and opened from there it stood on the screen at once.
    expect(fn("show")).toMatch(/if \(root\.current\?\.hidden\) delete root\.current\.dataset\.at;/);
    // Every way in says which it is.
    for (const file of ["components/search/SearchTrigger.tsx", "components/search/SearchField.tsx", "components/nav/MobileTopBar.tsx", "components/theology/TheologyHub.tsx", "components/theology/SearchTheology.tsx", "components/theology/TheologySearch.tsx"]) {
      expect(code(file), file).toMatch(/openSearch\([^;]*, undefined, e\.currentTarget\)/);
    }
  });

  it("takes the focus inside the tap, which is when a phone raises its keys", () => {
    const show = fn("show");
    const drawnInTheTap = show.indexOf("flushSync(");
    expect(drawnInTheTap).toBeGreaterThan(0);
    // Laid out already, and not: the focus is taken before anything is waited for.
    const laid = show.slice(0, drawnInTheTap);
    expect(laid).toMatch(/root\.current\.dataset\.at = "open";\s*input\.current\?\.focus\(\{ preventScroll: true \}\);/);
    expect(laid.indexOf("requestAnimationFrame(")).toBeGreaterThan(laid.indexOf("input.current?.focus("));
    expect(show.slice(drawnInTheTap)).toContain("input.current?.focus({ preventScroll: true })");
    expect(show.slice(drawnInTheTap)).not.toMatch(/setTimeout\(|requestAnimationFrame|await /);
  });

  it("is laid out as the finger comes down, unseen and under the page, so that the tap has only to show it", () => {
    const ready = fn("ready");
    expect(ready).toMatch(/flushSync\(\(\) => begin\(turn\)\);[\s\S]*lay\(root\.current, way\);/);
    // Never over one that is up, on its way out, or kept for Back.
    expect(ready).toContain("if (root.current?.dataset.at) return;");
    expect(rule(".search-screen:not([data-at])")).toContain("z-index: -1;");
    expect(rule('.search-screen:not([data-at="open"]) :is(.search-ground, .search-sheet, .search-back, .search-esc, .search-run)')).toContain("opacity: 0;");
    // An inherited property on the screen as it opens has the whole of it styled again in the tap.
    expect(phone).not.toMatch(/\.search-screen:not\(\[data-at(="open")?\]\) \{[^}]*(pointer-events|visibility|color)/);
    // It was no tap: put away again.
    expect(fn("unready")).toContain("root.current.hidden = true;");
    expect(screen).toMatch(/addEventListener\("pointercancel", onLift/);
  });

  it("is drawn in the apps before it is asked for, and on the website only then", () => {
    expect(screen).toMatch(/if \(!isNativeClient\(\)\) return;[\s\S]{0,200}window\.setTimeout/);
    expect(screen).toContain("hidden={!shown}");
    // A finger coming down on a way in sends for the lists before it is lifted.
    expect(screen).toContain('e.target.closest("[data-search-door], [data-search-opener]")');
    expect(screen).toMatch(/hurryLibrary\(\);\s*void warmLibrary\(\)\.catch/);
    for (const file of ["components/search/SearchTrigger.tsx", "components/nav/MobileTopBar.tsx"]) expect(code(file), file).toContain('data-search-opener=""');
  });
});

describe("the search closes the way it came (N18)", () => {
  it("lets its words go first and its ground 40ms after, lets a finger through, and is gone when the fade ends", () => {
    expect(rule(".search-ground")).toMatch(/transition: opacity var\(--duration-route-exit\) var\(--ease-house\) 40ms;/);
    expect(rule('.search-screen[data-at="leaving"]')).toContain("pointer-events: none;");
    const close = fn("close");
    expect(close).toMatch(/aim\(screen, from\.current\);\s*screen\.dataset\.at = "leaving";/);
    expect(fn("gone")).toContain("delete root.current.dataset.at;");
    expect(close).toContain("going.current = window.setTimeout(gone, LEAVES_MS);");
    // No shorter than its longest fade: the exit's 140ms after 40, and the field's 240.
    expect(Number(/const LEAVES_MS = (\d+);/.exec(screen)?.[1])).toBeGreaterThanOrEqual(240);
  });

  it("gives the page back as it begins to leave: the tab bar, the page's own scroll, and Back", () => {
    expect(screen).toContain("const covering = shown && !closing;");
    expect(screen).toMatch(/useLayoutEffect\(\(\) => \{\s*if \(!covering\) return;\s*setOverlayOpen\(true\);\s*lockBodyScroll\(\);/);
    expect(screen).toContain("useAndroidBack(covering, close);");
  });

  it("opened again as it goes, it stays", () => {
    const show = fn("show");
    expect(show.indexOf("window.clearTimeout(going.current);")).toBeGreaterThan(0);
    expect(show).toContain("setClosing(false);");
    expect(show).toContain("setOpen(true);");
  });
});

describe("an answer's page comes over the search, and Back gives the answers back (N18)", () => {
  it("opens an answer by its link, and keeps the search for the page it was left on", () => {
    const go = fn("onGo");
    expect(go).toContain("else setLeft(window.location.pathname);");
    // On the page it is already over, it only goes.
    expect(go).toMatch(/samePage\([\s\S]*\) close\(\);/);
    expect(go).not.toMatch(/router\.|setOpen\(false\)/);
    expect(screen).toContain("const shown = open && (left === null || samePage(left, path));");
  });

  it("is there again only by Back: the same page reached another way is only the page", () => {
    expect(screen).toMatch(/left !== null && samePage\(left, path\) && !isReturning\(\) && !inBrowserStep\(\)/);
  });

  it("holds the tapped answer under the finger until its page comes", () => {
    expect(code("lib/nav/going.ts")).toContain("[data-search-screen]");
  });
});

describe("the search is still under the motion switch", () => {
  // The overseer, of Android 130: with motion off the small plates beside the names stood light grey for a frame.
  it("has the look's own fill under a plate until its picture comes, never the light ink of a print alone", () => {
    // Said so strongly because app/pieces.css gives a print its ground with the shorthand, which would take this away.
    expect(rule("html:root:root .search-plate .print")).toContain("background-color: var(--fill);");
  });

  it("opens and closes at once, the stylesheet and the screen alike", () => {
    for (const moves of [".search-ground, .search-sheet, .search-back, .search-esc, .search-run", ".search-found, .search-rest"]) {
      expect(rule(`:where([data-motion="reduce"]) .search-screen :is(${moves})`), moves).toContain("transition: none;");
    }
    expect(rule(':where([data-motion="reduce"]) .search-day')).toContain("transition: none;");
    expect(fn("close")).toMatch(/if \(!screen \|\| prefersReducedMotion\(\)\) \{[\s\S]*gone\(\);\s*return;/);
  });
});
