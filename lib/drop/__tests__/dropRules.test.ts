import { describe, expect, it } from "vitest";
import { liveDrop, MARKED_ANYWAY, readPlan } from "../live";

import { checkDrop, tally, type DropContext } from "../check";
import { fillDrafts, listOf, standardPieces, wholeNote } from "../compose";
import { CHANNELS, MOMENTS, PLAY_LANGUAGES, languagesOf, length, measured, pasted, pieceState, releaseOf, storesOf, type Drop, type PhoneWalk, type Piece } from "../kit";
import { pasteFiles, renderKit, renderMarkdown, renderStatus, writtenOn } from "../page";

/**
 * The rules of a drop, tried on a made-up release.
 *
 * The check is only worth trusting if it catches what it says it catches. So,
 * as purify-ads/ssm does for its own check: one clean drop that must pass
 * clean, then one fault planted at a time, each of which must be caught under
 * the rule it breaks. A rule added to lib/drop/check.ts gets a planted fault
 * here in the same sitting.
 */

const EM_DASH = String.fromCharCode(0x2014);

const NOTES: DropContext["entries"] = [
  {
    version: "9.1",
    kind: "A lamp, and a door that opens",
    blurb: "Purify 9.1 is the largest release yet.",
    items: [
      "A lamp. It burns through the night, and you can trim it.",
      { category: "library", text: "A reading room. Forty desks, each with its own light." },
      { category: "fixes", text: "The door opens. It used to stick in the damp." },
    ],
  },
  {
    version: "9.1.1",
    kind: "Lighter",
    blurb: "The same, lighter.",
    items: [{ category: "fixes", text: "The apps are lighter by half." }],
  },
];

function clean(): Drop {
  const drop: Drop = {
    release: "9.1",
    version: "9.1.1",
    covers: ["9.1", "9.1.1"],
    name: "A lamp, and a door that opens",
    line: "The largest release yet.",
    closing: "The library stays free.",
    links: { whatsNew: "https://purifyapp.net/whats-new", appStore: "https://apps.apple.com/app/id1", play: "https://play.google.com/store/apps/details?id=x" },
    hashtags: ["#orthodox", "#bible"],
    notes: [
      { version: "9.1", state: "accepted" },
      { version: "9.1.1", state: "accepted" },
    ],
    builds: { android: { build: 7, served: "2026-01-02" }, ios: { build: 3, served: null } },
    never: [{ word: "cellar", why: "it is not dug yet" }],
    figures: [{ figure: "9.1", source: "the release's name" }],
    points: [
      { id: "lamp", emoji: "🪔", name: "A lamp", text: "It burns through the night.", short: "A lamp for the night", from: [{ version: "9.1", has: "A lamp." }], email: true },
      { id: "room", emoji: "📖", name: "A reading room", text: "Forty desks, each with its own light.", short: "A reading room", from: [{ version: "9.1", has: "A reading room." }], email: true },
      { id: "light", emoji: "📱", name: "Lighter", text: "The apps are lighter.", short: "Lighter apps", from: [{ version: "9.1.1", has: "The apps are lighter" }], needs: "apps", email: true },
    ],
    also: [{ text: "The door opens.", from: { version: "9.1", has: "The door opens." } }],
    pieces: [],
  };
  const drafted = fillDrafts(drop).drop;
  // From 2.0 Google Play's notes carry every language Purify speaks (D2.5): the draft's words in each tag.
  const play = drafted.pieces.find((p) => p.id === "play-whats-new");
  if (play?.text) play.text = everyLanguage(play.text);
  return drafted;
}

/** A Play text in every language Purify speaks, each between its own tags, as D2.5 asks from 2.0 on. */
function everyLanguage(words: string): string {
  return Object.values(PLAY_LANGUAGES)
    .map((tag) => `<${tag}>\n${words}\n</${tag}>`)
    .join("\n");
}

