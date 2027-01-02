import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

import {
  BACK_FALLBACK_MS,
  backFloor,
  backOutcome,
  OWN_HEADER_PATTERNS,
  searchesItself,
  shouldShowBack,
  TAB_ROOTS,
} from "../backBar";

/**
 * The back bar's exclusion list must match the tree.
 *
 * NativeBackBar hides itself on routes that already show a MobileTopBar, or
 * the reader gets two stacked headers. That list is hand-written, so it rots:
 * a new page with its own header ships a doubled chevron, and a stale pattern
 * silently strips the back button off a page that needs one, which is the
 * exact bug the component exists to fix. Both directions are asserted here.
 *
 * THE SCAN WALKS LAYOUTS, NOT JUST PAGES. That is not defensive padding, it
 * is the case that already existed and was already missed once: the five
 * /account routes get their bar from account/(signed)/layout.tsx, and nothing
 * in their own page files says so. A page-only scan called them ordinary and
 * would have stacked a second bar on all five.
 */

const APP = path.join(process.cwd(), "app", "(app)");

// NOTE if this suite ever fails with a surprisingly small page count: a native
// export (npm run build:android / build:ios) MOVES eight directories out of the
// tree for the duration of the build, app/api and app/(app)/shop/seller among
// them. Run vitest while one is in flight and the scan sees a partial tree.
// None of the excluded routes live in a stashed directory, so the exclusion
// assertions still hold, but the count floor below is what would go first.

/**
 * A JSX mount, not a mention. Half this repo's files discuss the bar in prose.
 *
 * AccountTopBar is a component allowed to stand for the bar (1.6): the
 * account layout mounts it, and it is a MobileTopBar whose name and way back
 * follow the address, which a layout cannot know. GatheringBar is the other
 * (1.9): a gathering's page mounts it, and it is a MobileTopBar whose name is
 * the gathering's own, which only the device knows. ManBar is the third (2.2,
 * N17): in the apps a bishop's page mounts it, and it is a MobileTopBar whose
 * name is the man's the query asks for. The last tests of this block hold each
 * to drawing a MobileTopBar on every path.
 */
const MOUNTS = /<(MobileTopBar|AccountTopBar|GatheringBar|ManBar|JournalWritePage)[\s/>]/;
const STANDS_FOR_THE_BAR = "AccountTopBar.tsx";
const STAND_FOR_THE_BAR = new Set([STANDS_FOR_THE_BAR, "GatheringBar.tsx", "ManBar.tsx"]);
/**
 * Outlines that draw their page's own bar while the page is on its way, only on addresses whose page mounts that
 * bar itself, so what the scan reads of the route is still true. The reader's outline (2.1, his report of
 * 2026-12-19): drawn only for /saints/<saint>/<work> (saintsOutlineKind, lib/ui/__tests__/ownOutlines.test.ts),
 * whose page mounts <MobileTopBar plates back>.
 */
const OUTLINES_WITH_THEIR_PAGES_BAR = new Set(["SaintsOutlines.tsx"]);

function read(file: string): string {
  return fs.readFileSync(file, "utf8");
}

/** Every page.tsx under app/(app), with its route and its layout chain. */
function routes(): { file: string; route: string; ownHeader: boolean }[] {
  const out: { file: string; route: string; ownHeader: boolean }[] = [];

  const walk = (dir: string) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(p);
        continue;
      }
      if (entry.name !== "page.tsx") continue;

      // The layout chain: this page's directory up to app/(app) inclusive.
      // A layout anywhere on it renders on this route.
      const chain: string[] = [p];
      let d = dir;
      for (let hop = 0; hop < 40; hop++) {
        const l = path.join(d, "layout.tsx");
        if (fs.existsSync(l)) chain.push(l);
        if (path.resolve(d) === path.resolve(APP)) break;
        d = path.dirname(d);
      }

      const rel = path.relative(APP, p).replace(/\\/g, "/");
      const route =
        "/" +
        rel
          .replace(/\/?page\.tsx$/, "")
          // Route groups are organisational and contribute no URL segment.
          // Dropping them is what turns account/(signed)/profile into
          // /account/profile, which is the path shouldShowBack actually sees.
          .split("/")
          .filter((seg) => seg && !/^\(.*\)$/.test(seg))
          .join("/");

      out.push({
        file: rel,
        route: route === "/" ? "/" : route.replace(/\/+$/, ""),
        ownHeader: chain.some((f) => MOUNTS.test(read(f))),
      });
    }
  };

  walk(APP);
  return out;
}

