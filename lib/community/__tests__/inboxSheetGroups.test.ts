import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { CommunityNotification, Inbox } from "@/lib/community/inbox";

/**
 * The bell's sheet (components/nav/NotificationsSheet.tsx) has two headings:
 * "From other readers" and "From Purify". A notice Purify's moderators send
 * (a post approved, or something taken down with its reason) stands under
 * "From Purify", and never under "From other readers" (the arbiter,
 * 2026-11-10, from the removal notice's still, his call 18).
 *
 * Above them all, the release stands pinned (2.0, his word of 2026-12-05:
 * "One of the notifications that's going to be pinned at the top is going to
 * be the new update, and everything else after"), and it is the only way to
 * What's new in the sheet, so the update is said once. From Purify is drawn
 * only when Purify sent something.
 *
 * What would go wrong if this broke: a reader reads that "other readers"
 * removed their post; or the update sinks under the rest, or is said twice.
 */

/** The reader signed in as the sheet opens, whose inbox it was read for. */
const READER = "reader-1";

let inboxNow: Inbox = { notifications: [], unread: 0, loaded: true, owner: READER };

vi.mock("@/lib/community/inbox", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/lib/community/inbox")>();
  return { ...real, useInbox: () => inboxNow };
});

// The real sheet draws through a portal, which a render to a string has no
// document for; what is inside it is what is tried here.
vi.mock("@/components/ui/Sheet", () => ({
  Sheet: ({ title, children }: { title?: ReactNode; children: ReactNode }) =>
    createElement("div", null, createElement("h1", { "data-sheet-title": "" }, title), children),
}));

const { MessagesProvider } = await import("@/components/i18n/MessagesProvider");
const { NotificationsSheet } = await import("@/components/nav/NotificationsSheet");
const { CommunityBell } = await import("@/components/community/CommunityBell");
const { NotificationsInbox } = await import("@/components/community/NotificationsInbox");
const { fromPurify } = await import("@/lib/community/inbox");
const { getMessages } = await import("@/lib/i18n");

const en = getMessages("en") as Record<string, string>;
/** Words as React writes them into markup. */
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;");
const READERS = esc(en["community.notifications"]);
const PURIFY = esc(en["notifications.fromPurify"]);
const WHATS_NEW = esc(en["nav.whatsNew"]);
const PINNED = esc(en["notifications.pinned"]);
const RELEASE = esc(en["whatsnew.highlights.eyebrow"]);

function notice(id: string, kind: CommunityNotification["kind"], excerpt: string, more: Partial<CommunityNotification> = {}): CommunityNotification {
  return {
    id,
    kind,
    post_id: `post-${id}`,
    reply_id: null,
    actor_name: kind === "approved" || kind === "removed" ? "Purify" : "Anna",
    actor_handle: kind === "approved" || kind === "removed" ? null : "anna",
    excerpt,
    read_at: null,
    created_at: "2026-11-10T12:00:00.000Z",
    ...more,
  };
}

/** The sheet as a string, cut at its headings: the pinned release, then what stands under each. */
function draw(notifications: CommunityNotification[]): { pinned: string; readers: string; purify: string } {
  inboxNow = { notifications, unread: notifications.length, loaded: true, owner: READER };
  const html = renderToStaticMarkup(
    createElement(
      MessagesProvider,
      { locale: "en", messages: getMessages("en") } as Parameters<typeof MessagesProvider>[0],
      createElement(NotificationsSheet, { open: true, onClose: () => {}, signedIn: true, account: READER, fresh: new Set<string>(), whatsNewFresh: false }),
    ),
  );
  const pinnedAt = html.indexOf(`>${PINNED}<`);
  const readersAt = html.indexOf(`>${READERS}<`);
  const at = html.indexOf(`>${PURIFY}<`);
  // The release is pinned first, above everything else in the sheet.
  expect(pinnedAt).toBeGreaterThan(0);
  const before = html.slice(0, pinnedAt);
  expect(before.match(/<section/g)?.length).toBe(1);
  expect(before).toContain('data-bell="pinned"');
  expect(readersAt).toBeGreaterThan(pinnedAt);
  // Everything after the pinned release and before From Purify: praying together, then other readers.
  const pinnedEnd = html.indexOf("<section", pinnedAt);
  expect(pinnedEnd).toBeGreaterThan(pinnedAt);
  return {
    pinned: html.slice(pinnedAt, pinnedEnd),
    readers: html.slice(pinnedEnd, at < 0 ? undefined : at),
    purify: at < 0 ? "" : html.slice(at),
  };
}