const EMAIL: NonNullable<DropContext["email"]> = {
  version: "9.1",
  points: clean()
    .points.filter((p) => p.email)
    .map(({ emoji, name, text }) => ({ emoji, name, text })),
};

/** The made-up drop's today: after its first sends, so a drop day can be behind it or ahead. */
const TODAY = "2026-01-10";
const run = (drop: Drop, email: DropContext["email"] = EMAIL) => checkDrop(drop, { entries: NOTES, email, today: TODAY });
const piece = (drop: Drop, id: string): Piece => {
  const found = drop.pieces.find((p) => p.id === id);
  if (!found) throw new Error(`the made-up drop has no ${id}`);
  return found;
};
const SENT = { on: "2026-01-03", by: "owner" };
/** A walk on a real phone, on the build the made-up drop carries for Android. */
const WALK: PhoneWalk = { on: "2026-01-02", words: "all yes", build: 7 };

describe("a clean drop", () => {
  it("passes with nothing to say", () => {
    expect(run(clean())).toEqual([]);
  });

  it("is drafted whole: every piece the list names, each in a known place and moment", () => {
    const drop = clean();
    expect(drop.pieces.map((p) => p.id)).toEqual(standardPieces(drop).map((p) => p.id));
    for (const p of drop.pieces) {
      expect(CHANNELS[p.channel], p.id).toBeTruthy();
      expect(MOMENTS, p.id).toContain(p.moment);
    }
    // In the order they go out.
    const order = drop.pieces.map((p) => MOMENTS.indexOf(p.moment));
    expect(order).toEqual([...order].sort((a, b) => a - b));
  });

  it("has a first draft for every place a store, a server or a caption will take", () => {
    const drop = clean();
    for (const id of ["play-whats-new", "appstore-whats-new", "appstore-promo", "discord-announcement", "discord-stores", "community-post", "instagram-caption", "tiktok-caption", "push", "letter", "board"]) {
      expect(piece(drop, id).text, id).toBeTruthy();
    }
    expect(measured(CHANNELS.play, piece(drop, "play-whats-new").text ?? "").count).toBeLessThanOrEqual(500);
    // What only a store build has is said as the apps', after the line about the stores.
    const announcement = piece(drop, "discord-announcement").text ?? "";
    expect(announcement.indexOf("Lighter")).toBeGreaterThan(announcement.indexOf("once the stores approve"));
  });
});