/** Dynamic segments filled in, so the route can be run through the real regexes. */
function concrete(route: string): string {
  return route.replace(/\[\[?\.{3}?[^\]]+\]\]?/g, "x").replace(/\[[^\]]+\]/g, "x");
}

const PAGES = routes();

/** A page's file and every component it draws, as far as their imports go. */
function drawnBy(file: string, seen = new Set<string>()): Set<string> {
  if (seen.has(file)) return seen;
  seen.add(file);
  for (const [, spec] of read(file).matchAll(/from "([^"]+)"/g)) {
    const base = spec.startsWith("@/components/") ? path.join(process.cwd(), spec.slice(2)) : spec.startsWith(".") ? path.resolve(path.dirname(file), spec) : null;
    if (base && fs.existsSync(`${base}.tsx`)) drawnBy(`${base}.tsx`, seen);
  }
  return seen;
}

/*
 * One search on a screen (2.1, the fifty, 10), on the back bar as on a page's own: until 2.1 it had no search at all,
 * so 25 of its pages could not be searched from (his word, 2026-12-25: "the top bar should always stay consistent
 * throughout the app").
 */
describe("the back bar's search", () => {
  const under = PAGES.filter((p) => !p.ownHeader && shouldShowBack(concrete(p.route)));

  it("stands on every page but those that search their own list in a field of their own", () => {
    expect(under.length).toBeGreaterThan(25);
    const own = under.filter((p) =>
      // The journal's own field is in a sheet that a post opens, not on the page.
      [...drawnBy(path.join(APP, p.file))].some((f) => !f.includes(`${path.sep}journal${path.sep}`) && /<(SearchDoor|ShopBrowseControls)\b/.test(read(f))),
    );
    expect(own.map((p) => p.route).sort()).toEqual(["/dictionary", "/saints", "/shop/[store]", "/shop/category/[category]"]);
    for (const p of under) expect(searchesItself(concrete(p.route)), p.route).toBe(own.includes(p));
    expect(searchesItself("/saints/")).toBe(true);
    // A store is told from the shop's own pages by name, so each of those is named.
    for (const p of under.filter((x) => /^\/shop\/[^/[]+$/.test(x.route))) expect(searchesItself(p.route), p.route).toBe(false);
  });
});

describe("NativeBackBar exclusions vs the tree", () => {
  it("scanned a real tree and resolved the layout chain", () => {
    // Every assertion below passes vacuously on an empty scan, and a scan that
    // silently stopped finding layouts would pass the first test and fail the
    // reader. Both facts are pinned.
    expect(PAGES.length).toBeGreaterThan(50);
    expect(PAGES.filter((p) => p.ownHeader).length).toBeGreaterThanOrEqual(10);
    // The account group is the layout-inherited case specifically.
    expect(PAGES.find((p) => p.route === "/account/profile")?.ownHeader).toBe(true);
  });

  it("no route gets two stacked headers", () => {
    const doubled = PAGES.filter((p) => p.ownHeader && shouldShowBack(concrete(p.route))).map(
      (p) => `${p.file}  (route ${concrete(p.route)})`,
    );
    expect(
      doubled,
      "These routes already show a MobileTopBar, from the page or a layout " +
        "above it, so NativeBackBar must not render a second bar. Add a " +
        "pattern to OWN_HEADER_PATTERNS in lib/nav/backBar.ts:\n  " +
        doubled.join("\n  "),
    ).toEqual([]);
  });

  it("no pattern excludes a route that has no header of its own", () => {
    const stale: string[] = [];
    for (const re of OWN_HEADER_PATTERNS) {
      const hit = PAGES.filter((p) => re.test(concrete(p.route)));
      if (hit.length === 0) {
        stale.push(`${re} matches no route at all, so it is dead`);
        continue;
      }
      for (const p of hit) {
        if (!p.ownHeader) {
          stale.push(`${re} excludes ${p.file}, which renders no MobileTopBar`);
        }
      }
    }
    expect(
      stale,
      "A stale exclusion leaves a page with no way back, which is the bug " +
        "NativeBackBar exists to fix:\n  " +
        stale.join("\n  "),
    ).toEqual([]);
  });

  it("only pages and layouts mount the bar, which is what makes the scan sound", () => {
    // The scan reads page and layout files. A component that mounted
    // MobileTopBar would be invisible to it and the exclusion list would go
    // quietly wrong, so that assumption is itself held here rather than
    // trusted.
    const offenders: string[] = [];
    const walk = (dir: string) => {
      for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        const p = path.join(dir, e.name);
        if (e.isDirectory()) walk(p);
        else if (/\.tsx$/.test(e.name) && e.name !== "MobileTopBar.tsx" && !STAND_FOR_THE_BAR.has(e.name) && !OUTLINES_WITH_THEIR_PAGES_BAR.has(e.name)) {
          if (MOUNTS.test(read(p))) offenders.push(path.relative(process.cwd(), p));
        }
      }
    };
    walk(path.join(process.cwd(), "components"));
    expect(
      offenders,
      "These components render MobileTopBar. The exclusion scan only reads " +
        "pages and layouts, so it cannot see them. Either mount the bar from " +
        "the page/layout instead, or teach routes() to follow imports:\n  " +
        offenders.join("\n  "),
    ).toEqual([]);
  });

  it("the one component that stands for the bar draws it on every path", () => {
    // The scan counts <AccountTopBar /> as a bar. That is only true while the
    // component cannot return anything else: a `return null` here would leave
    // a screen with neither bar, since the back bar steps aside for it.
    const source = read(path.join(process.cwd(), "components", "account", STANDS_FOR_THE_BAR))
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/^\s*\/\/.*$/gm, "");
    const body = source.slice(source.indexOf("export function AccountTopBar()"));
    const returns = [...body.matchAll(/\breturn\s+([^;]+);/g)].map((m) => m[1].trim());
    expect(returns.length).toBeGreaterThanOrEqual(2);
    for (const r of returns) expect(r.startsWith("<MobileTopBar "), r).toBe(true);
    // And every address it names is one the back bar steps aside for.
    const named = [...source.matchAll(/path: "([^"]+)"/g)].map((m) => m[1]);
    expect(named.length).toBeGreaterThanOrEqual(6);
    for (const route of named) expect(shouldShowBack(route), route).toBe(false);
  });

  it("the bar of a bishop's page draws it on every path too", () => {
    // The scan counts <ManBar /> as a bar (2.2, N17). Before the man is read from the bundle, and for a name his Church's list
    // has not, it is a bar all the same, and its way back is the line.
    const source = read(path.join(process.cwd(), "components", "history", "line", "ManBar.tsx"));
    const returns = [...source.matchAll(/\breturn\s+([^;]+);/g)].map((m) => m[1].trim());
    expect(returns).toHaveLength(1);
    expect(returns[0].startsWith("<MobileTopBar ")).toBe(true);
    expect(returns[0]).toContain(": churchHref(see)}");
    expect(shouldShowBack("/history/apostolic-succession/russia/man")).toBe(false);
  });

  it("the journal's writing page draws its own bar on every path", () => {
    // The scan counts <JournalWritePage /> as a bar (1.9, Fable round 3). Its
    // head is its own: the way back, the day and Done, with no search in it,
    // so it is not a MobileTopBar. It is drawn on the server too, where the
    // page being written is not known, and its way back has a floor.
    const source = read(path.join(process.cwd(), "components", "journal", "JournalWritePage.tsx"))
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/^\s*\/\/.*$/gm, "");
    expect(source).toContain("return mounted ? <Opened /> : <Head />;");
    expect(source).toContain("return <Writing first={first} fromVerse={openedFromVerse(search.toString())} />;");
    const writing = source.slice(source.indexOf("function Writing("));
    expect(writing).toMatch(/return \(\s*<>\s*<Head onBack=\{back\} onDone=\{done\}/);
    const head = source.slice(source.indexOf("function Head("), source.indexOf("function Writing("));
    expect(head).toContain("data-mobile-topbar");
    expect(head).toContain("goBack(router, JOURNAL_HREF)");
    expect(head).toContain('aria-label={t("nav.back")}');
    expect(shouldShowBack("/journal/write")).toBe(false);
    expect(shouldShowBack("/journal/write/")).toBe(false);
  });

  it("the gathering's bar draws it on every path too", () => {
    // The scan counts <GatheringBar /> as a bar (1.9). The gathering's name is
    // the device's own, so the page cannot draw the bar with it; the component
    // can, and must never draw nothing: with no gathering on the screen (the
    // device not read yet, a gathering it does not keep) it is the
    // Florilegium's bar.
    const source = read(path.join(process.cwd(), "components", "florilegium", "GatheringBar.tsx"))
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/^\s*\/\/.*$/gm, "");
    const returns = [...source.matchAll(/\breturn\s+([^;]+);/g)].map((m) => m[1].trim());
    expect(returns.length).toBe(2);
    for (const r of returns) expect(r.startsWith("<MobileTopBar "), r).toBe(true);
    expect(source).not.toMatch(/return null/);
    // Each of its bars has the way back, to the gatherings.
    expect(source.split('back backFallback="/florilegium"').length - 1).toBe(2);
    // And both of the gathering's addresses are ones the back bar steps aside for.
    for (const route of ["/florilegium/abc123", "/florilegium/gathering"]) expect(shouldShowBack(route), route).toBe(false);
    // Both of its pages draw it themselves, in no boundary of its own: a bar
    // that waits in one is drawn a beat after its page when the page's script
    // is still arriving, and for that beat the page's bar is a stand-in
    // (lib/florilegium/gatheringNow.ts). So it reads no query, which would
    // need one.
    expect(source).not.toMatch(/useSearchParams|usePathname|useParams/);
    for (const page of [path.join(APP, "florilegium", "gathering", "page.tsx"), path.join(APP, "florilegium", "[id]", "page.tsx")]) {
      const jsx = read(page).replace(/\{\/\*[\s\S]*?\*\/\}/g, "");
      expect(jsx, page).toMatch(/<>\s*<GatheringBar \/>\s*<section /);
    }
  });
});