afterEach(() => {
  inboxNow = { notifications: [], unread: 0, loaded: true, owner: READER };
});

describe("the bell's sheet: what Purify sent stands under From Purify", () => {
  it("puts a removal and an approval under From Purify, and a reply under From other readers", () => {
    const { pinned, readers, purify } = draw([
      notice("r1", "reply", "A reader's reply"),
      notice("x1", "removed", "A removed post", { target_kind: "post", reason: "spam" }),
      notice("a1", "approved", "An approved post"),
    ]);
    expect(readers).toContain("A reader&#x27;s reply");
    expect(readers).not.toContain("A removed post");
    expect(readers).not.toContain("An approved post");
    expect(purify).toContain("A removed post");
    expect(purify).toContain("An approved post");
    // What's new is the pinned release at the top, and nowhere else.
    expect(pinned).toContain(RELEASE);
    expect(pinned).toContain('href="/whats-new"');
    expect(purify).not.toContain('href="/whats-new"');
    expect(purify).not.toContain(`>${WHATS_NEW}<`);
    // The removal still says where to write.
    expect(purify).toContain("support@purifyapp.net");
  });

  it("says nothing came from other readers when the only notice is Purify's", () => {
    const { readers, purify } = draw([notice("x2", "removed", "Only a removal", { target_kind: "reply", reason: "unkind" })]);
    expect(readers).toContain(esc(en["notifications.readersEmpty"]));
    expect(purify).toContain("Only a removal");
  });

  it("keeps the release pinned and draws no empty From Purify when Purify sent nothing", () => {
    const { pinned, readers, purify } = draw([notice("r2", "mention", "A mention")]);
    expect(readers).toContain("A mention");
    expect(pinned).toContain(RELEASE);
    expect(pinned).not.toContain("A mention");
    expect(purify).toBe("");
  });
});

/** Community's bell sheet as a string (Chat's whole inbox, and the desktop bell). */
function drawBell(notifications: CommunityNotification[]): string {
  inboxNow = { notifications, unread: notifications.length, loaded: true, owner: READER };
  return renderToStaticMarkup(
    createElement(
      MessagesProvider,
      { locale: "en", messages: getMessages("en") } as Parameters<typeof MessagesProvider>[0],
      createElement(CommunityBell, { onOpen: () => {}, onPicture: false }),
    ),
  );
}

describe("Community's bell: the same two groups", () => {
  it("is titled Notifications, and puts a removal and an approval under From Purify, after what readers sent", () => {
    const html = drawBell([
      notice("r3", "reply", "A reader's answer"),
      notice("x3", "removed", "A removed reply", { target_kind: "reply", reason: "unkind" }),
      notice("a3", "approved", "An approved reply"),
    ]);
    expect(html).toContain(`data-sheet-title="">${esc(en["settings.notifications"])}</h1>`);
    const readersAt = html.indexOf(`>${READERS}<`);
    const purifyAt = html.indexOf(`>${PURIFY}<`);
    expect(readersAt).toBeGreaterThan(0);
    expect(purifyAt).toBeGreaterThan(readersAt);
    const readers = html.slice(readersAt, purifyAt);
    const purify = html.slice(purifyAt);
    expect(readers).toContain("A reader&#x27;s answer");
    expect(readers).not.toContain("A removed reply");
    expect(readers).not.toContain("An approved reply");
    expect(purify).toContain("A removed reply");
    expect(purify).toContain("An approved reply");
    expect(purify).toContain("support@purifyapp.net");
  });

  it("says nothing came from readers, and shows no From Purify heading when Purify sent nothing", () => {
    const onlyPurify = drawBell([notice("x4", "removed", "Only this", { target_kind: "post", reason: "spam" })]);
    expect(onlyPurify).toContain(esc(en["notifications.readersEmpty"]));
    expect(onlyPurify.indexOf(`>${PURIFY}<`)).toBeLessThan(onlyPurify.indexOf("Only this"));
    const onlyReaders = drawBell([notice("r4", "follow", "")]);
    expect(onlyReaders).not.toContain(`>${PURIFY}<`);
  });

  it("never folds a removal behind See all in the list's short form", () => {
    const many = [1, 2, 3, 4, 5, 6].map((i) => notice(`r${10 + i}`, "reply", `Reply ${i}`));
    inboxNow = { notifications: [...many, notice("x5", "removed", "Taken down", { target_kind: "post", reason: "rules" })], unread: 7, loaded: true, owner: READER };
    const html = renderToStaticMarkup(
      createElement(
        MessagesProvider,
        { locale: "en", messages: getMessages("en") } as Parameters<typeof MessagesProvider>[0],
        createElement(NotificationsInbox, { onOpen: () => {} }),
      ),
    );
    expect(html).toContain("Taken down");
    expect(html).not.toContain("Reply 6");
  });
});