/** One fault at a time: what is planted, and the rule that must catch it. */
const FAULTS: [string, string, (drop: Drop) => void, ("error" | "warn")?][] = [
  ["a point no note says", "D1.1", (d) => void (d.points[0].from = [{ version: "9.1", has: "A lantern." }])],
  ["a point from a note the drop does not cover", "D1.1", (d) => void (d.points[0].from = [{ version: "8.0", has: "A lamp." }])],
  ["a point with no source", "D1.1", (d) => void (d.points[0].from = [])],
  ["an eleventh point", "D1.1", (d) => void (d.points = Array.from({ length: 11 }, (_, i) => ({ ...d.points[0], id: `p${i}`, email: false })))],
  ["a point's name with a full stop", "D1.1", (d) => void (d.points[0].name = "A lamp.")],
  ["a point's line over its length", "D1.1", (d) => void (d.points[0].text = `${"word ".repeat(50)}end.`)],
  ["an also line no note says", "D1.1", (d) => void (d.also[0].from = { version: "9.1", has: "The window opens." })],
  ["a dark thing in a piece", "D1.2", (d) => void (piece(d, "discord-short").text += " The cellar is open.")],
  ["an em dash", "D1.3", (d) => void (piece(d, "community-post").text += ` A lamp ${EM_DASH} and a door.`)],
  ["an exclamation mark", "D1.3", (d) => void (piece(d, "discord-short").text += " Come and see!")],
  ["a clock on the reader", "D1.3", (d) => void (piece(d, "letter").text += " Hurry, it is the last chance.")],
  ["a voice that is not ours", "D1.4", (d) => void (piece(d, "letter").text += " I'm solo on this.")],
  ["a number that ages in a caption", "D1.5", (d) => void (piece(d, "tiktok-caption").text += " 5000 readers."), "warn"],
  ["a store text over its limit", "D2.1", (d) => void (piece(d, "play-whats-new").text = "a".repeat(501))],
  ["one language of Google Play's notes over its limit", "D2.1", (d) => void (piece(d, "play-whats-new").text = `<en-US>\nA lamp\n</en-US>\n<el-GR>\n${"λ".repeat(501)}\n</el-GR>`)],
  ["a title line over its limit", "D2.1", (d) => void (piece(d, "community-post").subject = "a".repeat(161))],
  ["an emoji where none goes", "D2.2", (d) => void (piece(d, "appstore-whats-new").text += " 🕯️")],
  ["** bold on Discord", "D2.2", (d) => void (piece(d, "discord-short").text += " **A lamp.**")],
  ["** bold in Purify's own post", "D2.2", (d) => void (piece(d, "community-post").text += " **A lamp.**")],
  ["a link in a caption", "D2.2", (d) => void (piece(d, "instagram-caption").text += " purifyapp.net")],
  ["six hashtags", "D2.2", (d) => void (piece(d, "tiktok-caption").text += " #a #b #c #d #e")],
  ["a line break on Instagram", "D2.2", (d) => void (piece(d, "instagram-caption").text += "\nA second paragraph.")],
  ["Android named to Apple", "D2.2", (d) => void (piece(d, "appstore-whats-new").text += " Also on Android.")],
  ["the App Store named to Google", "D2.2", (d) => void (piece(d, "play-whats-new").text += " Also on iPhone.")],
  ["a digit in a notification", "D2.3", (d) => void (piece(d, "push").subject = "Purify 9 is here")],
  ["a notification with no title", "D2.3", (d) => void delete piece(d, "push").subject],
  ["a point the release email words differently", "D2.4", (d) => void (d.points[1].text = "Forty desks.")],
  ["a point the release email does not have", "D2.4", (d) => void (d.points[2].email = false)],
  ["sent before the note was accepted", "D3.1", (d) => { d.notes[0].state = "queued"; piece(d, "discord-announcement").sent = SENT; }],
  ["a store post before that store serves the build", "D3.1", (d) => { const p = piece(d, "discord-stores"); p.store = "ios"; p.sent = SENT; }],
  ["sent while it still waits", "D3.1", (d) => { const p = piece(d, "discord-short"); p.waits = "a word"; p.sent = SENT; }],
  ["a send with no day", "D3.2", (d) => void (piece(d, "discord-short").sent = { on: "yesterday", by: "owner" })],
  ["a send by us with none of his words", "D3.2", (d) => void (piece(d, "discord-short").sent = { on: "2026-01-03", by: "Claude" })],
  ["a send ahead of its moment with none of his words", "D3.2", (d) => void (piece(d, "discord-stores").sent = { on: "2026-01-03", by: "owner", early: "the apps do not have it yet" })],
  ["a send ahead of its store, on his word, still said", "D3.1", (d) => { const p = piece(d, "discord-stores"); p.store = "ios"; p.sent = { ...SENT, words: "send it now", early: "the apps do not have it yet" }; }, "warn"],
  ["a store's text sent before its phone walk", "D3.5", (d) => void (piece(d, "play-whats-new").sent = SENT)],
  ["the submission before both phones are walked", "D3.5", (d) => { d.phone = { android: WALK, ios: null }; piece(d, "step-submit").sent = SENT; }],
  ["a store's text sent ahead of its walk, on his word", "D3.5", (d) => void (piece(d, "appstore-promo").sent = { ...SENT, words: "send it", early: "nobody has held this build yet" }), "warn"],
  ["a walk with none of his words", "D3.5", (d) => void (d.phone = { android: { on: "2026-01-02", words: " " }, ios: null })],
  ["a walk on a day that is not one", "D3.5", (d) => void (d.phone = { android: null, ios: { on: "Tuesday", words: "fine" } })],
  ["a walk on another build", "D3.5", (d) => void (d.phone = { android: { ...WALK, build: 6 }, ios: null }), "warn"],
  ["the numbers read out before anything of the store day went out", "D3.6", (d) => void (d.numbers = [{ on: "2026-01-09", words: "forty visits" }])],
  ["the numbers read out early, on his word", "D3.6", (d) => void (d.numbers = [{ on: "2026-01-09", words: "forty visits", early: "the apps have had it two days" }]), "warn"],
  ["a readout with none of his words", "D3.6", (d) => { piece(d, "discord-stores").sent = SENT; d.numbers = [{ on: "2026-01-10", words: "" }]; }],
  ["a readout on a day that is not one", "D3.6", (d) => { piece(d, "discord-stores").sent = SENT; d.numbers = [{ on: "last week", words: "forty" }]; }],
  ["the week's SQL run before a store serves the build", "D3.1", (d) => { d.builds.android.served = null; piece(d, "numbers").sent = SENT; }],
  ["a drop day that is not a day", "D3.4", (d) => void (d.day = "2026-02-30")],
  ["a drop day gone by with nothing announced", "D3.4", (d) => void (d.day = "2026-01-05"), "warn"],
  ["two pieces with one id", "D3.3", (d) => void d.pieces.push({ ...piece(d, "discord-short") })],
  ["a place that is not one", "D3.3", (d) => void ((piece(d, "discord-short") as { channel: string }).channel = "billboard")],
  ["a piece with no words", "D3.3", (d) => void delete piece(d, "discord-short").text, "warn"],
  ["a build that is not the release's", "D4.1", (d) => void (d.version = "9.2")],
  ["a note that does not exist", "D4.1", (d) => void d.covers.push("9.1.7")],
  ["a note of this release left out", "D4.1", (d) => void (d.covers = ["9.1.1"]), "warn"],
  ["cards with no files and nothing to wait for", "D4.2", (d) => void delete piece(d, "cards").waits],
];

