// A chant's own page, built anew for 2.2 (N49, Ven: "i want a better music player system also. what shows, how it shows it,
// the visual aspect, etc", "so yes full revamp"). Until then it was sheet r3-18 (his pick of 2026-10-31): the icon across
// the top with the name on it, three doors, and the player docked under the words from the start. Now it is a page to look
// at, the icon whole with nothing on it, and one button; begun, it folds to the singing.
//
// What a reader would notice if this broke: Back walking through the parts of the page instead of leaving it (58); Play half
// under the tab bar, or two players at once (60); the words or the controls jumping when the list of recordings answers
// (61); a name written across a face; a fold that leaves a copy of the icon on the page.
//
// Rendered to static markup with the app's own words: react-dom/server needs no DOM, and the first markup is the first
// frame, the website's and the apps' alike, before anything has answered.

import fs from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ChantPage } from "@/components/chants/ChantPage";
import { MessagesProvider } from "@/components/i18n/MessagesProvider";
import { CHANT_DOOR_EVENT, CHANT_DOORS, chantDoorAddress, chantDoorFromHash, keepChantDoor } from "@/lib/chants/doors";
import { canCome, foldToSinging } from "@/lib/chants/fold";
import { chantBySlug, chantIndex, indexRow } from "@/lib/chants/registry.server";
import { getMessages } from "@/lib/i18n";
import { shouldShowBack } from "@/lib/nav/backBar";
import { setBack, setWordsBack } from "@/lib/ui/fly";

type ProviderProps = Parameters<typeof MessagesProvider>[0];
const css = fs.readFileSync("components/chants/chant-page.css", "utf8");
const pageSource = fs.readFileSync("components/chants/ChantPage.tsx", "utf8");
const playSource = fs.readFileSync("components/chants/ChantPlay.tsx", "utf8");
const route = fs.readFileSync("app/(app)/chants/[slug]/page.tsx", "utf8");

/** A rule's own words, by its selector as it is written, the first of them or the one under a media query. */
function rule(selector: string, from = 0): string {
  const at = css.indexOf(`${selector} {`, from);
  return at < 0 ? "" : css.slice(at, css.indexOf("}", at) + 1);
}
const PHONE = css.indexOf("@media (max-width: 767.98px) and (orientation: portrait), (max-width: 559.98px)");
const WIDE = css.indexOf("@media (min-width: 768px), (orientation: landscape) and (min-width: 560px)");
const COMPUTER = css.indexOf("@media (min-width: 1024px)");

/** The page as it first draws for a reader in `locale`, who is offered the version in their language. */
function firstFrame(slug: string, locale: string): string {
  const chant = chantBySlug(slug)!;
  const related = (chant.related ?? []).map((s) => chantIndex().find((r) => r.slug === s)!).filter(Boolean);
  return renderToStaticMarkup(
    createElement(
      MessagesProvider,
      { locale, messages: getMessages(locale) } as ProviderProps,
      createElement(ChantPage, { chant, row: indexRow(chant), related }),
    ),
  );
}

/** The buttons in the dock, by what they say they do. */
function dock(html: string): string {
  const at = html.indexOf('data-chant-control="dock"');
  return html.slice(html.lastIndexOf("<", at), html.indexOf('<div class="chant-main">', at));
}