describe("the one rule", () => {
  it("counts an approval, a removal and the care note as Purify's, and nothing a reader sends", () => {
    expect(fromPurify({ kind: "approved" })).toBe(true);
    expect(fromPurify({ kind: "removed" })).toBe(true);
    expect(fromPurify({ kind: "care" })).toBe(true);
    for (const kind of ["reply", "mention", "follow", "name_day", "prayed", "gift", "question", "answer"] as const) {
      expect(fromPurify({ kind })).toBe(false);
    }
  });
});

describe("a notice about a prayer campaign, in both inboxes", () => {
  const APPROVED = esc(en["community.campaignApproved"]);
  const UPDATE = esc(en["community.campaignUpdate"]);
  const CAMPAIGN = "5e6f7a8b-9c0d-4e1f-8a2b-3c4d5e6f7a8b";
  const approved = () => notice("c1", "approved", "For my mother", { post_id: null, target_kind: "campaign" });
  const update = () => notice("c2", "reply", "", { excerpt: null, actor_name: "Purify", actor_handle: null, target_kind: "campaign", reply_id: "upd-1", campaign_id: CAMPAIGN });

  it("says what happened, never \"replied to your post\", and opens the campaign's pages", () => {
    const { readers, purify } = draw([approved(), update()]);
    expect(purify).toContain(APPROVED);
    expect(purify).toContain('href="/campaigns/mine"');
    expect(readers).toContain(UPDATE);
    expect(readers).toContain(`href="/campaigns/detail?id=${CAMPAIGN}#updates"`);
    expect(readers + purify).not.toContain(esc(en["community.repliedToYou"]));
    expect(readers + purify).not.toContain(esc(en["community.approvedYours"]));
  });

  it("Community's bell draws the same lines, as links", () => {
    inboxNow = { notifications: [approved(), update()], unread: 2, loaded: true, owner: READER };
    const html = renderToStaticMarkup(
      createElement(
        MessagesProvider,
        { locale: "en", messages: getMessages("en") } as Parameters<typeof MessagesProvider>[0],
        createElement(NotificationsInbox, { whole: true, onOpen: () => {} }),
      ),
    );
    expect(html).toContain(APPROVED);
    expect(html).toContain(UPDATE);
    expect(html).toContain('href="/campaigns/mine"');
    expect(html).toContain(`href="/campaigns/detail?id=${CAMPAIGN}#updates"`);
  });

  it("is in all 21 languages, with no dash", () => {
    for (const code of ["ar", "bg", "de", "el", "en", "es", "fil", "fr", "hu", "id", "it", "ka", "ne", "pl", "pt", "ro", "ru", "sr", "tr", "uk", "ur"]) {
      const m = getMessages(code as Parameters<typeof getMessages>[0]) as Record<string, string>;
      for (const k of ["community.campaignApproved", "community.campaignUpdate"]) {
        expect(typeof m[k] === "string" && m[k].trim().length > 0, `${code} ${k}`).toBe(true);
        expect(m[k], `${code} ${k}`).not.toMatch(/[\u2013\u2014]/);
      }
    }
  });
});

