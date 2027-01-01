/**
 * The first draft of every piece a drop has, written from its points.
 *
 * A release's story is told once, in the drop's points. This file turns them
 * into the same pieces every time, so that no release goes out with a store
 * text and no Discord post, or a card set and no caption: the list below is
 * the list. `node scripts/drop.mjs draft` adds whatever piece a drop lacks and
 * fills whatever has no words.
 *
 * A DRAFT IS NEVER THE LAST WORD. A piece somebody has written is never
 * overwritten: drafts fill blanks and nothing else. They are plain on purpose,
 * the points set out in each place's own shape, for a person to tune.
 *
 * Pure: no file is read here.
 */

import type { Entry } from "@/lib/whatsNew/entries";
import { UPDATE_CATEGORIES, boardOf, itemLine } from "@/lib/whatsNew/updateHierarchy";

import { CHANNELS, MOMENTS, hasOwnWords, length, type Drop, type Piece, type Point } from "./kit";

const bullets = (lines: string[]) => lines.map((line) => `• ${line}`).join("\n");

/** "1.5, 1.5.1 and 1.5.2" */
export function listOf(words: string[]): string {
  if (words.length < 2) return words.join("");
  return `${words.slice(0, -1).join(", ")} and ${words[words.length - 1]}`;
}

/**
 * A point as Discord and the Community post write it: its mark, its name and
 * its line, with no ** bold. Discord would draw it, and the owner's rule
 * (2026-10-17) is that our posts carry none; Community shows the asterisks.
 */
const marked = (pt: Point) => `${pt.emoji} ${pt.name}. ${pt.text}`;

/**
 * Every line of every note the drop covers, as one note: the plain lines
 * first, then the six categories in the order the What's New page uses.
 * Written out fresh each time, so it cannot fall behind the notes.
 */
export function wholeNote(drop: Drop, entries: Pick<Entry, "version" | "items">[]): string {
  const plain: string[] = [];
  const filed = new Map<string, string[]>();
  for (const version of drop.covers) {
    for (const item of entries.find((e) => e.version === version)?.items ?? []) {
      if (typeof item === "string" || !item.category) plain.push(itemLine(item));
      else filed.set(item.category, [...(filed.get(item.category) ?? []), itemLine(item)]);
    }
  }
  const blocks = [
    `Purify ${drop.release}: everything in it\n${drop.covers.length > 1 ? `${listOf(drop.covers)} together.` : drop.name}`,
  ];
  if (plain.length) blocks.push(`WHAT IS NEW\n${bullets(plain)}`);
  for (const category of UPDATE_CATEGORIES) {
    const lines = filed.get(category.id);
    if (lines?.length) blocks.push(`${category.emoji} ${category.label.toUpperCase()}\n${bullets(lines)}`);
  }
  blocks.push(drop.closing);
  return blocks.join("\n\n");
}

/** As many lines as fit under a limit, between a head and a foot that always stay. */
function fitted(head: string, lines: string[], foot: string, limit: number): string {
  const kept: string[] = [];
  for (const line of lines) {
    const next = [head, bullets([...kept, line]), foot].join("\n\n");
    if (length(next) > limit) break;
    kept.push(line);
  }
  return [head, bullets(kept), foot].join("\n\n");
}

/** The mark a point goes by, from the page it opens, so that nobody picks one twice over. */
const PLACE_MARK: Readonly<Record<string, string>> = {
  bible: "\u{1F4D6}",
  calendar: "\u{1F5D3}\uFE0F",
  chants: "\u{1F3B6}",
  community: "\u{1F4AC}",
  history: "\u{1F4DC}",
  parishes: "\u26EA",
  prayers: "\u{1F64F}",
  saints: "\u{1F56F}\uFE0F",
  settings: "\u2699\uFE0F",
  shop: "\u{1F6D2}",
  theology: "\u2626\uFE0F",
};

/**
 * A drop's points and its smaller things, drafted from its release's note (from 2.1, docs/HERALD.md): what is new is a
 * point each, what joined the library is one, and what is better stands where there is room. So a post, a store's text
 * and the letter say what the note says, and nobody writes the update a second time. A note from before that form
 * gives none.
 */
