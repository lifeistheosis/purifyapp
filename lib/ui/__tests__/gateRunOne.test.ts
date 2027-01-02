import fs from "node:fs";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { aPost, aReply, en, uuid } from "@/lib/community/__tests__/drawn";
import { community, freshServer, mine, nothing, server } from "@/lib/community/__tests__/screen";
import { closePage, control, here, hidden, shows, tap, write, type El } from "@/lib/community/__tests__/standIn";
import { discInitial } from "@/lib/community/discInitial";
import { postHref } from "@/lib/community/postAddress";

/**
 * The pre-build gate's first run (docs/1.9-build/notes/gate-run-1.md,
 * 2026-11-11), the part of its list that fell to the Themes chat, with the
 * fresh-eyes looks beside it (docs/1.9-build/notes/fresh-eyes.md, M5 and L5).
 * The owner's word the gate comes from (CLAUDE.md, "No test build reaches him
 * until it passes the pre-build gate"): "ensure our next build doesn't have
 * any similar issues or any other issues of this nature."
 *
 * The walk on the export is what measures a screen
 * (scripts/guardrail-walk.mjs). This holds each mend in the code, so the next
 * edit to one of these files cannot put its finding back before a walk is
 * run: every case here fails on the code the gate walked.
 *
 * What would go wrong if this broke: a button a finger cannot find (two
 * downloads 22px tall, thirty fasting marks 29px tall, a tab 18px wide); a
 * line of words too faint to read on Light (2.31:1 and 2.05:1); a play mark
 * that keeps to the right in Arabic; a reader's disc drawn empty; or the walk
 * failing on a star a reader typed in their own post.
 */

const ROOT = process.cwd();
const read = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8").replace(/\r\n/g, "\n");
/** The code without its comments, so a note is not read as the page. */
const code = (rel: string) =>
  read(rel)
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, "")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/(^|[^:])\/\/.*$/gm, "$1");
/** The class of the first element whose opening tag holds `mark`. */
function classNear(src: string, mark: string): string {
  const at = src.indexOf(mark);
  expect(at, mark).toBeGreaterThan(-1);
  const from = src.lastIndexOf("<", at);
  const tag = src.slice(from, src.indexOf(">\n", at) + 1 || undefined);
  const cls = tag.match(/className=(?:"([^"]*)"|\{`([^`]*)`\}|\{([^}]*)\})/);
  expect(cls, `${mark}: no class`).not.toBeNull();
  return cls![1] ?? cls![2] ?? cls![3] ?? "";
}

/** What the house's pieces and Community's own sheet say of a height: the classes it is for, and how tall in px. */
const PIECES = [...`${read("app/pieces.css")}${read("components/community/feed/feed.css")}`.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/([^{}]+)\{([^{}]*)\}/g)].flatMap(([, selectors, rule]) => {
  const tall = [...rule.matchAll(/(?<![\w-])(?:min-)?height:\s*(\d+)px/g)].map((m) => Number(m[1]));
  const plain = selectors.split(",").map((one) => one.trim()).filter((one) => /^(?:\.[\w-]+)+$/.test(one));
  return tall.length ? plain.map((one) => ({ of: one.slice(1).split("."), tall: Math.max(...tall) })) : [];
});
/** How tall a control is to a finger at the least: the reach the house's helper gives it, a height written on it, or its piece's. */
function reach(el: El): number {
  const cls = (el.getAttribute("class") ?? "").split(/\s+/);
  // A post's own link lies over the whole of its card.
  if (cls.includes("hit-44") || (cls.includes("absolute") && cls.includes("inset-0"))) return 44;
  for (const c of cls) {
    const at = /^(?:min-h|h|size)-(?:\[(\d+)px\]|(\d+))$/.exec(c);
    if (at) return at[1] ? Number(at[1]) : Number(at[2]) * 4;
  }
  // The rule for the most of its classes has the last word: a small quiet button is a quiet button, and smaller.
  const own = PIECES.filter((p) => p.of.every((c) => cls.includes(c))).sort((a, b) => a.of.length - b.of.length);
  return own.at(-1)?.tall ?? 0;
}
/** What a finger meets on the page that is under 44px and does not say why (data-mock-why). */
const small = (): string[] =>
  here.doc
    .querySelectorAll('button, a, input, textarea, [role="button"]')
    .filter((c) => !hidden(c) && !c.matches(".hidden") && reach(c) < 44 && !(c.getAttribute("data-mock-allow")?.includes("target") && c.getAttribute("data-mock-why")))
    .map((c) => `${c.getAttribute("aria-label") ?? shows(c)}: ${c.getAttribute("class")}`);