describe("backOutcome, the floor under router.back()", () => {
  it("stays put when the stack actually moved", () => {
    expect(backOutcome(true)).toBe("stay");
  });

  it("goes home when nothing moved, instead of leaving a dead chevron", () => {
    // This is the whole reason the helper exists. At the bottom of a Capacitor
    // WebView's stack, back() is a silent no-op, and a chevron that does
    // nothing is the reported complaint restated rather than answered.
    expect(backOutcome(false)).toBe("home");
  });

  it("is not history.length in disguise", () => {
    // Guarding the SHAPE of the fix, not just its values. history.length is the
    // size of the stack and never its position, and it never shrinks: after
    // deep-link -> deeper -> back, it reads 2 while the reader sits at index 0,
    // so a length test says "go back" into a no-op. backOutcome takes an
    // OBSERVED move, so there is no length to be fooled by. If someone
    // reintroduces a numeric signature here, this fails to compile.
    expect(backOutcome.length).toBe(1);
    expect(typeof backOutcome(false)).toBe("string");
  });

  it("waits long enough not to lose the race it must not lose", () => {
    // The deadline is only ever spent when the reader really was at the bottom.
    // Too short and a traversal delayed by a busy main thread gets overtaken:
    // the reader is thrown to Today exactly as the page they asked for arrives.
    // Too long and the bottom case feels dead. 400ms sits well past any
    // same-document traversal and well inside the reader's patience.
    expect(BACK_FALLBACK_MS).toBeGreaterThanOrEqual(250);
    expect(BACK_FALLBACK_MS).toBeLessThanOrEqual(1000);
  });
});