describe("the care note (call 26), in both inboxes", () => {
  const SIGN = esc(en["community.careSign"]);
  const care = () =>
    notice("k1", "care", "", { excerpt: null, post_id: null, actor_name: "Purify", actor_handle: null, target_kind: null });

  /** The help a finger can open, as React writes each link. */
  const HELP = ['href="tel:988"', 'href="tel:116123"', 'href="https://findahelpline.com"'];

  it("stands under From Purify in the bell's sheet, signed, with each piece of help a link", () => {
    const { readers, purify } = draw([notice("r9", "reply", "A reader's reply"), care()]);
    for (const h of HELP) {
      expect(purify).toContain(h);
      expect(readers).not.toContain(h);
    }
    expect(purify).toContain(SIGN);
    expect(purify).not.toContain('href="/whats-new"');
    // Never "replied to your post", and the row itself is not a link around the help:
    // from the row's start to the first number, the only link is that number's own.
    expect(purify).not.toContain(esc(en["community.repliedToYou"]));
    const at = purify.indexOf('href="tel:988"');
    const row = purify.slice(purify.lastIndexOf("<li", at), at);
    expect(row).toContain("<div");
    expect(row.split("<a ").length - 1).toBe(1);
  });

  it("stands under From Purify in Community's bell, as a row that opens nothing but its help", () => {
    inboxNow = { notifications: [notice("r8", "reply", "Another reply"), care()], unread: 2, loaded: true, owner: READER };
    const html = renderToStaticMarkup(
      createElement(
        MessagesProvider,
        { locale: "en", messages: getMessages("en") } as Parameters<typeof MessagesProvider>[0],
        createElement(NotificationsInbox, { whole: true, onOpen: () => {} }),
      ),
    );
    const purifyAt = html.indexOf(`>${PURIFY}<`);
    expect(purifyAt).toBeGreaterThan(0);
    for (const h of HELP) expect(html.indexOf(h)).toBeGreaterThan(purifyAt);
    expect(html.slice(purifyAt)).toContain(SIGN);
    // The help site opens outside the app; a number opens the phone's dialler.
    expect(html).toMatch(/href="https:\/\/findahelpline\.com" target="_blank" rel="noopener noreferrer"/);
    expect(html).not.toMatch(/href="tel:988" target=/);
    // Nothing in the row is a button: the note is read, and its help is tapped.
    expect(html.slice(purifyAt)).not.toContain("<button");
  });

  it("reads right to left in Arabic and Urdu with each number kept left to right", () => {
    for (const locale of ["ar", "ur"] as const) {
      inboxNow = { notifications: [care()], unread: 1, loaded: true, owner: READER };
      const html = renderToStaticMarkup(
        createElement(
          MessagesProvider,
          { locale, messages: getMessages(locale) } as Parameters<typeof MessagesProvider>[0],
          createElement(NotificationsInbox, { whole: true, onOpen: () => {} }),
        ),
      );
      expect(html, locale).toMatch(/href="tel:116123"[^>]*dir="ltr"/);
      expect(html, locale).toContain(esc((getMessages(locale) as Record<string, string>)["community.careSign"]));
    }
  });
});

describe("the bell's first open after signing in (build 108 note 6)", () => {
  // His word, 2026-12-06: "opening the notifications for the first time after logging in is laggy".
  // Filmed on the export: the inbox had been read at launch, signed out, so the first open after
  // signing in said "Nothing from other readers yet", then jumped taller as the reader's rows came.
  const EMPTY_LINE = esc(en["notifications.readersEmpty"]);
  const sheet = (account: string | null) =>
    renderToStaticMarkup(
      createElement(
        MessagesProvider,
        { locale: "en", messages: getMessages("en") } as Parameters<typeof MessagesProvider>[0],
        createElement(NotificationsSheet, { open: true, onClose: () => {}, signedIn: true, account, fresh: new Set<string>(), whatsNewFresh: false }),
      ),
    );

  it("never says there is nothing while the inbox it holds was read signed out", () => {
    inboxNow = { notifications: [], unread: 0, loaded: true, owner: null };
    const html = sheet(READER);
    expect(html).not.toContain(EMPTY_LINE);
    // The rows stand as the skeleton until the reader's own inbox is read.
    const readers = html.slice(html.indexOf('data-bell="readers"'));
    expect(readers).toMatch(/<ul aria-hidden="true"/);
  });

  it("never shows another account's rows, and says nothing is there only for the reader's own empty inbox", () => {
    inboxNow = { notifications: [notice("o1", "reply", "Someone else's reply")], unread: 1, loaded: true, owner: "someone-else" };
    expect(sheet(READER)).not.toContain("Someone else");
    inboxNow = { notifications: [], unread: 0, loaded: true, owner: READER };
    expect(sheet(READER)).toContain(EMPTY_LINE);
  });
});
