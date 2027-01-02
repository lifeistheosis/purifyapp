// A change inside a page moves as a page switch does (the owner's ruling of
// 2026-11-13, relayed by Arbiter 2; lib/ui/inPageMove.ts). This holds the
// rules and the places that use them, since nothing else would say so if a
// piece went missing: a question would open at once again, a calendar day's
// fast would land sideways a frame late, a history event's parts would cut.
//
// What a reader would notice if this broke: an answer that appears at once,
// what is below it jumping down; a step under reduced motion that moves; a
// change never made at all.
//
// It cannot watch a transition (vitest runs with no browser). The check that
// does is the gate's motion walk (scripts/motion-walk.mjs) on the export.

import fs from "node:fs";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { aPost, aReply, en, uuid } from "@/lib/community/__tests__/drawn";
import { community, freshServer, server } from "@/lib/community/__tests__/screen";
import { closePage, here, hidden, settle, shows, tap } from "@/lib/community/__tests__/standIn";

const read = (rel: string) => fs.readFileSync(path.join(process.cwd(), rel), "utf8");

type Held = { update: () => unknown; finish: () => void };

function stubDocument({ motion = "full", transitions = true }: { motion?: string; transitions?: boolean } = {}) {
  const attrs = new Map<string, string>();
  const ground = new Map<string, string>();
  const started: Held[] = [];
  const doc: Record<string, unknown> = {
    documentElement: {
      dataset: { motion },
      style: { setProperty: (k: string, v: string) => ground.set(k, v), removeProperty: (k: string) => ground.delete(k) },
      setAttribute: (k: string, v: string) => attrs.set(k, v),
      removeAttribute: (k: string) => attrs.delete(k),
      getAttribute: (k: string) => attrs.get(k) ?? null,
    },
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  };
  if (transitions) {
    doc.startViewTransition = (update: () => unknown) => {
      let finish = () => {};
      const finished = new Promise<void>((resolve) => {
        finish = resolve;
      });
      started.push({ update, finish });
      return { finished, ready: Promise.resolve(), skipTransition: () => {} };
    };
  }
  vi.stubGlobal("document", doc);
  vi.stubGlobal("window", { innerHeight: 844 });
  return { attrs, started, ground };
}

const part = () => ({ style: { viewTransitionName: "" } }) as unknown as HTMLElement;

let mod: typeof import("../inPageMove");