describe("a finger's 44px", () => {
  it("the export page's two downloads keep their own height on a phone", () => {
    const src = code("components/account/ExportLibrary.tsx");
    const buttons = [...src.matchAll(/className="(ui-(?:full|quiet) [^"]*)"/g)].map((m) => m[1]);
    expect(buttons).toHaveLength(2);
    // Shared down a column (flex-1 in flex-col) a button gave up its height: 22 and 24px.
    for (const cls of buttons) {
      expect(cls).toContain("sm:flex-1");
      expect(` ${cls} `).not.toContain(" flex-1 ");
    }
    expect(src).toContain('className="mt-7 flex flex-col gap-3 sm:flex-row"');
  });

  it("the fasting marks reach 44px without growing: Kept, In part and Broke on every day", () => {
    // Redrawn for build 95 (note 3): the three marks are one switch, the house's carved track, whose
    // choices each lean on the same helper. The page draws that switch and no button of its own for a mark.
    const src = code("components/fasting/FastingTrackerClient.tsx");
    const control = src.slice(src.indexOf("function MarkSwitch"), src.indexOf("export function FastingTrackerClient"));
    expect(control).toMatch(/return <Track value=\{value \?\? null\}/);
    expect(control).not.toMatch(/<button\b/);
    const track = code("components/settings/LitPanel.tsx");
    expect(track.slice(track.indexOf("export function Track"))).toMatch(/className=\{cn\("ui-choice"[\s\S]{0,400}role="radio"/);
    // The helper they lean on is still the house's.
    expect(read("app/globals.css")).toMatch(/\.hit-44::after \{[^}]*min-width: 44px;[^}]*min-height: 44px;/);
  });

  describe("Community, in the feed and on a post's own page (2.1: each was held by its place in the one old file)", () => {
    beforeEach(freshServer);
    afterEach(closePage);

    const SAID = aPost({ title: "A title", reply_count: 3, body: "To @another.reader, and https://purifyapp.net/saints", author_staff: true });
    const SHARED = aPost({ id: uuid(2), kind: "scripture", body: null, quote_text: "A line.", quote_source: "John 3:16", quote_href: "/bible/john/3" });
    const FEAST = aPost({ id: uuid(3), category: "feast", pinned_at: "2026-10-02T00:00:00Z", title: "Today is the feast of a saint", feast_slug: "a-saint", author_name: "Purify" });
    const NOTICE = aPost({ id: uuid(4), pinned_at: "2026-10-01T00:00:00Z", title: "News", author_name: "Purify" });
    const everything = () => {
      server.posts = [FEAST, NOTICE, SAID, SHARED, aPost({ id: uuid(5), removed_by_author: true }), aPost({ id: uuid(6), body: "x".repeat(600), author_mark: "plus" })];
      server.mine = mine({ postIds: [SAID.id], replyIds: [uuid(102)], moderator: true, owner: true });
      server.replies = { [SAID.id]: [aReply({ body: "To @the.reader." }), aReply({ id: uuid(102) }), aReply({ id: uuid(103), removed_by_author: true })] };
    };
    const menuOf = (within: string) => tap(here.doc.querySelector(`${within} [aria-haspopup="menu"]`));
    const STATES: [where: string, open: () => Promise<unknown>][] = [
      ["the feed, with a post of each kind", () => (everything(), community())],
      ["a post's ···", async () => (everything(), await community(), await menuOf("article[data-post]"))],
      ["a post's page, with its thread", () => (everything(), community(postHref(SAID.id)))],
      ["a reply's ···", async () => (everything(), await community(postHref(SAID.id)), await menuOf("[data-reply]"))],
      ["the day's thread, its saint at the head", () => (everything(), community(postHref(FEAST.id)))],
      ["a reply that did not go", async () => {
        everything();
        server.says[`POST /api/community/posts/${SAID.id}/replies`] = nothing;
        await community(postHref(SAID.id));
        await write(here.doc.querySelector(".reply-field"), "An answer.");
        await tap(here.doc.querySelector(".reply-send"));
        expect(control(en["community.discard"])).toBeDefined();
      }],
      ["a thread that could not be read", async () => {
        everything();
        server.says[`GET /api/community/posts/${SAID.id}/replies`] = nothing;
        await community(postHref(SAID.id));
        expect(control(en["community.tryAgain"])).toBeDefined();
      }],
      ["the feed, signed out", async () => {
        everything();
        server.signedIn = false;
        await community();
        expect(control(en["community.signIn"])?.getAttribute("href")).toBe("/signin?next=/community");
      }],
      ["a post's page, signed out", async () => (everything(), (server.signedIn = false), await community(postHref(SAID.id)))],
      ["the feed that could not be read", async () => {
        server.says["GET /api/community/posts?"] = nothing;
        await community();
        expect(control(en["community.tryAgain"])).toBeDefined();
      }],
      ["a post that is not there any more", () => community(postHref(uuid(50)))],
      ["a parish group's thread", () => (everything(), community(`/community/#group-${uuid(7)}`))],
    ];
    it.each(STATES)("%s: everything a finger meets is 44px tall, or says why it is not", async (_, open) => {
      await open();
      expect(small()).toEqual([]);
    });

    it("a name in a line stays under 44px by name, with its reason and the 44px ways to the profile beside it", async () => {
      everything();
      server.mine = mine();
      await community(postHref(SAID.id));
      const names = here.doc.querySelectorAll('[data-mock-allow="target"]').filter((b) => !hidden(b) && b.matches(".inline-flex"));
      // The post's own, and the two replies'.
      expect(names).toHaveLength(3);
      for (const name of names) {
        expect(name.getAttribute("data-mock-why")).toMatch(/the picture beside it is the 44px way to the profile/);
        const of = name.closest("[data-reply]") ?? here.doc.querySelector("[data-post-page] article")!;
        expect(of.querySelector('button[aria-hidden="true"]')?.getAttribute("class")).toMatch(/\bhit-44\b/);
        await tap(of.querySelector('[aria-haspopup="menu"]'));
        expect(control(en["community.viewProfile"])).toBeDefined();
        await tap(here.doc.body);
      }
    });
  });

  it("Prayers: Chants and the four quiet links are 44px to a finger", () => {
    const src = code("components/prayers/PrayersTodayClient.tsx");
    expect(src).toContain('const TALL = "inline-flex min-h-11 items-center";');
    // Below a computer's width; Today on a computer leaves it out (2.1, designs-2, as drawn and given his yes).
    expect(src).toContain('<Link href="/chants" className={cn(`mt-6 inline-flex min-h-11 min-w-11 items-center ${QUIET_LINK}`, wide && "lg:hidden")}>');
    for (const href of ["/prayers/learning/jesus-prayer", "/bible/psalms/1", "/saints", "/prayers/learning"]) {
      expect(src, href).toContain(`<Link href="${href}" className={\`\${TALL} \${QUIET_LINK}\`}>`);
    }
    // None left as a bare line of 20px.
    expect(src).not.toMatch(/className=\{QUIET_LINK\}/);
  });
});

describe("words a reader can read", () => {
  /** Whether a class wears a share the house keeps for marks, not for words (app/globals.css, "Faint text on every palette"). */
  const tooFaint = (cls: string) => /(?:^|\s)text-paper\/(?:35|40)(?:\s|$)/.test(cls);

  it("the lines the gate found at 2.31:1 and 2.05:1 wear a share each palette draws at its own safe strength", () => {
    const lines: [file: string, mark: string][] = [
      ["components/fasting/FastingTrackerClient.tsx", 'style={{ animationDelay: "340ms" }}'],
      ["components/start/StartHere.tsx", "w-8 shrink-0 text-center font-heading text-title"],
      ["components/start/liturgy/GuideSteps.tsx", "w-4 shrink-0 text-end font-semibold tabular-nums"],
      ["components/start/liturgy/GuideSheets.tsx", "w-5 shrink-0 text-end font-sans text-caption"],
      ["components/account/ExportLibrary.tsx", '{t("ui.gathering")}'],
    ];
    for (const [file, mark] of lines) {
      const cls = classNear(code(file), mark);
      expect(tooFaint(cls), `${file}: ${cls}`).toBe(false);
      expect(cls, file).toMatch(/(?:^|\s)(?:text-quiet|text-paper\/(?:45|50))(?:\s|$)/);
    }
    // Community's house rules, beside the feed and under it: the house's caption, in the quiet, which every look draws at
    // its own safe strength (./faintText.test.ts).
    for (const file of ["components/community/CommunityClient.tsx", "components/community/feed/TalkTogether.tsx"]) {
      const cls = /<p className="([^"]*)">\s*\{t\("community\.houseRules"\)\}/.exec(code(file))?.[1] ?? "";
      expect(cls.split(" "), file).toContain("ui-caption");
      expect(cls, file).not.toMatch(/\btext-(?:paper|ink|soft)\b/);
    }
    expect(read("app/pieces.css")).toMatch(/\.ui-caption \{[^}]*color: var\(--quiet\);/);
  });

  it("the chant's closed tabs are the quiet, in every look", () => {
    const css = read("app/globals.css");
    // They are the one choice, whose parts are the quiet until one is chosen.
    expect(read("app/pieces.css")).toMatch(/\.ui-choice > li > \* \{[^}]*color: var\(--quiet\);/);
    expect(css).not.toMatch(/\.chant-doors > button \{[^}]*\bcolor:/);
  });
});