export function pointsFrom(entry: Pick<Entry, "version" | "items">): Pick<Drop, "points" | "also"> {
  const board = boardOf(entry.items);
  if (!board) return { points: [], also: [] };
  const from = (has: string) => ({ version: entry.version, has });
  const points: Point[] = board.fresh.map((row) => ({
    id: (row.title ?? "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
    emoji: PLACE_MARK[row.href?.split("/")[1] ?? ""] ?? "\u{1F514}",
    name: row.title ?? "",
    text: row.text,
    short: row.title ?? "",
    from: [from(itemLine(row))],
    email: true,
  }));
  if (board.library.length) {
    const counted = board.library.filter((r) => /^\d+ new$/.test(r.text)).map((r) => `${r.text} in ${r.title}`);
    const named = board.library.filter((r) => !/^\d+ new$/.test(r.text)).map((r) => r.title ?? "");
    points.push({
      id: "library",
      emoji: PLACE_MARK.saints,
      name: "New in the library",
      text: `${[listOf(counted), listOf(named)].filter(Boolean).join(", with ")}.`,
      short: counted[0] ?? named[0],
      from: board.library.map((r) => from(itemLine(r))),
      email: true,
    });
  }
  return { points, also: board.better.map(({ text }) => ({ text, from: from(text) })) };
}

/** Every piece a drop has, drafted from its points, in the order it goes out. */
export function standardPieces(drop: Drop): Piece[] {
  const R = drop.release;
  const everywhere = drop.points.filter((p) => p.needs !== "apps");
  const inApps = drop.points.filter((p) => p.needs === "apps");
  const { android, ios } = drop.builds;
  const tags = drop.hashtags.slice(0, 5).join(" ");
  const first = (n: number) => drop.points.slice(0, n);

  const notes: Piece[] = drop.covers.map((version) => ({
    id: `note-${version}`,
    channel: "note",
    moment: "ready",
    title: `The ${version} note`,
    who: "owner",
    text: "It opens by itself on the day. Until you accept it there is no release email.",
  }));

  const pieces: Piece[] = [
    ...notes,
    {
      id: "step-pull-notes",
      channel: "step",
      moment: "ready",
      title: "Notes into the apps",
      who: "us",
      text: "We copy the accepted notes into the apps, so the next build carries them.",
    },
    {
      id: "notes-all",
      channel: "notes-all",
      moment: "ready",
      title: "The whole note",
    },
    {
      id: "play-whats-new",
      channel: "play",
      moment: "submit",
      title: "Google Play text",
      text: fitted(`Purify ${R}: ${drop.name}.`, drop.points.map((p) => p.short), drop.closing, CHANNELS.play.limit ?? 500),
    },
    {
      id: "appstore-whats-new",
      channel: "appstore",
      moment: "submit",
      title: "App Store text",
      text: [
        `Purify ${R}: ${drop.name}.`,
        drop.line,
        ...drop.points.map((p) => `${p.name.toUpperCase()}\n${p.text}`),
        ...(drop.also.length ? [`ALSO\n${bullets(drop.also.map((a) => a.text))}`] : []),
        drop.closing,
      ].join("\n\n"),
    },
    {
      id: "appstore-promo",
      channel: "appstore-promo",
      moment: "submit",
      title: "App Store promo text",
      text: drop.line,
      note: "It can be changed at any time without a new review.",
    },
    {
      id: "step-submit",
      channel: "step",
      moment: "submit",
      title: "Submit for review",
      who: "owner",
      // It hands a build to each store, so each waits for its own phone walk (D3.5).
      stores: ["android", "ios"],
      text: `Android build ${android.build} in Play Console and iOS build ${ios.build} in App Store Connect, each after its walk on a real phone.`,
    },
    {
      id: "board",
      channel: "board",
      moment: "web",
      title: "Board message in the bell",
      subject: `${R} is here`,
      text: [...first(4).map((p) => `${p.name}: ${p.short.charAt(0).toLowerCase()}${p.short.slice(1)}.`), `Update the app once your store has ${R}.`].join("\n"),
      // Only the apps before 2.0 draw this message, over the note they were built with, so it never points at a note below.
      note: "The first line is the headline and the rest is the body.",
    },
    {
      id: "discord-announcement",
      channel: "discord",
      moment: "web",
      title: "Discord announcement",
      text: [
        `Purify ${R} is here 🕯️`,
        drop.line,
        everywhere.map((p) => marked(p)).join("\n"),
        drop.closing,
        `Read the whole note: ${drop.links.whatsNew}`,
        [`The iPhone, iPad and Android apps get ${R} once the stores approve the new builds. We will say so here when they do.`, ...inApps.map((p) => marked(p))].join("\n"),
      ].join("\n\n"),
    },
    {
      id: "discord-short",
      channel: "discord",
      moment: "web",
      title: "Discord short post",
      where: "Discord, #general or a ping",
      text: `Purify ${R} is live on the web: ${listOf(first(4).map((p) => p.short.charAt(0).toLowerCase() + p.short.slice(1)))}. The apps follow once the stores approve. ${drop.links.whatsNew}`,
    },
    {
      id: "community-post",
      channel: "community",
      moment: "web",
      title: "Community post",
      subject: `Purify ${R} is here`,
      // One short line a point, easy to the eyes (his word, 2026-12-08: "the community post is too cluttered
      // with text. simplify it and make it easy to the eyes"); the whole of each point is a tap away in the note.
      text: [
        drop.points.map((p) => `${p.emoji} ${p.short}`).join("\n"),
        drop.closing,
        `The whole note: ${drop.links.whatsNew}`,
        "Tell us what you find. We read everything.",
      ].join("\n\n"),
    },
    {
      id: "step-update-prompt",
      channel: "step",
      moment: "stores",
      title: "Update prompt",
      who: "us",
      text: `On each store's day, once it serves ${drop.version}, we tell older apps to update, on your word.`,
    },
    {
      id: "discord-stores",
      channel: "discord",
      moment: "stores",
      title: "Discord store post",
      text: [
        `Purify ${R} is in the App Store and on Google Play 📱`,
        `Update Purify to get it inside the app:\n${bullets(first(4).map((p) => p.short))}`,
        ...(inApps.length ? [inApps.map((p) => marked(p)).join("\n")] : []),
        `App Store: ${drop.links.appStore}\nGoogle Play: ${drop.links.play}`,
      ].join("\n\n"),
      note: "If one store approves first, post for that store alone and name it.",
    },
    {
      id: "email-release",
      channel: "email",
      moment: "stores",
      title: "Release email",
      note: "Send it in place of that week's Sunday email.",
    },
    {
      id: "letter",
      channel: "letter",
      moment: "stores",
      title: "Personal letter",
      subject: `Purify ${R} is out`,
      text: [
        "[Name],",
        `Purify ${R} is out, on purifyapp.net and in the stores. ${drop.line}`,
        `What is new, briefly:\n${first(4).map((p) => `- ${p.name}. ${p.text}`).join("\n")}`,
        drop.closing,
        "If anything in Purify is wrong, or could serve you better, tell us. We read everything.",
        "Edgar, the Purify Team\npurifyapp.net",
      ].join("\n\n"),
    },
    {
      id: "cards",
      channel: "cards",
      moment: "stores",
      title: "Release cards",
      waits: "the card set",
    },
    {
      id: "instagram-caption",
      channel: "instagram",
      moment: "stores",
      title: "Instagram caption",
      text: `Purify ${R} is here. ${first(4).map((p) => `${p.name}.`).join(" ")} ${drop.closing} Find Purify: Orthodox Hub on the App Store and on Google Play. ${tags}`.trim(),
    },
    {
      id: "tiktok-caption",
      channel: "tiktok",
      moment: "stores",
      title: "TikTok caption",
      text: `Purify ${R} is here: ${listOf(first(3).map((p) => p.short.charAt(0).toLowerCase() + p.short.slice(1)))}. Find Purify: Orthodox Hub. ${tags}`.trim(),
    },
    {
      id: "push",
      channel: "push",
      moment: "after",
      title: "Notification",
      subject: "A word from Purify",
      text: "There is something new to read.",
      note: "Send yourself one first: it opens What's new.",
    },
    {
      id: "discord-try",
      channel: "discord",
      moment: "after",
      title: "Discord tips",
      where: "Discord, a thread under the announcement",
      text: [`Three things to try in ${R}:`, first(3).map((p, i) => `${i + 1}. ${p.name}. ${p.text}`).join("\n"), "Tell us what you find, and what breaks. We read everything."].join("\n\n"),
    },
    {
      id: "numbers",
      channel: "sql",
      moment: "numbers",
      title: "First week's numbers",
      who: "owner",
      note: "Run it in Supabase and read us the rows: it only reads.",
    },
  ];
  return pieces;
}

/**
 * Adds every standard piece a drop lacks, and fills every piece that has no
 * words. Never touches a piece that has words, was sent, or waits.
 */
/**
 * The drop with each note it covers carried in it, as data/changelog/entries.json has the note: the website runs the
 * last store release's version until the drop, so its admin reads the next release's note from the drop
 * (./kit.ts, Drop.notes[].entry; ./current.ts, notesWithCarried). A note the entries do not have stays as it was.
 */
export function carryNotes(drop: Drop, entries: readonly Entry[]): Drop {
  const byVersion = new Map(entries.map((e) => [e.version, e]));
  return {
    ...drop,
    notes: drop.notes.map((n) => {
      const e = byVersion.get(n.version);
      if (!e) return n;
      return { ...n, entry: { version: e.version, ...(e.name ? { name: e.name } : {}), kind: e.kind, date: e.date, blurb: e.blurb, items: e.items } };
    }),
  };
}

export function fillDrafts(given: Drop, entries: readonly Entry[] = []): { drop: Drop; added: string[]; filled: string[] } {
  // The points are the note's own until somebody has written them.
  const own = entries.find((e) => e.version === given.release);
  const drop = given.points.length || !own ? given : { ...given, ...pointsFrom(own) };
  const added: string[] = [];
  const filled: string[] = [];
  const mine = new Map(drop.pieces.map((p) => [p.id, p]));
  const pieces = [...drop.pieces];
  for (const draft of standardPieces(drop)) {
    const piece = mine.get(draft.id);
    if (!piece) {
      pieces.push(draft);
      added.push(draft.id);
    } else if (hasOwnWords(piece) && !piece.text && draft.text && !piece.waits && !piece.sent) {
      piece.text = draft.text;
      if (!piece.subject && draft.subject) piece.subject = draft.subject;
      filled.push(piece.id);
    }
  }
  // In the order they go out. A stable sort: within a moment, the drop's own order stands.
  const order = (p: Piece) => MOMENTS.indexOf(p.moment);
  const sorted = pieces.map((p, i) => ({ p, i })).sort((a, b) => order(a.p) - order(b.p) || a.i - b.i).map((x) => x.p);
  return { drop: { ...drop, pieces: sorted }, added, filled };
}