describe("the doors, kept in the address (r3-18 B, note 58)", () => {
  it("opens the door the # names, and Words for any other", () => {
    expect(CHANT_DOORS).toEqual(["words", "about", "versions"]);
    expect(chantDoorFromHash("")).toBe("words");
    expect(chantDoorFromHash("#about")).toBe("about");
    expect(chantDoorFromHash("#Versions")).toBe("versions");
    expect(chantDoorFromHash("#words")).toBe("words");
    expect(chantDoorFromHash("#lyrics")).toBe("words");
    expect(chantDoorFromHash("#%E0%A4%A")).toBe("words");
  });

  it("writes the door into the page's own address, with no # for Words", () => {
    const at = { pathname: "/chants/psalm-135/", search: "?from=home" };
    expect(chantDoorAddress("words", at)).toBe("/chants/psalm-135/?from=home");
    expect(chantDoorAddress("about", at)).toBe("/chants/psalm-135/?from=home#about");
    expect(chantDoorAddress("versions", { pathname: "/chants/psalm-135", search: "" })).toBe("/chants/psalm-135#versions");
  });

  it("replaces the address, never pushes it, so Back leaves the page and never walks the doors", () => {
    const replaceState = vi.fn();
    const pushState = vi.fn();
    const heard: string[] = [];
    const win = {
      location: { pathname: "/chants/psalm-135/", search: "" },
      history: { replaceState, pushState },
      dispatchEvent: (e: Event) => {
        heard.push(e.type);
        return true;
      },
    } as unknown as Window;
    keepChantDoor("about", win);
    keepChantDoor("words", win);
    expect(replaceState.mock.calls).toEqual([
      [null, "", "/chants/psalm-135/#about"],
      [null, "", "/chants/psalm-135/"],
    ]);
    expect(pushState).not.toHaveBeenCalled();
    expect(heard).toEqual([CHANT_DOOR_EVENT, CHANT_DOOR_EVENT]);
    for (const file of ["lib/chants/doors.ts", "components/chants/ChantDoors.tsx", "components/chants/ChantPage.tsx"]) {
      expect(fs.readFileSync(file, "utf8"), file).not.toContain("pushState");
    }
  });

  it("reads the door in the first render on the device, Words on the server", () => {
    const doors = fs.readFileSync("components/chants/ChantDoors.tsx", "utf8");
    expect(doors).toMatch(/useSyncExternalStore\(\s*subscribe,\s*\(\) => chantDoorFromHash\(window\.location\.hash\),\s*\(\) => CHANT_DOORS\[0\],\s*\)/);
    expect(doors).toContain('window.addEventListener("hashchange", onChange);');
  });

  it("draws Words and About as the two parts of the page, and a link to its versions opens their list", () => {
    const html = firstFrame("psalm-135", "en");
    for (const door of ["words", "about"]) {
      expect(html, door).toMatch(new RegExp(`<button id="chant-tab-${door}" type="button" role="tab" aria-selected="${door === "words"}" aria-controls="chant-panel-${door}"`));
      expect(html, door).toMatch(new RegExp(`<div id="chant-panel-${door}" role="tabpanel" aria-labelledby="chant-tab-${door}"`));
      // A browser scrolls a #name in the address to the element with that id.
      expect(html, door).not.toContain(`id="${door}"`);
    }
    // Words opens first; About is in the page, hidden, so a search engine still reads it.
    expect(html).toMatch(/<div id="chant-panel-words" role="tabpanel" aria-labelledby="chant-tab-words" class="chant-panel">/);
    expect(html).toMatch(/<div id="chant-panel-about" role="tabpanel" aria-labelledby="chant-tab-about" hidden=""/);
    expect(html).toContain("Where it comes from");
    // The third door of 1.8 is the list the language opens now; its old address still opens it, and is left as it shuts.
    expect(html).not.toContain("chant-tab-versions");
    expect(pageSource).toContain('open={listing || door === "versions"}');
    expect(pageSource).toContain('if (door === "versions") openChantDoor("words");');
  });
});