describe("a planted fault", () => {
  it.each(FAULTS)("%s is caught (%s)", (_name, rule, plant, level = "error") => {
    const drop = clean();
    plant(drop);
    const found = run(drop).filter((f) => f.rule === rule && f.level === level);
    expect(found.length, JSON.stringify(run(drop), null, 1)).toBeGreaterThan(0);
  });

  it("names the note when a point quotes a line the note does not show, and only then", () => {
    // 2.0's apostolic line was in the file's note and never in the live one: the page sends him to the note.
    const drop = clean();
    drop.points[0].from = [{ version: "9.1", has: "A line the note never had." }];
    const found = run(drop).filter((f) => f.rule === "D1.1");
    expect(found.map((f) => f.note)).toEqual(["9.1"]);
    expect(run(clean()).some((f) => f.note)).toBe(false);
  });

  it("covers every rule the check has", () => {
    // A rule with no planted fault is a rule nobody has seen fire.
    const planted = new Set(FAULTS.map((f) => f[1]));
    expect([...planted].sort()).toEqual(["D1.1", "D1.2", "D1.3", "D1.4", "D1.5", "D2.1", "D2.2", "D2.3", "D2.4", "D3.1", "D3.2", "D3.3", "D3.4", "D3.5", "D3.6", "D4.1", "D4.2"]);
  });
});