beforeEach(async () => {
  vi.resetModules();
  mod = await import("../inPageMove");
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("a change inside a page", () => {
  it("is made at once where there are no View Transitions", () => {
    const { started } = stubDocument({ transitions: false });
    const update = vi.fn();
    mod.movePage(update);
    expect(update).toHaveBeenCalledTimes(1);
    expect(started).toEqual([]);
  });

  it("is made at once, and still, under reduced motion", () => {
    const { started } = stubDocument({ motion: "reduce" });
    const update = vi.fn();
    mod.movePage(update);
    expect(update).toHaveBeenCalledTimes(1);
    expect(started).toEqual([]);
  });

  it("is pictured: made inside the transition, never before it, exactly once", async () => {
    const { started, attrs } = stubDocument();
    const update = vi.fn();
    const grows = part();
    const glides = [part(), part()];
    mod.movePage(update, { grows: [grows], glides });
    expect(update).not.toHaveBeenCalled();
    expect(started).toHaveLength(1);
    // While it moves: the root says so, the part that opens is clipped by its name, what follows glides by its own.
    expect(attrs.has(mod.IN_PAGE_ATTR)).toBe(true);
    expect(grows.style.viewTransitionName).toBe(mod.GROWS[0]);
    expect(glides.map((g) => g.style.viewTransitionName)).toEqual([`${mod.GLIDES}1`, `${mod.GLIDES}2`]);
    expect(mod.isMovingInPage()).toBe(true);
    started[0].update();
    started[0].update();
    expect(update).toHaveBeenCalledTimes(1);
    // A second change while one moves is made at once, so the first is not cut short.
    const second = vi.fn();
    mod.movePage(second);
    expect(second).toHaveBeenCalledTimes(1);
    expect(started).toHaveLength(1);
    started[0].finish();
    await new Promise((r) => setTimeout(r, 0));
    expect(attrs.has(mod.IN_PAGE_ATTR)).toBe(false);
    expect(grows.style.viewTransitionName).toBe("");
    expect(glides.map((g) => g.style.viewTransitionName)).toEqual(["", ""]);
    expect(mod.isMovingInPage()).toBe(false);
  });

  it("a part drawn anew elsewhere takes the name of what it was, so the one travels into the other (the Library's See all)", async () => {
    const { started } = stubDocument();
    // Three books on a shelf: the first two stand in the list that takes its place, and the third does not.
    const shelf = [part(), part(), part()].map((el) => Object.assign(el, { isConnected: true }));
    const list = [part(), part()];
    const update = vi.fn(() => shelf.forEach((el) => Object.assign(el, { isConnected: false })));
    mod.movePage(update, { glides: shelf, lands: () => [list[1], list[0], null] });
    expect(list.map((el) => el.style.viewTransitionName)).toEqual(["", ""]);
    await started[0].update();
    expect(list[1].style.viewTransitionName).toBe(`${mod.GLIDES}1`);
    expect(list[0].style.viewTransitionName).toBe(`${mod.GLIDES}2`);
    started[0].finish();
    await new Promise((r) => setTimeout(r, 0));
    expect(list.map((el) => el.style.viewTransitionName)).toEqual(["", ""]);
  });

  it("a part that stays keeps its own name: two of one name and the browser drops the move", async () => {
    const { started } = stubDocument();
    const stays = Object.assign(part(), { isConnected: true });
    const again = part();
    mod.movePage(vi.fn(), { glides: [stays], lands: () => [again] });
    await started[0].update();
    expect(stays.style.viewTransitionName).toBe(`${mod.GLIDES}1`);
    expect(again.style.viewTransitionName).toBe("");
  });

  it("a move whose rest stands still says so on the root while it is pictured, and no longer", async () => {
    const { started, attrs } = stubDocument();
    const panel = part();
    mod.movePage(vi.fn(), { grows: [panel], rest: "still" });
    expect(attrs.get(mod.REST_ATTR)).toBe("still");
    expect(panel.style.viewTransitionName).toBe(mod.GROWS[0]);
    started[0].update();
    started[0].finish();
    await new Promise((r) => setTimeout(r, 0));
    expect(attrs.has(mod.REST_ATTR)).toBe(false);
    // An ordinary move does not wear it.
    mod.movePage(vi.fn(), { grows: [part()] });
    expect(attrs.has(mod.REST_ATTR)).toBe(false);
  });

  it("a move that brings another page of words lays that page's own ground under it, for its length and no longer (the update notes' N72)", async () => {
    // The Plus page is dark in every look. With nothing under the two pictures, a reader in Light saw it flash cream between
    // what left and what came (seen frame by frame, 2027-01-02).
    const { started, attrs, ground } = stubDocument();
    mod.movePage(vi.fn(), { grows: [part()], rest: "through", ground: "rgb(14, 14, 16)" });
    expect(attrs.get(mod.REST_ATTR)).toBe("through");
    expect([...ground.entries()]).toEqual([["--in-page-ground", "rgb(14, 14, 16)"]]);
    started[0].update();
    started[0].finish();
    await new Promise((r) => setTimeout(r, 0));
    expect(attrs.has(mod.REST_ATTR)).toBe(false);
    expect(ground.size).toBe(0);
  });

  it("a tile that opens into another thing hands its name on to it, so the one box moves into the other, and both are bare again after (the update notes' N72)", async () => {
    const { started } = stubDocument();
    const tile = part();
    const screen = part();
    const order: string[] = [];
    mod.movePage(() => order.push("made"), {
      grows: [tile],
      into: () => {
        // Asked for only once the change is made: before it, there is nothing to hand it to.
        order.push("asked");
        return screen;
      },
    });
    expect(tile.style.viewTransitionName).toBe(mod.GROWS[0]);
    expect(screen.style.viewTransitionName).toBe("");
    started[0].update();
    expect(order).toEqual(["made", "asked"]);
    // Never the one name on two at once, or the browser would refuse the move.
    expect(tile.style.viewTransitionName).toBe("");
    expect(screen.style.viewTransitionName).toBe(mod.GROWS[0]);
    started[0].finish();
    await new Promise((r) => setTimeout(r, 0));
    expect(screen.style.viewTransitionName).toBe("");
    // Where what it opens is not there, the tile keeps its name and folds away with the rest.
    const gone = part();
    mod.movePage(vi.fn(), { grows: [gone], into: () => null });
    started[1].update();
    expect(gone.style.viewTransitionName).toBe(mod.GROWS[0]);
    started[1].finish();
    await new Promise((r) => setTimeout(r, 0));
    expect(gone.style.viewTransitionName).toBe("");
  });

  it("a change that comes later holds the picture until it has come, and takes its step once", async () => {
    const { started } = stubDocument();
    const step = vi.fn();
    const ready = mod.awaitArrival("t");
    mod.movePageUntil(step, ready, { glides: [] });
    expect(step).not.toHaveBeenCalled();
    let held = false;
    void Promise.resolve(started[0].update()).then(() => {
      held = true;
    });
    expect(step).toHaveBeenCalledTimes(1);
    await new Promise((r) => setTimeout(r, 0));
    expect(held).toBe(false);
    mod.arrive("t");
    await new Promise((r) => setTimeout(r, 0));
    expect(held).toBe(true);
  });

  it("a change that never says it has come is let go after HOLD_MS", async () => {
    vi.useFakeTimers();
    try {
      const { started } = stubDocument();
      mod.movePageUntil(() => {}, new Promise(() => {}), { glides: [] });
      let held = false;
      void Promise.resolve(started[0].update()).then(() => {
        held = true;
      });
      await vi.advanceTimersByTimeAsync(mod.HOLD_MS + 1);
      expect(held).toBe(true);
    } finally {
      vi.useRealTimers();
    }
  });
});

describe("the places that move", () => {
  it("every question that opens in place, from one listener at the root", () => {
    expect(read("components/ui/MotionRoot.tsx")).toContain("useEffect(() => moveQuestions(), []);");
    const src = read("lib/ui/inPageMove.ts");
    expect(src).toMatch(/m\.preventDefault\(\);\s*const d = details as HTMLDetailsElement;\s*movePage\(\(\) => \{\s*d\.open = !d\.open;\s*\}, \{ grows: \[d\] \}\);/);
  });

  it("the calendar's days and months: the address changes inside the move, held until the day has drawn", () => {
    const cal = read("components/calendar/PhoneCalendar.tsx");
    expect(cal).toContain('movePageUntil(() => window.history.replaceState(null, "", href), awaitArrival(DAY_ARRIVED));');
    // A day chosen on the computer's month moves its panel alone, the rest still (2026-12-17).
    expect(cal).toContain('movePageUntil(() => window.history.replaceState(null, "", href), awaitArrival(DAY_ARRIVED), { grows: [panel], rest: "still" });');
    expect(cal).toMatch(/shownDay\.current = selectedIso;\s*arrive\(DAY_ARRIVED\);/);
    expect(cal).toMatch(/shownMonth\.current = monthKey;\s*arrive\(DAY_ARRIVED\);/);
    expect(cal).toContain("(step: 1 | -1) => turnTo(step === 1 ? nextHref : prevHref),");
    expect(cal).not.toMatch(/function stayInPlace[\s\S]{0,300}window\.history\.replaceState\(null, "", href\);\s*\}/);
  });

  it("a work's chapter steps are pictured, held until the chapter stands at its top (a council's Next: Canon I)", () => {
    const place = read("components/saints/useWorkPlace.ts");
    expect(place).toMatch(/const step = \(\) => stepTo\(hash, rowSeen\);\s*const ready = awaitArrival\(CHAPTER_ARRIVED\);/);
    expect(read("lib/nav/partStep.ts")).toMatch(/keepPart\(hash, seen\);[\s\S]*?window\.location\.hash = hash;/);
    // The leaf turns, on and back (N24); from the contents, a sheet over the page, the two cross-fade.
    expect(place).toContain("if (across) movePageUntil(step, ready);");
    expect(place).toContain('else turnLeaf(n < (sectionNow() ?? n) ? "back" : "on", step, ready);');
    expect(read("lib/reading/turnLeaf.ts")).toContain("movePageUntil(step, ready);");
    // The landing at a chapter's top is made in the frame the chapter is drawn in, before the screen is, and says so.
    const ends = place.indexOf("}, [target, owner, slug]);");
    const layout = place.slice(place.lastIndexOf("useLayoutEffect(() => {", ends), ends);
    expect(layout).toMatch(/window\.scrollTo\(\{ top: 0, behavior: "instant" \}\);/);
    expect(layout).toMatch(/if \(isMovingInPage\(\)\) \{[\s\S]*?for \(const words of document\.querySelectorAll\("\.page-open-after"\)\) for \(const a of words\.getAnimations\(\)\) a\.finish\(\);/);
    expect(layout).toMatch(/arrive\(CHAPTER_ARRIVED\);/);
    // Every way to a chapter takes that one step, in a council and in a Father's work.
    for (const reader of ["components/councils/CouncilReader.tsx", "components/saints/WritingReader.tsx"]) expect(read(reader)).toMatch(/const go = useGoToChapter\(\);/);
  });

  it("a history event's parts glide to their place", () => {
    expect(read("components/history/EventPartsNav.tsx")).toMatch(/rowHeight: row\.getBoundingClientRect\(\)\.height,\s*\}\),\s*behavior: scrollBehavior\(\),/);
  });

  it("what opens is followed once the move is over, not under its picture", () => {
    expect(read("lib/ui/showOpened.ts")).toMatch(/if \(isMovingInPage\(\)\) \{\s*arrived = at;\s*last = at;\s*frame = window\.requestAnimationFrame\(look\);\s*return;\s*\}/);
  });

  it("the stylesheet times the move on the house curve and clips what opens", () => {
    const css = read("app/globals.css");
    expect(css).toMatch(/:root\[data-in-page\]::view-transition-group\(\*\),\s*:root\[data-in-page\]::view-transition-old\(\*\),\s*:root\[data-in-page\]::view-transition-new\(\*\) \{\s*animation-duration: var\(--duration-base\);\s*animation-timing-function: var\(--ease-house\);/);
    expect(css).toMatch(/::view-transition-group\(in-page-grows-1\),\s*::view-transition-group\(in-page-grows-2\) \{\s*overflow: clip;/);
    // A move whose rest stands still: the page shown at once, the parts named in the fast duration.
    expect(css).toMatch(/:root:is\(\[data-in-page-rest="still"\], \[data-in-page-rest="carried"\]\)::view-transition-old\(root\) \{\s*display: none;/);
    expect(css).toMatch(/:root:is\(\[data-in-page-rest="still"\], \[data-in-page-rest="carried"\]\)::view-transition-new\(root\) \{\s*animation: none;/);
    expect(css).toMatch(/:root\[data-in-page-rest="still"\]::view-transition-group\(\*\),\s*:root\[data-in-page-rest="still"\]::view-transition-old\(\*\),\s*:root\[data-in-page-rest="still"\]::view-transition-new\(\*\) \{\s*animation-duration: var\(--duration-fast\);/);
    // Its part changes through, not across: the old out first, the new after it.
    expect(css).toMatch(/:root:is\(\[data-in-page-rest="still"\], \[data-in-page-rest="carried"\]\)::view-transition-old\(in-page-grows-1\) \{\s*animation: in-page-rest-out var\(--duration-instant\) var\(--ease-house\) both;/);
    expect(css).toMatch(/:root:is\(\[data-in-page-rest="still"\], \[data-in-page-rest="carried"\]\)::view-transition-new\(in-page-grows-1\) \{\s*animation: in-page-rest-in 160ms var\(--ease-house\) 60ms both;/);
    // A thing carried across a page that stands still (the users' Vault, N86): on the base duration, over all it passes, and
    // under the page's own bars. The fast duration of "still" is not its own.
    expect(css).toMatch(/:root\[data-in-page-rest="carried"\]::view-transition-group\(in-page-glides-1\),\s*:root\[data-in-page-rest="carried"\]::view-transition-group\(in-page-glides-2\) \{\s*z-index: 1;/);
    expect(css).toMatch(/:root\[data-in-page-rest="carried"\]::view-transition-group\(tab-bar\),\s*:root\[data-in-page-rest="carried"\]::view-transition-group\(foot-player\),\s*:root\[data-in-page-rest="carried"\]::view-transition-group\(app-nav\) \{\s*z-index: 2;/);
    expect(css).not.toMatch(/"carried"\][^{]*\{[^}]*duration-fast/);
    // A move that brings another page of words: what leaves is gone before what comes is read, over the page's own ground. In
    // a sheet the two pass into each other, in the fast duration.
    expect(css).toMatch(/:root:is\(\[data-in-page-rest="through"\], \[data-in-page-rest="quick"\]\)::view-transition-old\(\*\),\s*:root:is\(\[data-in-page-rest="through"\], \[data-in-page-rest="quick"\]\)::view-transition-new\(\*\) \{\s*animation-duration: var\(--duration-fast\);/);
    expect(css).toMatch(/:root\[data-in-page-rest="through"\]::view-transition \{\s*background: var\(--in-page-ground\);/);
    expect(css).toMatch(/:root\[data-in-page-rest="through"\]::view-transition-old\(root\) \{\s*animation: in-page-rest-out var\(--duration-instant\) var\(--ease-house\) both;/);
    expect(css).toMatch(/:root\[data-in-page-rest="through"\]::view-transition-new\(root\) \{\s*animation: in-page-rest-in var\(--duration-fast\) var\(--ease-house\) 60ms both;/);
  });
});

describe("Gate 2.0's in-page faults under his ruling, each moved (Updates 22)", () => {
  describe("Community: nothing opens in place any more (2.1, note 44)", () => {
    // The replies opened inside the card and Read more unfolded it, each in a move of its own that pushed the posts under
    // it down. Both are the post's own page now, so no card ever grows; what moves inside the feed is the choice of what
    // is shown (./inPageMoveGate3c.test.ts).
    beforeEach(freshServer);
    afterEach(closePage);

    it.each([
      ["a card, its Read more with it", ".post-open"],
      ["its replies' button", `[aria-label="${en["community.replyCount.other"].replace("{count}", "2")}"]`],
    ])("%s opens the post's own page, and Back finds the card as it was", async (_, way) => {
      server.posts = [aPost({ body: "A line of words.\n".repeat(20), reply_count: 2 }), aPost({ id: uuid(2) })];
      server.replies = { [uuid(1)]: [aReply(), aReply({ id: uuid(102) })] };
      await community();
      const card = here.doc.querySelector("article[data-post]")!;
      const was = shows(card);
      await tap(card.querySelector(way));
      await settle(400);
      expect(here.win.location.search).toBe(`?post=${uuid(1)}`);
      expect([hidden(card), card.querySelector("[data-reply]")]).toEqual([true, null]);
      here.win.history.back();
      await settle(400);
      expect([hidden(card), shows(card)]).toEqual([false, was]);
    });

    it("so nothing of the feed asks for a part that grows", () => {
      const dir = "components/community/feed";
      const asks = fs.readdirSync(path.join(process.cwd(), dir)).filter((f) => /\bmovePage(?:Until)?\(/.test(read(`${dir}/${f}`)));
      expect(asks.sort()).toEqual(["FeedChips.tsx", "useFeed.ts"]);
      for (const f of asks) expect(read(`${dir}/${f}`), f).not.toMatch(/\bgrows\b/);
    });
  });

  it("a change that comes while one is moving is told when that one has ended", () => {
    expect(read("lib/ui/inPageMove.ts")).toMatch(/ending = transition\.finished\.then\(undress, undress\);/);
  });

  it("a plan's day marked: the part over the days grows by its line, the circle under the finger", () => {
    const plan = read("components/plans/PlanClient.tsx");
    expect(plan).toMatch(/hold\(pressed\);\s*keepHead\(\);[\s\S]{0,400}movePage\(\s*\(\) => \{\s*if \(read\) completeDay\(plan, day\);\s*else uncompleteDay\(id, day\);\s*\},\s*\{ grows: \[head\.current\] \},\s*\);/);
  });

  it("Today: a road card folds away, and the saints' readings are let down", () => {
    expect(read("components/onboarding/RoadCards.tsx")).toContain('onClick={(e) => movePage(onClose, { grows: [e.currentTarget.closest("[data-road-card]")] })}');
    const rail = read("components/today/ChurchTodayRail.tsx");
    expect(rail).toContain("onClick={() => movePage(onToggle, { grows: [region.current] })}");
    expect(rail.match(/\[:root\[data-in-page\]_&\]:transition-none/g)).toHaveLength(2);
  });

  it("pagers and tabs cross-fade: a study's parts, the first liturgy's steps, the saints' web views", () => {
    expect(read("components/theology/StudyReader.tsx")).toMatch(/function showPart\(n: number\): void \{[\s\S]{0,300}movePage\(\(\) => \{\s*window\.history\.replaceState/);
    expect(read("components/start/liturgy/FirstLiturgyGuide.tsx")).toMatch(/moved\.current = true;[\s\S]{0,300}movePage\(\(\) => \{\s*goToStep\(next\);/);
    expect(read("components/saints/web/WebViewSwitch.tsx")).toMatch(/export function chooseWebView[\s\S]{0,400}movePage\(\(\) => \{\s*window\.history\.replaceState\(null, "", url\);/);
  });

  it("the saints' filters cross-fade the list, as a tab does (Updates 38: the list jumped 37 to 43px and half the screen changed in a frame)", () => {
    const browser = read("components/saints/SaintsBrowser.tsx");
    expect(browser).toContain("const chooseGroup = (next: (cur: SaintGroupId | null) => SaintGroupId | null) => movePage(() => setActiveGroup(next));");
    expect(browser).toContain("const chooseCentury = (century: number | null) => movePage(() => setActiveCentury(century));");
    // All leaves the group and the New filter at once, in one move; New is a filter of its own (build 102 note 5).
    expect(browser).toContain("onClick={() => movePage(() => { setActiveGroup(null); setWantNew(false); })}");
    expect(browser).toContain("onClick={() => movePage(() => setWantNew((on) => !on))}");
    expect(browser).toContain("onClick={() => chooseGroup((cur) => (cur === g.id ? null : g.id))}");
    expect(browser).toContain("onSelect={chooseCentury}");
    expect(browser).toMatch(/movePage\(\(\) => \{\s*setActiveGroup\(null\);\s*setActiveCentury\(null\);\s*setWantNew\(false\);\s*\}\)/);
    // No filter is changed outside a move.
    expect(browser.match(/setActive(Group|Century)\(/g)).toHaveLength(5);
    expect(browser.match(/setWantNew\(/g)).toHaveLength(3);
  });

  it("Job's order: the order grows by its row and the moments left glide; a hint is let down (glided by transform from 2.0)", () => {
    const order = read("components/walkthrough/Synthesis.tsx");
    // lib/ui/glide.ts, the same look without a picture of the page (lib/ui/__tests__/glide.test.ts).
    // The moments' own box glides first, with them (Gate 20, lib/ui/__tests__/gateTwentyMotion.test.ts).
    expect(order).toContain("moves: [poolRef.current, ...left, ...partsAfter(poolRef.current)],");
    expect(order).toContain("opens: () => [listRef.current, hintRef.current, sectionRef.current?.nextElementSibling],");
    expect(order).toContain("leaves: pressed,");
    expect(order).toContain("glide(() => setHint(expected), { moves: partsAfter(hintRef.current), opens: () => [hintRef.current] });");
    expect(order).not.toContain("movePage(");
  });

  it("a part of Plus reads its screen first; its tile grows into it, Next cross-fades, and back folds it into its tile", () => {
    const tryIt = read("components/billing/PlusTry.tsx");
    expect(tryIt).toMatch(/Promise\.race\(\[readTryScreen\(next\), new Promise\(\(resolve\) => setTimeout\(resolve, HOLD_MS\)\)\]\)\.then\(\(\) =>\s*moveToTry\(from, \(\) => \{/);
    expect(tryIt).toContain("if (!from || !canMoveInPage()) return movePage(open);");
    // Read before it is shown, it is drawn whole at once; the waiting window only stands where it is not here yet.
    expect(tryIt).toMatch(/return it\.load\(\)\.then\(\s*\(came\) => \{\s*it\.here = came;\s*\},\s*\(\) => \{\},\s*\);/);
    expect(tryIt.match(/<FeatureScreen key=\{row\.id\} of=\{preview\} row=\{row\} owned=\{owned\}/g)).toHaveLength(1);
    // Back is drawn inside the same move, so its tile is there to fold into and stands in view.
    expect(tryIt).toMatch(/flushSync\(close\);\s*tile\(\)\?\.scrollIntoView\(\{ block: "center" \}\);/);
  });

  it("a gathering just named takes its place among the tiles in one move, and a line taken out is closed over and given back in one", () => {
    const hub = read("components/florilegium/FlorilegiaHub.tsx");
    expect(hub).toContain("onName={(name) => movePage(() => void create(name), { grows: [tiles.current] })}");
    expect(hub).toMatch(/<ul\s+ref=\{tiles\}/);
    const detail = read("components/florilegium/FlorilegiumDetail.tsx");
    expect(detail).toContain("movePage(() => removeItems(f.id, ids), { grows: [card] });");
    expect(detail).toContain("restore: () => movePage(() => putBack(f.id, was), { grows: [list.current] })");
  });

  it("what a disclosure opens is let down: the legal contents, More details, a rule's Start from", () => {
    expect(read("components/legal/LegalContents.tsx")).toContain("onClick={() => movePage(() => setOpen((was) => !was), { grows: [anchor.current] })}");
    expect(read("components/shop/RequestIconForm.tsx")).toContain("onClick={() => movePage(() => setMore((m) => !m), { grows: [moreBox.current] })}");
    // Settings' goal no longer lets a line down under the row: it opens what is left to read in a
    // sheet (build 95 note 27, components/reader/EarnSheet.tsx), so nothing below it moves.
    const modes = read("components/settings/ReadingModePages.tsx");
    expect(modes).toContain("<EarnSheet goal={goal} locked={locked} onClose={() => setGoal(null)} />");
    expect(modes).not.toContain('id="set-palette-goal"');
    expect(read("components/prayers/mine/MyRuleBuilder.tsx")).toContain("movePage(() => save(addItems(rule, p, seedOf(p))), { grows: [document.getElementById(`mine-panel-${p}`)] });");
  });

  it("/premium/'s two links glide to their plans", () => {
    const premium = read("app/(app)/premium/page.tsx");
    expect(premium).toContain('<GlideLink href="#plus" className={PREMIUM_CTA}>');
    expect(premium).toContain('<GlideLink href="#pro" className={PREMIUM_GHOST}>');
    expect(premium).not.toMatch(/<a href="#(plus|pro)"/);
    expect(read("components/ui/GlideLink.tsx")).toContain('place.scrollIntoView({ behavior: scrollBehavior(), block: "start" });');
  });

  it("a line a tap shows moves what is below it: the sign-up's; Buy now's moves nothing", () => {
    // The buy bar stands on a phone's foot and grows upward, so picturing it whole carried Buy now up
    // 27px under the finger (Gate 2, 2026-11-14): its line opens at the bar's head by its own height
    // (lib/shop/__tests__/buyNowStill.test.ts), with nothing for the page's means to move.
    const bar = read("components/shop/BuyBar.tsx");
    expect(bar).not.toContain("movePage(");
    expect(bar).toContain("max-md:order-first motion-safe:transition-[grid-template-rows]");
    const signUp = read("components/auth/SignUpForm.tsx");
    expect(signUp).toContain("const agree = (now: boolean) => movePage(() => setAgreed(now), { grows: [oauthBox.current] });");
    expect(signUp).toContain("onChange={(e) => agree(e.target.checked)}");
  });

  it("the gift's Try again leaves its line standing, busy, and the answer moves in", () => {
    const gift = read("components/gifts/OrderGiftClient.tsx");
    expect(gift).not.toMatch(/setLoadError\(false\);\s*void load\(\);/);
    expect(gift).toMatch(/aria-busy=\{retrying \|\| undefined\}\s*onClick=\{\(\) => \{\s*setRetrying\(true\);\s*void load\(\);/);
    expect(read("app/pieces.css")).toMatch(/\.ui-full, \.ui-quiet[^{]*\[aria-busy="true"\][^{]*\{\s*background: var\(--fill\);/);
    expect(gift.match(/\{ grows: \[footRef\.current\] \}/g)).toHaveLength(2);
  });

  it("a part that leaves folds away from its foot, and a part that comes is let down from its head", () => {
    const css = read("app/globals.css");
    expect(css).toMatch(/:root\[data-in-page\]::view-transition-old\(in-page-grows-1\):only-child,\s*:root\[data-in-page\]::view-transition-old\(in-page-grows-2\):only-child \{\s*animation-name: in-page-fold-away;/);
    expect(css).toMatch(/:root\[data-in-page\]::view-transition-new\(in-page-grows-1\):only-child,\s*:root\[data-in-page\]::view-transition-new\(in-page-grows-2\):only-child \{\s*animation-name: in-page-let-down;/);
  });
});