describe("a chant's page at rest (2.2, N49)", () => {
  it("opens on the icon, whole, with nothing written on it, then the name, who sings it, what it is, and one button", () => {
    const html = firstFrame("psalm-135", "en");
    const order = ['class="bg-card relative overflow-hidden chant-picture"', '<h1 id="chant-name"', ">Sung by Eikona</p>", ">Psalm · Byzantine chant</p>", 'class="ui-full chant-begin"', 'id="chant-tab-words"', 'data-sung-look="page"'].map((mark) => {
      const at = html.indexOf(mark);
      expect(at, mark).toBeGreaterThan(0);
      return at;
    });
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    // In the icon's box stands the icon alone. Its name stood on its foot until 2.2, across the saint's hands.
    expect(html).toMatch(/<div data-cover="img" data-carry-into="chant:psalm-135" class="[^"]*chant-picture"><img [^>]*\/><\/div>/);
    // The whole picture, never a square of it, asked for first, and waited for by a page switch.
    expect(html).toMatch(/<img src="\/covers\/chants\/david\.v1\.webp"[^>]* loading="eager" fetchPriority="high"/);
    expect(html.match(/class="ui-full/g)).toHaveLength(1);
  });

  it("is at rest in its first frame, the website's and the apps' alike, and folded from its first frame when it opens playing", () => {
    expect(firstFrame("psalm-135", "en")).toContain('<div class="chant-screen">');
    expect(pageSource).toContain("const onDevice = useSyncExternalStore(noChange, onTheDevice, inThePageHtml);");
    expect(pageSource).toContain("useState(() => onDevice && (here || openedToPlay(window.location.search)));");
  });

  it("says Play and how long, lit from the first frame, and in its place why it cannot play", () => {
    // Dim until the list of recordings answered, until 2.2: a button that looked broken for the first second. A tap is kept
    // until the list is read (useChantPlay, `wanted`).
    const button = /<button type="button" class="ui-full chant-begin">[\s\S]*?<\/button>/.exec(dock(firstFrame("psalm-135", "en")))?.[0] ?? "";
    expect(button).toMatch(/<\/svg>Play<span aria-hidden="true" class="tabular-nums">8:54<\/span>/);
    expect(playSource).toContain('<button type="button" onClick={onBegin} disabled={Boolean(cannot)} className="ui-full chant-begin">');
    expect(playSource).toMatch(/\{cannot \? \(\s*t\(cannot\)\s*\) : \(/);
    expect(playSource).toContain('if (availability === "checking") wanted.current = performance.now();');
  });

  it("names the language it is sung in beside the two parts, a button where there is a choice and a word where there is none", () => {
    expect(firstFrame("psalm-135", "en")).toMatch(/<button type="button" aria-haspopup="dialog" aria-expanded="false" class="chant-language tap-press"><span>English<\/span>/);
    expect(firstFrame("paschal-canon", "en")).toMatch(/<span class="chant-language text-quiet">English<\/span>/);
  });

  it("reads as the page's own text: the words have no box of their own before the chant is begun", () => {
    const words = rule('.chant-screen:not([data-begun]) [data-sung-look="page"]');
    expect(words).toContain("overflow: visible;");
    expect(words).toContain("mask-image: none;");
  });

  it("fades the words out above Play, as they fade over the player while it sings, and the last of them stands clear of it", () => {
    const ground = rule(".chant-screen:not([data-begun]) .chant-dock::before");
    const over = Number(/--over: (\d+)px;/.exec(rule(".chant-screen:not([data-begun]) .chant-dock"))![1]);
    const fade = [...ground.matchAll(/mask-image: linear-gradient\(180deg, transparent 0, #000 (\d+)px\);/g)].map((m) => Number(m[1]));
    // Said twice, for the phones that know it by its older name alone.
    expect(fade).toHaveLength(2);
    expect(fade[0]).toBe(fade[1]);
    // As deep as the fade over the words that are sung, and gone before the button.
    const sung = fs.readFileSync("components/player/sung-words.css", "utf8");
    expect(sung).toContain(`#000 calc(100% - ${fade[0]}px), transparent 100%`);
    expect(over - fade[0]).toBe(8);
    expect(rule(".chant-dock")).toContain("padding-top: var(--over, calc(var(--spacing) * 5));");
    // The ground begins where the room over the button does, and takes no touch.
    expect(ground).toContain("inset: 0 0 calc(-12px - env(safe-area-inset-bottom, 0px));");
    expect(ground).toContain("pointer-events: none;");
  });

  it("gives the icon the height the screen has left, and no part of it is taken off at any size", () => {
    expect(rule(".chant-picture")).toContain("aspect-ratio: 4 / 5;");
    expect(rule(".chant-picture")).toMatch(/height: clamp\(140px, calc\(var\(--screen\) - 224px - 158px \* var\(--letters, 1\)\)/);
    // The bar at the top is solid here: no face stands under its buttons.
    expect(route).not.toMatch(/<MobileTopBar[^>]*\boverlay\b/);
  });

  it("lays the ground behind Play on a phone alone: on a tablet, where the player stands under the icon, it covered the icon", () => {
    // Named as long as the phone's own rule, or it loses to it (2027-01-02: an empty half of the page on a tablet, every box
    // in its place). scripts/gate/chant-follow.mjs asks the same of the page as it is drawn.
    const ground = ".chant-screen:not([data-begun]) .chant-dock::before";
    expect(rule(ground)).toContain("background: var(--page);");
    expect(rule(ground, WIDE)).toContain("content: none;");
  });
});

describe("the player at the foot (A's player, note 60)", () => {
  it("stands over the tab bar in the apps, and over the small player and Today's readings where they show", () => {
    expect(rule(".chant-screen")).toContain("--foot: calc(env(safe-area-inset-bottom, 0px) + var(--now-playing-h) + var(--readings-flow-h));");
    expect(rule("html.is-native .chant-screen")).toContain("--foot: calc(var(--inset-bottom) + var(--tab-bar-h) + var(--now-playing-h) + var(--readings-flow-h));");
    const phone = rule("\n.chant-dock");
    expect(phone).toContain("position: sticky;");
    expect(phone).toContain("bottom: calc(var(--foot) + 12px);");
    expect(rule("html.is-native .chant-dock")).toContain("bottom: calc(var(--foot) + 8px);");
    // A computer's bar, across the window's foot, rises over them too.
    expect(rule("html:not(.is-native) .chant-dock", COMPUTER)).toContain("bottom: var(--foot);");
    // Solid: a blurred layer over a moving page drops frames on Android.
    expect(css).not.toContain("backdrop-filter");
  });

  it("is exactly the screen once begun, so nothing scrolls but the words, and they follow the voice in a box of their own", () => {
    expect(rule(".chant-screen")).toContain("--screen: calc(var(--full) - var(--top) - var(--foot) - 2px);");
    expect(rule(".chant-screen[data-begun]")).toContain("height: max(var(--screen), 420px);");
    expect(rule('.chant-screen[data-begun] .chant-lines > [data-sung-look="page"]')).toContain("position: absolute;");
    // The words' box has its name to itself: the two lines of who sings it stand in a room of their own.
    expect(css.match(/^\.chant-lines \{/gm)).toHaveLength(1);
    expect(rule("\n.chant-by-room")).toContain("display: grid;");
  });

  it("wears the app's own controls: where it is, then back 15, Play and forward 15, then again, and the full player", () => {
    const html = dock(firstFrame("psalm-135", "en"));
    expect(html).toContain('data-screen-edge="bottom"');
    const player = html.slice(html.indexOf('class="chant-player"'));
    const buttons = [...player.matchAll(/<button [^>]*aria-label="([^"]+)"[^>]*>/g)].map((m) => [m[1], m[0]]);
    // The line first, as a phone draws it over the controls (2.1); then back 15, Play and forward 15; then Loop (2.0, his
    // "replay") and the volume, a computer's alone (lib/player/__tests__/volume.test.ts); then the full player. The chant
    // before and after are links, drawn once the list is read, in places kept for them.
    expect(player.indexOf('class="dock-line"')).toBeLessThan(player.indexOf('aria-label="Back 15 seconds"'));
    expect(buttons.map(([label]) => label)).toEqual(["Back 15 seconds", "Play", "Forward 15 seconds", "Loop", "Mute", "Now playing: Psalm 135"]);
    // Nothing is in the player yet, so nothing moves it; Play itself is never dim while the list is read.
    for (const i of [0, 2, 3, 5]) expect(buttons[i][1], buttons[i][0]).toContain('disabled=""');
    expect(buttons[1][1]).not.toContain('disabled=""');
    expect(buttons[1][1]).toContain("width:var(--dock-play);height:var(--dock-play)");
    expect(player).toContain('<bdi dir="ltr">0:00</bdi>');
    expect(player).toContain('<bdi dir="ltr">-8:54</bdi>');
  });

  it("stands Play at the exact middle: the two ends are one width, on a phone and on a computer", () => {
    const columns = (text: string) => /grid-template-columns: ([^;]+);/.exec(text)?.[1].split(/ (?![^(]*\))/) ?? [];
    expect(columns(rule("\n.chant-player"))).toEqual(["44px", "minmax(0, 1fr)", "44px"]);
    const computer = columns(rule("html:not(.is-native) .chant-player", COMPUTER));
    expect(computer).toHaveLength(3);
    expect(computer[0]).toBe(computer[2]);
  });

  it("says why it cannot play level with the two times, the line parting round the words, and the player never moves for it", () => {
    // The checker of 122, 2026-12-28: "Plays with a connection" stood on the panel's upper edge with no air over it.
    const said = playSource.slice(playSource.indexOf('<div className="flex h-11 min-w-0 flex-1 items-center">'), playSource.indexOf('<bdi dir="ltr">{left}</bdi>'));
    // One box, 44px tall: a line, the words, a line. A long reason takes a second row inside it (Russian at 320).
    expect(said).toMatch(/<StillLine \/>\s*\)\}[\s\S]*<span aria-live="polite" className=\{cn\("text-center leading-\[15px\]", why && "line-clamp-2 min-w-0 px-2"\)\}>\s*\{why \? t\(why\) : null\}\s*<\/span>\s*\{why \? <StillLine \/> : null\}/);
    expect(said).not.toMatch(/absolute|top-0/);
    // The line is the reader's while the chant plays, or could; the words stand there only when it cannot.
    expect(said).toContain("{loaded && !why ? (");
  });

  it("puts the small player aside for this chant's own recordings only", () => {
    // Streamed, or from its copy on the phone (1.9, item 8): the copy's address ends as this recording's own does,
    // "/chants/<slug>/<id>.mp3", so it names this chant's recordings and no other's.
    expect(pageSource).toContain('useOwnPlayer(row.variants.flatMap((v) => [v.audio.src, recordingTail(v.audio.src) ?? ""]));');
    const store = fs.readFileSync("lib/player/pagePlayer.ts", "utf8");
    // Before the frame is painted, and given back as the page goes. From build 98 note 14 the page also writes its class
    // there (lib/player/pagePlayer.ts, HOSTS_CLASS).
    expect(store).toMatch(/useIsoLayoutEffect\(\(\) => \{\s*const next = key \? key\.split\("\\n"\) : NONE;\s*set\(next\);[\s\S]*?return \(\) => \{\s*set\(NONE\);[\s\S]*?\}, \[key\]\);/);
  });
});

describe("a computer's bar (2.1, his yes of 2026-12-12: docs/plans/v2.1/player-revamp/)", () => {
  it("says what plays always, as a music app's bar does (his choice B), and is heard once", () => {
    // Out of a phone's player (the page itself is what plays there), and in the computer's bar with nothing that hides it:
    // his one named exception to each thing once on a screen.
    expect(rule("\n.dock-now")).toContain("display: none;");
    expect(rule("html:not(.is-native) .dock-now", COMPUTER)).toContain("display: flex;");
    expect(css).not.toMatch(/dock-now[^{]*\{[^}]*(?:opacity|visibility)/);
    const html = dock(firstFrame("agni-parthene", "en"));
    const now = html.slice(html.indexOf('<div aria-hidden="true" class="dock-now">'), html.indexOf('class="dock-line"'));
    expect(now).toContain(">Agni Parthene</span>");
    expect(now).toContain("Magdalena");
  });

  it("has the whole player from the start, with no second Play on the page", () => {
    expect(rule("html:not(.is-native) .chant-begin", COMPUTER)).toContain("display: none;");
    expect(rule("html:not(.is-native) .chant-player", COMPUTER)).toContain("display: grid;");
  });

  it("stands between the site bar's own edges", () => {
    // components/nav/AppNav.tsx: 1240px at most, 2rem (md:px-8) in from each side.
    const nav = fs.readFileSync("components/nav/AppNav.tsx", "utf8");
    expect(nav).toMatch(/mx-auto max-w-\[1240px\] [^"]* md:px-8/);
    expect(rule("html:not(.is-native) .chant-player", COMPUTER)).toContain("padding: 8px calc(max(0px, (100cqw + var(--side) * 2 - 1240px) / 2) + 2rem) 6px;");
  });

  it("puts Share in the row as the quiet 44px mark, and the phone's in its top bar", () => {
    expect(pageSource).toMatch(/<ShareButton titleKey=\{chantTitleKey\(chant\.key\)\} quiet className="hidden md:grid native-md-hidden" \/>/);
    expect(fs.readFileSync("components/ui/ShareButton.tsx", "utf8")).toContain('"tap-press grid size-11 shrink-0 place-items-center rounded-full');
  });
});

describe("the fold to the singing (2.2, N49)", () => {
  afterEach(() => vi.unstubAllGlobals());
  const box = (left: number, top: number, width: number, height: number) => ({ left, top, width, height });

  it("sets a part back exactly where it stood, from its own corner", () => {
    expect(setBack(box(68, 110, 298, 372), box(21, 110, 48, 60))).toBe(`translate(47px, 0px) scale(${298 / 48}, ${372 / 60})`);
  });

  it("sets words back by their letters' size, middle on middle, whatever their line's height", () => {
    const from = { box: box(153, 510, 128, 34), size: 28, lines: 1 };
    const to = { box: box(82, 120, 78, 22), size: 17, lines: 1 };
    const [, x, y, k] = /translate\(([-\d.]+)px, ([-\d.]+)px\) scale\(([\d.]+)\)/.exec(setWordsBack(from, to))!.map(Number);
    expect(k).toBeCloseTo(28 / 17);
    expect(to.box.left + x + (to.box.width * k) / 2).toBeCloseTo(from.box.left + from.box.width / 2);
    expect(to.box.top + y + (to.box.height * k) / 2).toBeCloseTo(from.box.top + from.box.height / 2);
  });

  it("brings a part only from where the reader saw it, and less than a screen away", () => {
    expect(canCome(box(0, 500, 10, 10), box(0, 100, 10, 10), 964)).toBe(true);
    // The head of a page read down to its middle: above the screen.
    expect(canCome(box(0, -700, 298, 372), box(21, 110, 48, 60), 964)).toBe(false);
    // The words, whose head is far above the line being read.
    expect(canCome(box(0, -1500, 390, 4000), box(0, 300, 390, 4000), 964)).toBe(false);
    expect(canCome(null, box(0, 0, 1, 1), 964)).toBe(false);
  });

  it("is made at once with motion reduced, and stands at its head", () => {
    const scrollTo = vi.fn();
    vi.stubGlobal("window", { scrollTo });
    vi.stubGlobal("Element", { prototype: { animate: () => undefined } });
    vi.stubGlobal("document", { documentElement: { dataset: { motion: "reduce" } } });
    const begin = vi.fn();
    foldToSinging({} as HTMLElement, begin);
    expect(begin).toHaveBeenCalledTimes(1);
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "instant" });
  });

  it("happens in the tap itself, before the recording is asked for", () => {
    expect(pageSource).toMatch(/const begin = \(\) => \{\s*foldToSinging\(screen\.current, \(\) => setBegun\(true\)\);\s*play\.toggle\(\);\s*\};/);
  });

  it("moves by transform and opacity alone, and leaves nothing of itself on the page", () => {
    const fold = fs.readFileSync("lib/chants/fold.ts", "utf8");
    // The button's two ends turn round as it closes, a paint of two small squares; nothing else is laid out or drawn again.
    const keys = [...fold.matchAll(/\.animate\(\s*\[([^\]]*)\]/g)].flatMap(([, frames]) => [...frames.matchAll(/[{,]\s*([a-zA-Z]+):/g)].map((m) => m[1]));
    expect(keys.length).toBeGreaterThan(10);
    expect([...new Set(keys)].sort()).toEqual(["borderRadius", "offset", "opacity", "transform"]);
    // What it brings, and the picture's own flight, are the shared ones (lib/ui/fly.ts; lib/ui/__tests__/fly.test.ts).
    expect(fold).toContain("const bring = (el: Element, back: string) => bringIn(el, back, FOLD_MS);");
    expect(fold).toContain("flyPicture(");
    // Every copy it lays goes when its own movement ends, or is stopped.
    expect(fold).toMatch(/run\.finished\.then\(gone, gone\);/);
    expect(fold.match(/document\.body\.appendChild/g)).toHaveLength(1);
  });

  it("takes the button's middle away before it is a stroke under the round Play, and brings the mark and the controls once it is round", () => {
    const fold = fs.readFileSync("lib/chants/fold.ts", "utf8");
    // Photographed: a layer scaled to under a quarter of its height is drawn longer than it is, for two or three frames.
    expect(fold).toContain("const met = Math.max(0, 1 - high / 4 / (from.width - high));");
    expect(fold).toContain("middle.animate([{ opacity: 1 }, { opacity: 1, offset: met }, { opacity: 0, offset: met }, { opacity: 0 }], way);");
    // The mark is one element in every state of Play: an animation on one React replaces is lost with it.
    expect(fold).toContain(".dock-mid > .bg-accent > [data-mark]");
    expect(fs.readFileSync("components/player/Transport.tsx", "utf8").match(/<span data-mark\b/g)).toHaveLength(1);
  });

  it("keeps the two parts of the head where a phone can show them: the icon 48 wide at the corner, the name beside it", () => {
    expect(rule(".chant-screen[data-begun] .chant-picture", PHONE)).toContain("width: 48px;");
    expect(rule(".chant-screen[data-begun] .chant-said > h1", PHONE)).toContain("font-size: 17px;");
    // A tablet, a phone on its side and a computer keep the icon whole beside the words, sung or not.
    expect(rule(".chant-side", WIDE)).toContain("position: sticky;");
    expect(css.slice(WIDE)).not.toMatch(/\[data-begun\] \.chant-picture/);
  });
});

describe("every control keeps its place from the first frame (note 61)", () => {
  // "ensure that if a button does come up or whatever, it doesn't mess up the screen and move the whole entire UI."

  it("draws the same controls, in the same boxes, for every version of Psalm 135", () => {
    // A reader is offered the version in their own language: English, Greek, Arabic, Serbian.
    const boxes = (html: string) =>
      [...dock(html).matchAll(/<(?:button|div|span) [^>]*class="([^"]+)"/g)].map((m) => m[1]).concat([...html.matchAll(/class="(chant-(?:row|row-end|language|panel)[^"]*)"/g)].map((m) => m[1]));
    const first = boxes(firstFrame("psalm-135", "en"));
    expect(first).toContain("chant-player");
    for (const locale of ["el", "ar", "sr"]) expect(boxes(firstFrame("psalm-135", locale)), locale).toEqual(first);
  });

  it("names every singer in the list of versions, and says so where nobody is known, never inventing one", () => {
    // The list is a sheet, which the first frame does not hold (components/ui/Sheet.tsx draws it on the device).
    const list = fs.readFileSync("components/chants/ChantVersions.tsx", "utf8");
    expect(list).toContain('<small>{v.performer ? t("chants.sungBy", { name: v.performer }) : t("chants.performerUnknown")}</small>');
    const psalm = indexRow(chantBySlug("psalm-135")!);
    expect(psalm.variants.map((v) => Boolean(v.performer))).toEqual([true, true, true, false]);
    // One press chooses, and the page changes once the sheet has gone.
    expect(list).toMatch(/picked\.current = on \? null : v\.id;\s*onClose\(\);/);
    expect(list).toContain("<WhenGone then={gone} />");
    // The chosen one says so to a screen reader and wears the check.
    expect(list).toContain("aria-pressed={on}");
  });

  it("sings the version chosen from its start when the one shown was being sung, and only then", () => {
    expect(pageSource).toContain("if (!wasPlaying || !next || !nextIndex || availabilityFor(chant.slug, nextIndex) !== \"playable\") return;");
  });
});

describe("Back (note 58)", () => {
  it("is the page's own bar, back to Chants when nothing of the app is behind it, and takes the name as it goes under", () => {
    expect(route).toMatch(/<MobileTopBar[\s\S]*?\bback\b[\s\S]*?backFallback="\/chants"[\s\S]*?revealTitleOn="chant-name"/);
    expect(route).toMatch(/trailing=\{\s*<ShareButton\s+titleKey=\{chantTitleKey\(chant\.key\)\}\s+round/);
    expect(firstFrame("psalm-135", "en")).toContain('<h1 id="chant-name"');
    // One bar: the apps' back bar steps aside for it, as it does for Chants' own (2.2).
    expect(shouldShowBack("/chants/psalm-135")).toBe(false);
    expect(shouldShowBack("/chants")).toBe(false);
  });

  it("leaves Chants as it was: the page adds nothing to the history, and gives the small player back", () => {
    expect(pageSource).not.toMatch(/router\.(push|replace)\(/);
    expect(pageSource).toContain("movePage(() => openChantDoor(next));");
    const store = fs.readFileSync("lib/player/pagePlayer.ts", "utf8");
    expect(store).toMatch(/return \(\) => \{\s*set\(NONE\);/);
  });
});