describe("the numbers, a week later", () => {
  it("are the sixth moment, with one piece: the week's SQL, which the owner runs and nobody sends", () => {
    const drop = clean();
    expect(MOMENTS.at(-1)).toBe("numbers");
    const sql = piece(drop, "numbers");
    expect(sql.moment).toBe("numbers");
    expect(CHANNELS[sql.channel].runs).toBe(true);
    // Written out each time, like the whole note: never kept in drop.json.
    expect(sql.text).toBeUndefined();
    expect(pieceState(sql)).toBe("ready");
    expect(pasteFiles(drop, NOTES).find((f) => f.file === "6-numbers--numbers.txt")?.text).toContain("Purify 9.1: the first week in numbers.");
    expect(renderMarkdown(drop)).not.toContain("the first week in numbers.");
  });

  it("are kept once something of the store day has gone out, and shown where the owner reads", () => {
    const drop = clean();
    piece(drop, "discord-stores").sent = SENT;
    drop.numbers = [{ on: "2026-01-10", words: "forty visits, twelve from the email" }];
    expect(run(drop).filter((f) => f.rule === "D3.6")).toEqual([]);
    expect(renderKit({ drop, findings: [], entries: NOTES, made: TODAY })).toContain("Read out 2026-01-10: &quot;forty visits, twelve from the email&quot;");
    expect(renderMarkdown(drop)).toContain('- Read out 2026-01-10: "forty visits, twelve from the email"');
    expect(renderStatus(drop, [])).toContain('   Read out 2026-01-10: "forty visits, twelve from the email"');
    expect(renderStatus(clean(), [])).toContain("   Not read out yet.");
  });
});

describe("Google Play's notes, every language at once", () => {
  // Each language between its own tags, as Play Console takes a paste: every
  // one Purify speaks (D2.5), of 402 characters each, 8,000 and more in all.
  const PLAY = Object.values(PLAY_LANGUAGES)
    .map((tag) => `<${tag}>\n🕯️ ${"word ".repeat(80).trim()}\n</${tag}>`)
    .join("\n");

  it("holds each language to the limit, not the whole paste, and may lead a line with an emoji", () => {
    const drop = clean();
    piece(drop, "play-whats-new").text = PLAY;
    expect(run(drop).filter((f) => f.where === "play-whats-new")).toEqual([]);
    expect(languagesOf(PLAY)?.map((l) => l.tag)).toEqual(Object.values(PLAY_LANGUAGES));
    expect(measured(CHANNELS.play, PLAY)).toEqual({ count: 402, languages: 21 });
    expect(renderMarkdown(drop)).toContain("21 languages, the longest 402 of 500 characters");
    expect(renderKit({ drop, findings: [], entries: NOTES, made: TODAY })).toContain("21 languages, longest 402 / 500");
  });

  it("counts a text with no tags as one language, as before", () => {
    expect(languagesOf("A lamp for the night.")).toBeNull();
    expect(measured(CHANNELS.play, "A lamp for the night.")).toEqual({ count: 21, languages: 1 });
    // Only Google Play takes its languages in tags: anywhere else the tags are words like any other.
    expect(measured(CHANNELS.appstore, PLAY).languages).toBe(1);
  });
});