describe("backFloor, where that floor is", () => {
  it("is Today, for a page with nothing of the app behind it", () => {
    for (const path of ["/saints/mary-of-egypt", "/prayers/morning", "/community", "/community/"]) expect(backFloor(path), path).toBe("/");
    // A query of that name on another page is no post of Community.
    expect(backFloor("/calendar", "?post=1")).toBe("/");
    expect(backFloor("/community/", "?about=john/3")).toBe("/");
  });

  it("is the feed, for a post of Community: it stands under the post on the same screen", () => {
    for (const path of ["/community", "/community/"]) expect(backFloor(path, "?post=0b6f3c1e-2d5a-4c8e-9f10-3a7b5c9d1e2f"), path).toBe("/community");
  });
});

describe("shouldShowBack", () => {
  it("hides on every tab root, where back is meaningless", () => {
    for (const root of ["/", "/bible", "/discover", "/prayers", "/account"]) {
      expect(shouldShowBack(root), `${root} is a tab root`).toBe(false);
    }
  });

  it("knows the same tabs the bar draws", () => {
    // The list of tab roots is hand-written, in another file than the bar's
    // tabs, and nothing held the two together: when the bar went from six
    // tabs to five on 2026-10-13 it was left behind, so the You tab wore a
    // chevron and the shop and Chat, tapped into from Discover, had none.
    // Read from the bar's own source, so the next change to the tabs fails
    // here until this list follows.
    const bar = fs.readFileSync(path.join(process.cwd(), "components", "nav", "MobileTabBar.tsx"), "utf8");
    const tabs = [...bar.matchAll(/\n\s+key: "[a-z]+",[\s\S]*?\n\s+href: "([^"]+)",/g)].map((m) => m[1]);
    expect(tabs.length).toBe(5);
    expect([...TAB_ROOTS].sort()).toEqual([...tabs].sort());
  });

  it("does NOT show on /account, which is a tab again", () => {
    // You came back as the fifth tab on 2026-10-13. A chevron on a tab's own
    // screen leads out of the tab the reader just chose.
    expect(shouldShowBack("/account")).toBe(false);
    expect(shouldShowBack("/account/")).toBe(false);
  });

  it("SHOWS on the shop and Chat, which stopped being tab roots", () => {
    // They are tiles on Discover from 2026-10-13: tapped into like any other
    // destination, so each needs a way back. If this ever flips, the reader
    // who taps Shop from Discover can only leave by tab, which is the
    // complaint this bar was built to answer.
    for (const tile of ["/shop", "/shop/", "/community", "/community/"]) {
      expect(shouldShowBack(tile), tile).toBe(true);
    }
  });

  it("shows on an ordinary inner page, which is the whole point", () => {
    expect(shouldShowBack("/saints")).toBe(true);
    // (A heresy's page stood here until 1.9, when it took a bar of its own:
    // lib/theology/__tests__/leaf.test.ts.)
    expect(shouldShowBack("/bible/john/1/commentary")).toBe(true);
    expect(shouldShowBack("/shop/eikon")).toBe(true);
  });

  it("hides where a MobileTopBar already is", () => {
    expect(shouldShowBack("/bible/john/3")).toBe(false);
    // A saint's own page carries its bar from 1.7: clear over his picture,
    // solid with his name once it scrolls away, and the same way back.
    expect(shouldShowBack("/saints/john-chrysostom")).toBe(false);
    expect(shouldShowBack("/saints/john-chrysostom/")).toBe(false);
    expect(shouldShowBack("/saints/basil/on-the-spirit")).toBe(false);
    expect(shouldShowBack("/privacy")).toBe(false);
    expect(shouldShowBack("/terms")).toBe(false);
    expect(shouldShowBack("/credits")).toBe(false);
    expect(shouldShowBack("/settings")).toBe(false);
    // The councils carry their own from 1.8 (the owner's pick of r3-03): a
    // council's bar is clear over its icon, as a saint's is, and a document
    // is a book in the room's reader.
    expect(shouldShowBack("/councils")).toBe(false);
    expect(shouldShowBack("/councils/first-nicaea")).toBe(false);
    expect(shouldShowBack("/councils/first-nicaea/the-symbol-of-the-faith")).toBe(false);
    expect(shouldShowBack("/reading/councils/first-nicaea")).toBe(false);
  });

  it("hides on all six account routes, whose bar comes from their layout", () => {
    for (const r of ["data", "eikon-box", "notifications", "profile", "security", "sessions"]) {
      expect(shouldShowBack(`/account/${r}`), `/account/${r}`).toBe(false);
    }
  });

  it("hides on the account routes OUTSIDE that layout too, which mount their own bar from 1.8", () => {
    // /account/developer and /account/export are siblings of the (signed)
    // group, not members of it. They wore this bar, a chevron with no name,
    // until 1.8; now each page mounts the bar every screen under You wears.
    expect(shouldShowBack("/account/developer")).toBe(false);
    expect(shouldShowBack("/account/export")).toBe(false);
  });

  it("hides on what Settings and Saved open, which wear the same bar from 1.8", () => {
    for (const r of ["/about", "/support", "/faq", "/whats-new", "/florilegium", "/support/", "/florilegium/"]) {
      expect(shouldShowBack(r), r).toBe(false);
    }
    // The support form beneath Support is the website's, and keeps this bar.
    expect(shouldShowBack("/support/contact")).toBe(true);
  });

  it("treats a trailing slash as the same route", () => {
    // Without the trim, "/bible/" misses the tab-root check and gains a
    // chevron the real "/bible" does not have.
    expect(shouldShowBack("/bible/")).toBe(false);
    expect(shouldShowBack("/account/")).toBe(false);
    expect(shouldShowBack("/settings/")).toBe(false);
  });

  it("does not confuse a tab root with a page beneath it", () => {
    expect(shouldShowBack("/account")).toBe(false);
    expect(shouldShowBack("/bible")).toBe(false);
    expect(shouldShowBack("/bible/john")).toBe(true);
    expect(shouldShowBack("/discover")).toBe(false);
    expect(shouldShowBack("/discover/anything")).toBe(true);
  });

  it("keeps hiding on the account routes that carry their own header", () => {
    // Whether /account is a tab root and whether its (signed) children have a
    // header of their own are independent: the children inherit a bar from
    // account/(signed)/layout.tsx either way, and conflating the two stacks
    // two bars there or leaves none.
    for (const r of ["data", "eikon-box", "notifications", "profile", "security", "sessions"]) {
      expect(shouldShowBack(`/account/${r}`), `/account/${r}`).toBe(false);
    }
  });

  it("does not throw on an empty pathname", () => {
    // usePathname() can be null on the first native paint; the component
    // coalesces to "" and this must be a quiet false, not a crash.
    expect(shouldShowBack("")).toBe(false);
  });
});
