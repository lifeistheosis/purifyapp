import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

// The owner's picks of 2026-10-27, held as source, since vitest runs without
// a DOM (vitest.config.ts):
//
//  - round 8, the player: "Keep the two separate, as in John 1 without the
//    lyrics and John 1 with the lyrics. Don't merge the two and add the
//    photo." Two views, switched like the saint web, and every control the
//    player has in both;
//  - round 9 A, a chant's page, "Sing along": the words move with the
//    singing on the page itself, the recording's language below them;
//  - both lit by one clock (lib/player/clock.ts), so they never disagree.

const root = process.cwd();
const read = (path: string) => readFileSync(join(root, path), "utf8");

describe("the full player: the picture and the words, never merged (drawn anew for 2.2, N49)", () => {
  const src = read("components/player/NowPlayingSheet.tsx");
  const css = read("components/player/now-playing.css");
  const at = (marker: string) => {
    const i = src.indexOf(marker);
    expect(i, marker).toBeGreaterThan(-1);
    return i;
  };
  const top = src.slice(at('className="np-top"'), at('id="player-view-panel-cover"'));
  const cover = src.slice(at('id="player-view-panel-cover"'), at('id="player-view-panel-words"'));
  const words = src.slice(at('id="player-view-panel-words"'), at('className="np-foot"'));
  const foot = src.slice(at('className="np-foot"'), at("<PlayerMoreSheet"));

  it("draws the picture as large as its room, with its name and no words of the singing", () => {
    expect(cover).toMatch(/<div ref=\{pictureRef\} className="np-picture overflow-hidden">\s*<PlayingPicture audio=\{audio\} large /);
    expect(cover).toContain("np-name");
    // The name is the way to the page: 33px tall on one line, and a finger's height all the same.
    expect(cover).toMatch(/<Link href=\{readTo\} .* className="tap-press hit-44 block">/);
    expect(cover).not.toContain("<LiveCaptions");
    // Whole, at its own shape: never wider than the screen nor taller than its room.
    expect(css).toMatch(/width: min\(100cqw, calc\(100cqh \* var\(--ratio\)\)\);/);
  });

  it("draws the words with only a small picture over them, in the top bar, which is the way back to it", () => {
    expect(words).toContain("<LiveCaptions");
    expect(words).not.toContain("<PlayingPicture");
    expect(top).toMatch(/onClick=\{\(\) => setPlayerView\("cover"\)\}[^>]*className="np-head tap-press"/);
    expect(top).toMatch(/<span ref=\{smallRef\} className="np-small [^"]*">\s*<PlayingPicture audio=\{audio\} className/);
  });

  it("keeps every control in one block under both views", () => {
    for (const control of ["<PositionBar", "<PlayerTransport", "setLoopMode(", 'variant="option"', "setSleepMenu(true)", "<SaveOfflineNote"]) {
      expect(foot, control).toContain(control);
      expect(top + cover + words, control).not.toContain(control);
    }
  });

  // 1.8, what round 8 A drew and the first build left out (the owner's "add
  // everything we left out", 2026-10-28): previous and next, Speed, Read and
  // •••, with every control the player had where it was. From 2.2 Words is the
  // first of the choices, and Read is the name itself and a row behind •••.
  it("keeps the choices in their order: Words, Loop, Speed, Ambience, the sleep timer", () => {
    const row = foot.slice(foot.indexOf('className="np-options"'));
    const order = ['setPlayerView(words ? "cover" : "words")', "setLoopMode(", 't("player.speed")', 'variant="option"', "setSleepMenu(true)"].map((m) => row.indexOf(m));
    expect(order.every((i) => i > -1), String(order)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    // Each an even share of one row, so five fit a 360px phone in any language, and the share is the word's whole room.
    expect(css).toMatch(/\.np-options \{[^}]*grid-auto-columns: minmax\(0, 1fr\);/);
    const transport = read("components/player/Transport.tsx");
    expect(transport).toMatch(/export const optionClass|export function optionClass/);
    expect(css.match(/\n\.np-option \{[^}]*\}/)![0]).not.toMatch(/padding|text-wrap/);
  });

  it("makes a choice's word smaller before it would break in two, where the phone's letters are large", () => {
    expect(src).toContain('style={{ "--of": options.length, "--longest": longestWord(options) } as CSSProperties}');
    expect(src).toMatch(/const longestWord = \(words: readonly string\[\]\) => Math\.max\(/);
    // By the row's own width over its choices and its longest word, never under 13px, and never over what the phone asks.
    expect(css).toMatch(/@supports \(width: 1cqi\) \{\s*\.np-option-word \{\s*font-size: calc\(clamp\(13px, 100cqi \/ var\(--of\) \/ var\(--longest\) \/ 0\.6, 13px \* var\(--letters, 1\)\) \/ var\(--letters, 1\)\);/);
  });

  it("puts ••• at the end of the top bar, opening a sheet over the player", () => {
    expect(top).toMatch(/onClick=\{\(\) => setMoreMenu\(true\)\} aria-label=\{t\("bible\.moreActions"\)\} aria-haspopup="dialog" className="ui-icon"/);
    expect(top.indexOf("closeNowPlaying")).toBeLessThan(top.indexOf("setMoreMenu(true)"));
    // A sheet over the player: Escape and the back button are its own.
    expect(src).toContain("const covered = sleepMenu || speedMenu || moreMenu || (ambienceSheet.open && ambienceSheet.overPlayer);");
  });

  it("holds in ••• what the player does that has no button in that corner, Read and Share", () => {
    const more = read("components/player/PlayerMore.tsx");
    const rows = ["<SaveOfflineRow", 't("player.read")', 't("player.sleep")', 't("ambience.title")', 't("common.share")'].map((m) => more.indexOf(m));
    expect(rows.every((i) => i > -1), String(rows)).toBe(true);
    expect([...rows].sort((a, b) => a - b)).toEqual(rows);
    expect(more).toContain('<Sheet open={open} onClose={onClose} title={title} desktop layer="over-player">');
    // It goes first when a row opens another sheet.
    expect(more).toMatch(/onClose\(\);\s*onSleep\(\);/);
    expect(more).toMatch(/onClose\(\);\s*openAmbience\(\{ overPlayer: true \}\);/);
    expect(read("components/player/SaveOffline.tsx")).toMatch(/onLeave\(\);\s*void save\(\);/);
  });

  it("switches by Words, lit while they show, and remembers the choice (lib/player/sheet.ts)", () => {
    expect(foot).toMatch(/data-player-option="words"\s*aria-pressed=\{words\}/);
    expect(foot).toContain("className={optionClass(words)}");
    expect(foot).toContain('<OptionWord>{t("player.viewWords")}</OptionWord>');
  });

  // The owner's note 3 of build 80, "the cover jumps": nothing is laid out
  // anew as one view gives way to the other. Each part keeps its place and
  // fades there, and the picture itself goes, drawn by the compositor
  // (components/player/pictureFlight.ts), so it is never in two places.
  it("fades each part where it stands, and only the picture goes from one place to the other", () => {
    const fades = css.slice(css.indexOf(":is(.np-head, .np-art, .np-said, .np-words)"));
    expect(fades).toMatch(/transition:\s*opacity [^;]*,\s*visibility [^;]*;/);
    for (const t of css.match(/transition:[^;]*;/g) ?? []) expect(t).not.toMatch(/\b(width|height|top|left|margin|padding|inset)\b/);
    const flight = read("components/player/pictureFlight.ts");
    expect(flight).toContain("hides: [picture.current, small.current,");
  });
});

describe("one clock for every place the words are lit", () => {
  it("lights Now Playing's words and a chant's Sing along from the same lines and clock", () => {
    expect(read("components/player/NowPlayingSheet.tsx")).toContain("useSungLines(audio.captions");
    expect(read("components/chants/ChantWords.tsx")).toContain("useSungLines(source");
    const captions = read("components/player/LiveCaptions.tsx");
    expect(captions).toContain("subscribeClock(");
    expect(captions).toContain("clockNow()");
    // Nothing paints from the snapshot's quarter-second position any more.
    expect(captions).not.toContain("currentTimeNow");
  });
});

describe("a chant's page sings along itself (r3-18; built anew for 2.2, N49)", () => {
  const page = read("components/chants/ChantPage.tsx");

  it("keeps Play on the page rather than opening Now Playing over it", () => {
    const own = page.slice(page.indexOf("const play = useChantPlay({"), page.indexOf("});", page.indexOf("const play = useChantPlay({")));
    expect(own).toContain("open: false");
    // A version chosen while the chant is sung is sung on the page too.
    expect(page).toMatch(/playChant\(\{[^}]*open: false \}\)/);
  });

  it("draws the icon and the name, then the player, then the parts of the page and what they open", () => {
    const at = (marker: string) => {
      const i = page.indexOf(marker);
      expect(i, marker).toBeGreaterThan(-1);
      return i;
    };
    // The player is read right after the name, by a screen reader and a keyboard; it is drawn at the foot, where a phone's
    // is (components/chants/chant-page.css, order).
    const order = ["<ChantIcon", 'id="chant-name"', "<ChantDock", "<BarSwitch", '{...panel("words")}', '{...panel("about")}', "<ChantVersions"].map(at);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    const css = read("components/chants/chant-page.css");
    expect(css).toMatch(/\n\.chant-main \{[^}]*order: 1;/);
    expect(css).toMatch(/\n\.chant-dock \{[^}]*order: 2;/);
    // One player, with no row of its own under the name.
    expect(page).not.toContain("<ChantTransport");
    expect(page).not.toContain("<PlayPill");
  });
});