describe("a phone before the stores", () => {
  const walkFindings = (drop: Drop, id: string) => run(drop).filter((f) => f.rule === "D3.5" && f.where === id);

  // His question of 2026-12-09, "why doesnt this work": a tick in the Drop tab on 2.0's App Store
  // promotional text was refused by this rule and the page offered no way through. "Mark it anyway"
  // records the mark as his own call, which this rule says as a warning, not a refusal.
  it("lets a mark made anyway in the Drop tab through, on the record as his call", () => {
    const drop = clean();
    const tick = (notes: string | null) =>
      liveDrop(drop, { ...readPlan(drop, []), done: { "appstore-promo": { on: TODAY, notes } } }, null);
    const plain = walkFindings(tick(null), "appstore-promo");
    expect(plain.map((f) => f.level)).toEqual(["error"]);
    const anyway = tick(MARKED_ANYWAY);
    expect(anyway.pieces.find((p) => p.id === "appstore-promo")?.sent).toMatchObject({ by: "owner", words: MARKED_ANYWAY });
    expect(walkFindings(anyway, "appstore-promo").map((f) => f.level)).toEqual(["warn"]);
  });

  it("knows which store each piece goes to", () => {
    const drop = clean();
    expect(storesOf(piece(drop, "play-whats-new"))).toEqual(["android"]);
    expect(storesOf(piece(drop, "appstore-whats-new"))).toEqual(["ios"]);
    expect(storesOf(piece(drop, "appstore-promo"))).toEqual(["ios"]);
    expect(storesOf({ id: "appstore-description", channel: "appstore-description", moment: "submit", title: "The listing" })).toEqual(["ios"]);
    expect(storesOf(piece(drop, "step-submit"))).toEqual(["android", "ios"]);
    expect(storesOf(piece(drop, "discord-short"))).toEqual([]);
    expect(storesOf({ ...piece(drop, "discord-stores"), store: "ios" })).toEqual(["ios"]);
  });

  it("lets a store's pieces through once that store's walk is recorded, and only that store's", () => {
    const drop = clean();
    drop.phone = { android: WALK, ios: null };
    piece(drop, "play-whats-new").sent = SENT;
    piece(drop, "appstore-whats-new").sent = SENT;
    expect(walkFindings(drop, "play-whats-new")).toEqual([]);
    expect(walkFindings(drop, "appstore-whats-new").map((f) => f.says)).toEqual(["went to the App Store before a walk on an iPhone was recorded (docs/PHONE-WALK.md)"]);
    drop.phone.ios = { on: "2026-01-02", words: "fine on the iPhone" };
    piece(drop, "step-submit").sent = SENT;
    expect(run(drop).filter((f) => f.rule === "D3.5")).toEqual([]);
  });

  it("is shown above the store pieces in the kit, with the list it is walked by", () => {
    const drop = clean();
    const before = renderKit({ drop, findings: [], entries: NOTES, made: TODAY });
    expect(before).toContain('href="https://github.com/lifeistheosis/purifyapp/blob/main/docs/PHONE-WALK.md"');
    expect(before).toContain("Android not walked yet");
    expect(before.indexOf("Android not walked yet")).toBeLessThan(before.indexOf('id="t-play-whats-new"'));
    drop.phone = { android: WALK, ios: null };
    const after = renderKit({ drop, findings: [], entries: NOTES, made: TODAY });
    expect(after).toContain("Android walked 2026-01-02, build 7");
    expect(after).toContain("&ldquo;all yes&rdquo;");
    expect(renderMarkdown(drop)).toContain("- Android walked 2026-01-02, build 7: \"all yes\"");
    expect(renderMarkdown(drop)).toContain("[docs/PHONE-WALK.md](../../PHONE-WALK.md)");
    expect(renderStatus(drop, [])).toContain("phones: Android walked 2026-01-02, build 7, iPhone not walked yet");
  });
});

describe("the drop day", () => {
  const dayFindings = (drop: Drop) => run(drop).filter((f) => f.rule === "D3.4");

  it("says nothing while it is ahead, or once the announcement is out", () => {
    const ahead = clean();
    ahead.day = "2026-01-17";
    expect(dayFindings(ahead)).toEqual([]);
    const told = clean();
    told.day = "2026-01-05";
    piece(told, "discord-announcement").sent = SENT;
    expect(dayFindings(told)).toEqual([]);
  });

  it("is not timed at all when nobody says what day it is", () => {
    const behind = clean();
    behind.day = "2026-01-05";
    expect(checkDrop(behind, { entries: NOTES, email: EMAIL }).filter((f) => f.rule === "D3.4")).toEqual([]);
  });

  it("reads as no day at all when there is none, in the kit, the status and drop.md", () => {
    const drop = clean();
    expect(renderKit({ drop, findings: [], entries: NOTES, made: TODAY })).toContain("No drop day set");
    expect(renderStatus(drop, [], TODAY)).toContain("No drop day set.");
    expect(renderMarkdown(drop, TODAY)).toContain("No drop day set yet.");
    expect(writtenOn(renderMarkdown(drop, TODAY))).toBeUndefined();
  });

  it("is shown with what is due by when, and how many days are left", () => {
    const drop = clean();
    drop.day = "2026-01-17";
    drop.occasion = "The Feast of the Lamp";
    const kit = renderKit({ drop, findings: run(drop), entries: NOTES, made: TODAY });
    expect(kit).toContain("Drop day Sat 17 Jan 2026, 7 days to go");
    expect(kit).toContain("Sat 17 Jan 2026, The Feast of the Lamp");
    expect(kit).toContain("By Sat 10 Jan</span><span>2. With the store submissions");
    expect(kit).toContain("On Sat 17 Jan</span><span>3. The announcement");
    expect(renderStatus(drop, [], TODAY)).toContain("Drop day: Sat 17 Jan 2026 (The Feast of the Lamp), 7 days to go");
    const md = renderMarkdown(drop, TODAY);
    expect(md).toContain("The drop day is **Sat 17 Jan 2026** (The Feast of the Lamp). Written out on 2026-01-10: 7 days to go.");
    expect(md).toContain("- From Tue 20 Jan 2026: 5. A few days later");
    // The count is the page's own, as of the day it was written out, and the
    // test of drop.md reads that day back from the page.
    expect(writtenOn(md)).toBe(TODAY);
    expect(renderMarkdown(drop, writtenOn(md))).toBe(md);
  });
});