describe("a fasting mark that is on", () => {
  it("wears no tone of its own: lit as the house's switch lights a choice, and a word that can be read", () => {
    // Walked with marks on, which a walk at rest cannot see: Broke's word (the red at 80 percent) was
    // 2.3:1 on Dark, and Kept's green on Light 4.25:1 over its own fill. Kept was a fixed emerald before that.
    // Redrawn for build 95 (note 3), a mark that is on is the switch's raised plate, the same for Kept, In
    // part and Broke: none is green and none is red, so none reads as a verdict, and none can fall short of
    // its ground on a palette. A recent day says it is marked in the page's own ink: its ring filled with the
    // ink at a share, the same for all three (2.1, round 12, 16: the days are marks).
    const src = code("components/fasting/FastingTrackerClient.tsx");
    expect(src).not.toMatch(/\b(?:text|bg|border|ring)-(?:emerald|crimson|sage|gold)/);
    expect(src).toContain('m ? "bg-line" : "ring-1 ring-line",');
    // The calendar's own mark for the day is its own tone, never alone: beside the day's name (fastMeta.tsx).
    expect(src).toContain("const { Icon, rgb } = FAST_META[kind];");
  });

  it("moves nothing when it changes: the two summary lines keep the taller line's height", () => {
    const src = code("components/fasting/FastingTrackerClient.tsx");
    // Both wordings stand in one grid cell and one is seen, so a line never changes height under the finger (it moved the marks 19px).
    expect(src.match(/<span className="grid min-w-0 flex-1 font-sans text-detail leading-snug text-quiet">/g)).toHaveLength(2);
    expect(src.match(/className=\{`col-start-1 row-start-1 \$\{/g)).toHaveLength(4);
    expect(src).not.toMatch(/\{streak === 0\s*\?\s*t\("fasting\.streakNone"\)/);
    // With nothing kept the second line keeps its room and is not seen: it is never taken out of the page.
    expect(src).toMatch(/<p aria-hidden=\{keptInAll === 0\} className=\{cn\("flex items-baseline gap-3 py-3", keptInAll === 0 && "invisible"\)\}>/);
    // A recent day opens under the marks, one at a time (2.1, round 12, 16): another day chosen changes the
    // open day in place, so no mark moves under a finger. Until 2.1 each row's switch opened under it, on its own.
    expect(src).toContain("const [openDay, setOpenDay] = useState<string | null>(null);");
    expect(src).toMatch(/if \(openDay && openDay !== key\) \{\s*setShownDay\(key\);\s*setOpenDay\(key\);\s*return;\s*\}/);
  });
});

describe("a play mark in Arabic", () => {
  it("is drawn centred on its own box in Chants and in the player, with no nudge to a side", () => {
    // As Prayers' own were (lib/prayers/__tests__/prayersMirror.test.ts): a play mark points right in every
    // language, so it is not turned, and a nudge to the right stayed on the right.
    const marks: [file: string, play: RegExp][] = [
      ["components/chants/ChantsHome.tsx", /<Play size=\{26\} centered \/>/],
      ["components/chants/ChantPlay.tsx", /<Play size=\{20\} centered \/>/],
      ["components/player/Transport.tsx", /<Play size=\{28\} centered \/>/],
    ];
    for (const [file, play] of marks) {
      const src = code(file);
      expect(src, file).toMatch(play);
      expect(src, file).not.toMatch(/translate-x-\[\d+px\]/);
    }
    // The player's triangle is the house's, not a second drawing of it.
    expect(code("components/player/Transport.tsx")).not.toContain('d="M7 4.5v15l12.5-7.5L7 4.5z"');
    expect(read("components/ui/icons/Play.tsx")).toContain('centered ? "M7.83 4.5v15l12.5-7.5L7.83 4.5z" : "M7 4.5v15l12.5-7.5L7 4.5z"');
  });
});

describe("no empty round frame", () => {
  it("a reader's disc always holds a letter where it has no picture", () => {
    expect(discInitial("maria")).toBe("M");
    expect(discInitial("Иван")).toBe("И");
    // A name that begins with a space drew nothing, an empty disc.
    expect(discInitial("  anna")).toBe("A");
    // A name that begins with an emoji drew the first half of it, a broken mark.
    expect(discInitial("\u{2728}Sophia\u{2728}")).toBe("S");
    expect(discInitial("\u{1F54A}\u{FE0F} dove")).toBe("D");
    expect(discInitial("7th hour")).toBe("7");
    // A script with no capitals keeps its letter.
    expect(discInitial("გიორგი")).toBe("გ");
    // No letter at all, or no name: a reader.
    expect(discInitial("\u{2728}\u{2728}")).toBe("R");
    expect(discInitial("")).toBe("R");
    expect(discInitial(null)).toBe("R");
    // One whole character, whatever its capital is.
    expect(Array.from(discInitial("ßen"))).toHaveLength(1);
  });

  it("the disc draws that letter, and says on itself that it is never empty", () => {
    const src = code("components/community/CommunityAvatar.tsx");
    expect(src).toContain("{discInitial(name)}");
    expect(src).not.toContain("name[0]");
    expect(src).toMatch(/data-community-avatar=""\s*data-mock-allow="picture"\s*data-mock-why="a reader's face: their picture, or the first letter of their name where they have none, never empty"/);
  });

});

describe("a reader's own words", () => {
  beforeEach(freshServer);
  afterEach(closePage);

  // A star and a long dash, which the app never writes and a reader may, in each place a reader's words can stand.
  const own = (what: string) => `${what} \u{2728} \u2014`;
  const TYPED = /[\u2014\u2728]/;
  const writer = { author_name: own("A reader") };
  const shownBy = (e: El) => e.childNodes.some((c) => c.nodeType === 3 && TYPED.test(c.textContent));
  /** The places that show a reader's words and do not say on themselves that they are a reader's. */
  const unnamed = () =>
    here.doc
      .querySelectorAll("*")
      .filter((e) => e.tagName !== "TEXTAREA" && shownBy(e) && !e.closest('[data-mock-allow="sparkle emdash"][data-mock-why="a reader\'s own words"]'))
      .map((e) => `<${e.tagName.toLowerCase()} class="${e.getAttribute("class") ?? ""}">${e.textContent}`);
  const open = async (address: string) => {
    server.posts = [
      aPost({ ...writer, title: own("A title"), body: own("A few words."), reply_count: 1 }),
      aPost({ ...writer, id: uuid(2), body: own("A few words, with no title.") }),
      aPost({ ...writer, id: uuid(3), kind: "scripture", quote_text: "A line.", quote_source: "John 3:16", body: own("A few words about it.") }),
      aPost({ ...writer, id: uuid(4), title: own("News"), pinned_at: "2026-10-01T00:00:00Z" }),
    ];
    server.replies = { [uuid(1)]: [aReply({ ...writer, body: own("An answer.") })] };
    await community(address);
  };

  it("are named where the feed draws them, so a star or a long dash a reader typed is not read as the app's", async () => {
    await open("/community/");
    // A name, a title and words for each of the cards, and the announcement's row.
    expect(here.doc.querySelectorAll("*").filter(shownBy).length).toBeGreaterThanOrEqual(8);
    expect(unnamed()).toEqual([]);
  });

  it("are named on a post's own page as well: its heading, its thread and a reply on its way", async () => {
    await open(postHref(uuid(1)));
    const titled = unnamed();
    await closePage();
    // With no title, its heading is its writer's name.
    await open(postHref(uuid(2)));
    const plain = unnamed();
    await closePage();
    server.name = own("The reader");
    server.says[`POST /api/community/posts/${uuid(1)}/replies`] = nothing;
    await open(postHref(uuid(1)));
    await write(here.doc.querySelector(".reply-field"), own("My answer."));
    await tap(here.doc.querySelector(".reply-send"));
    expect(here.doc.querySelectorAll("[data-pending]")).toHaveLength(1);
    expect({ titled, plain, sent: unnamed() }).toEqual({ titled: [], plain: [], sent: [] });
  });

  it("are never copied into a label, which the check takes for the app's own whatever it says", async () => {
    await open("/community/");
    const labels = here.doc.querySelectorAll("[aria-label], [title], [alt], [placeholder]").flatMap((e) => ["aria-label", "title", "alt", "placeholder"].map((a) => e.getAttribute(a) ?? ""));
    expect(labels.filter((l) => TYPED.test(l))).toEqual([]);
  });

  it("have the same leave in the code's own test", () => {
    expect(read("lib/ui/__tests__/noSparkle.test.ts")).toContain("lib/community/symbols.ts");
  });
});