describe("a piece the owner sent ahead of its store", () => {
  const early = (drop: Drop, sent: Drop["pieces"][number]["sent"]) => {
    const p = piece(drop, "discord-stores");
    p.store = "ios";
    p.sent = sent;
    return run(drop).filter((f) => f.where.includes("discord-stores"));
  };

  it("is refused when nothing says it was his call", () => {
    expect(early(clean(), SENT).map((f) => `${f.level} ${f.rule}`)).toEqual(["error D3.1"]);
  });

  it("is kept, and still said, when the record carries his words and what it means", () => {
    const found = early(clean(), { ...SENT, by: "Claude", words: "send it now", early: "the apps do not have it yet" });
    expect(found.map((f) => `${f.level} ${f.rule}`)).toEqual(["warn D3.1"]);
    expect(found[0].says).toContain("the apps do not have it yet");
  });

  it("never excuses a send before the note is showing", () => {
    const drop = clean();
    drop.notes[0].state = "queued";
    const found = early(drop, { ...SENT, words: "send it now", early: "the apps do not have it yet" });
    expect(found.some((f) => f.level === "error" && f.rule === "D3.1")).toBe(true);
  });
});

describe("the release email", () => {
  it("warns, and refuses nothing, when it is still an older release's", () => {
    const found = run(clean(), { version: "9.0", points: [] });
    expect(found.map((f) => f.level)).toEqual(["warn"]);
    expect(found[0].rule).toBe("D2.4");
  });

  it("is not looked at when there is none to compare", () => {
    expect(run(clean(), null)).toEqual([]);
  });
});

describe("drafts", () => {
  it("never write over a piece somebody has written, sent or parked", () => {
    const drop = clean();
    piece(drop, "discord-short").text = "Mine.";
    delete piece(drop, "letter").text;
    piece(drop, "letter").waits = "the owner's own opening";
    delete piece(drop, "board").text;
    const { drop: again, added, filled } = fillDrafts(drop);
    expect(piece(again, "discord-short").text).toBe("Mine.");
    expect(piece(again, "letter").text).toBeUndefined();
    expect(added).toEqual([]);
    expect(filled).toEqual(["board"]);
  });

  it("set the whole note out from every line of every note covered", () => {
    const drop = clean();
    const note = wholeNote(drop, NOTES);
    for (const entry of NOTES) for (const item of entry.items) expect(note).toContain(typeof item === "string" ? item : item.text);
    expect(note).toContain("9.1 and 9.1.1 together.");
    // The plain lines lead, and fixes come first among the categories, as on the page.
    expect(note.indexOf("WHAT IS NEW")).toBeLessThan(note.indexOf("BUGS AND MAINTENANCE"));
    expect(note.indexOf("BUGS AND MAINTENANCE")).toBeLessThan(note.indexOf("LIBRARY EXPERIENCE"));
  });

  it("join a list the way a sentence does", () => {
    expect(listOf(["1.5"])).toBe("1.5");
    expect(listOf(["1.5", "1.5.1"])).toBe("1.5 and 1.5.1");
    expect(listOf(["1.5", "1.5.1", "1.5.2"])).toBe("1.5, 1.5.1 and 1.5.2");
  });
});

describe("a drop written out", () => {
  const drop = clean();
  const page = renderKit({ drop, findings: run(drop), entries: NOTES, made: "2026-01-01" });

  it("is a page for an artifact: a title, its own style, and no document skeleton", () => {
    expect(page.startsWith("<title>Purify Drop Kit</title>")).toBe(true);
    expect(page).not.toMatch(/<!doctype|<html[\s>]|<head[\s>]|<body[\s>]/i);
    // Every colour is a token that both themes define.
    expect(page).toContain(':root[data-theme="light"]');
    expect(page).toContain("prefers-color-scheme:light");
    expect(page).not.toContain(EM_DASH);
  });

  it("carries every pasted piece once, with a button that copies it", () => {
    for (const p of drop.pieces.filter((x) => CHANNELS[x.channel].paste)) {
      expect(page, p.id).toContain(`id="t-${p.id}"`);
      expect(page, p.id).toContain(`data-copy="t-${p.id}"`);
    }
    // Words are escaped: a piece may hold anything a person can type.
    const sharp = clean();
    piece(sharp, "discord-short").text = "<script>alert(1)</script> & more";
    const out = renderKit({ drop: sharp, findings: [], entries: NOTES, made: "x" });
    expect(out).toContain("&lt;script&gt;alert(1)&lt;/script&gt; &amp; more");
    expect(out).not.toContain("<script>alert(1)");
  });

  it("says what the check found, and counts what is left", () => {
    const broken = clean();
    piece(broken, "discord-short").text += " Come and see!";
    const out = renderKit({ drop: broken, findings: run(broken), entries: NOTES, made: "x" });
    expect(out).toContain("1 refused by the check");
    expect(out).toContain("What the check found");
    expect(page).toContain("The check passes");
    const counts = tally(drop);
    expect(counts.sent + counts.waits + counts.ready + counts.empty).toBe(drop.pieces.length);
  });

  it("gives a text file for each pasted piece, numbered by its moment", () => {
    const files = pasteFiles(drop, NOTES);
    expect(files.map((f) => f.file)).toContain("2-submit--play-whats-new.txt");
    expect(files.find((f) => f.file.endsWith("--push.txt"))?.text).toBe(`${pasted(piece(drop, "push"))}\n`);
    expect(files.find((f) => f.file.endsWith("--notes-all.txt"))?.text).toContain("The door opens.");
  });

  it("reads the same twice, so a diff of drop.md is a diff of the drop", () => {
    expect(renderMarkdown(drop)).toBe(renderMarkdown(clean()));
    expect(renderMarkdown(drop)).toContain("### Discord announcement");
    expect(renderMarkdown(drop)).not.toContain(EM_DASH);
  });
});

describe("the small things", () => {
  it("counts characters as a person does", () => {
    // One flame and one letter. A count of UTF-16 units would say three.
    expect(length("🔥a")).toBe(2);
    expect(length("abc")).toBe(3);
  });

  it("knows a patch's release, and where a piece stands", () => {
    expect(releaseOf("1.5.2")).toBe("1.5");
    expect(releaseOf("1.5")).toBe("1.5");
    const drop = clean();
    expect(pieceState(piece(drop, "cards"))).toBe("waits");
    expect(pieceState(piece(drop, "notes-all"))).toBe("ready");
    expect(pieceState({ ...piece(drop, "push"), text: "" })).toBe("empty");
    expect(pieceState({ ...piece(drop, "push"), sent: SENT })).toBe("sent");
  });
});
