// A priest is told what he now is (his word, 2026-12-23: "whenever I accept them ... they get a notification or they get
// a pop-up explaining what their account now is available to do", then "yes build it like this"; docs/plans/v2.1/
// priest-welcome/README.md). What would go wrong if this broke: he is accepted and hears nothing, as before; or the
// welcome opens again and again, over a payment or a prayer, or for a reader who is not clergy at all.

import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";

const READER = "11111111-1111-4111-8111-111111111111";
const OTHER = "22222222-2222-4222-8222-222222222222";
const NEWS = { rank: "priest", parish: "St. Nicholas Church", jurisdiction: "Antiochian Archdiocese", at: "2026-12-23T20:00:00Z", welcomed: false };

const device = vi.hoisted(() => ({
  user: null as string | null,
  asked: [] as string[],
  answer: {} as Record<string, unknown>,
  status: 200,
  removed: new Set<string>(),
}));

vi.mock("@/lib/supabase/localSession", () => ({ readLocalSessionUser: () => (device.user ? { id: device.user } : null) }));
vi.mock("@/lib/api/client", () => ({
  apiFetch: async (path: string) => {
    device.asked.push(path);
    return new Response(JSON.stringify(device.answer), { status: device.status });
  },
}));
vi.mock("@/lib/notifications/removed", () => ({
  removedHere: (key: string) => device.removed.has(key),
  removeFromBell: (key: string) => void device.removed.add(key),
}));

import { ASK_HASH, ASK_HREF, halfFromHash } from "@/lib/community/halves";
import { CLERGY_ASK_EVERY, getInbox, markClergyWelcomed, refreshInbox, resetInboxForTests } from "@/lib/community/inbox";
import { HISTORY_DAYS, buildFeed } from "@/lib/notifications/feed";
import { claimUpdateScreen, resetUpdateScreenForTests } from "@/lib/whatsNew/tourState";

import { clergyItems, clergyMarkOf, clergyNewsOf, clergyRowKey, clergyRowNew, clergyServes, clergyWelcomeKey, welcomeMayOpenOn } from "../clergyNews";
import { asOpened } from "../thread";
import { aReply } from "./drawn";

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

beforeEach(() => {
  resetInboxForTests();
  device.user = READER;
  device.asked = [];
  device.answer = { notifications: [], unread: 0, clergy: NEWS };
  device.status = 200;
  device.removed = new Set();
});

describe("the news, from the website's answer", () => {
  it("is read safely, and is nothing for everyone who is not verified", () => {
    expect(clergyNewsOf(NEWS)).toEqual(NEWS);
    for (const nothing of [null, undefined, "verified", 1, true, []]) expect(clergyNewsOf(nothing)).toBeNull();
    expect(clergyNewsOf({ rank: "pope", parish: "  ", at: "soon" })).toEqual({ rank: null, parish: null, jurisdiction: null, at: null, welcomed: false });
  });

  it("names the seal and where they serve, the parish first", () => {
    const news = clergyNewsOf(NEWS)!;
    expect(clergyMarkOf(news)).toBe("priest");
    expect(clergyMarkOf({ rank: null })).toBe("clergy");
    expect(clergyServes(news)).toEqual(["St. Nicholas Church", "Antiochian Archdiocese"]);
    expect(clergyServes({ parish: null, jurisdiction: "Antiochian Archdiocese" })).toEqual(["Antiochian Archdiocese"]);
  });
});

describe("the bell's line", () => {
  const news = clergyNewsOf(NEWS)!;
  const now = new Date("2026-12-24T09:00:00Z");

  it("stands on the day they were accepted, new until the welcome is closed, and leads to no page", () => {
    const feed = buildFeed({ pinned: [], items: clergyItems(news, READER), removed: new Set(), now });
    expect(feed.days.flatMap((d) => d.items)).toEqual([
      { key: `clergy:${READER}`, kind: "clergy", at: NEWS.at, href: null, fresh: true, title: "priest" },
    ]);
    expect(clergyItems({ ...news, welcomed: true }, READER)[0].fresh).toBe(false);
    expect(clergyItems(null, READER)).toEqual([]);
    expect(clergyItems(news, null)).toEqual([]);
    expect(clergyItems({ ...news, at: null }, READER)).toEqual([]);
  });

  it("lights the bell only while the line is there to be seen", () => {
    const at = now.getTime();
    expect(clergyRowNew(news, READER, new Set(), at)).toBe(true);
    expect(clergyRowNew({ ...news, welcomed: true }, READER, new Set(), at)).toBe(false);
    expect(clergyRowNew(news, READER, new Set([clergyRowKey(READER)]), at)).toBe(false);
    expect(clergyRowNew(news, READER, new Set(), at + HISTORY_DAYS * 86_400_000)).toBe(false);
    expect(clergyRowNew(null, READER, new Set(), at)).toBe(false);
  });

  it("is closed by the account, so two priests who share a computer are each welcomed", () => {
    expect(clergyWelcomeKey(READER)).not.toBe(clergyWelcomeKey(OTHER));
    // The welcome's own key names no row: closing it hides nothing in the bell.
    expect(clergyWelcomeKey(READER)).not.toBe(clergyRowKey(READER));
    expect(clergyWelcomeKey(READER).length).toBeLessThanOrEqual(200);
  });
});

describe("the inbox carries it", () => {
  it("asks with the first read for an account and not with the next, which keeps what it was told", async () => {
    await refreshInbox();
    device.answer = { notifications: [], unread: 0 };
    await refreshInbox();
    expect(device.asked).toEqual(["/api/community/notifications?inbox=4&clergy=1", "/api/community/notifications?inbox=4"]);
    expect(getInbox().clergy).toEqual(NEWS);
  });

  it("asks again an hour later, and hears that the seal was taken back", async () => {
    vi.useFakeTimers({ now: Date.parse("2026-12-24T09:00:00Z"), toFake: ["Date"] });
    try {
      await refreshInbox();
      vi.setSystemTime(Date.now() + CLERGY_ASK_EVERY);
      device.answer = { notifications: [], unread: 0, clergy: null };
      await refreshInbox();
      expect(device.asked[1]).toContain("&clergy=1");
      expect(getInbox().clergy).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });

  it("asks for nothing signed out, and never shows one reader's news to the next", async () => {
    await refreshInbox();
    device.user = null;
    device.answer = {};
    await refreshInbox();
    expect(device.asked[1]).toBe("/api/community/notifications?inbox=4");
    expect(getInbox().clergy).toBeNull();
    device.user = OTHER;
    device.answer = { notifications: [], unread: 0, clergy: null };
    await refreshInbox();
    expect(device.asked[2]).toContain("&clergy=1");
    expect(getInbox().clergy).toBeNull();
  });

  it("asks again after a read that did not arrive, and keeps what it knew through one", async () => {
    device.status = 500;
    await refreshInbox();
    expect(getInbox().clergy).toBeNull();
    device.status = 200;
    await refreshInbox();
    expect(device.asked[1]).toContain("&clergy=1");
    device.status = 500;
    await refreshInbox();
    expect(getInbox().clergy).toEqual(NEWS);
  });

  it("is closed once: here at once, on the account, and still closed when the website has not heard yet", async () => {
    await refreshInbox();
    markClergyWelcomed();
    expect(getInbox().clergy?.welcomed).toBe(true);
    expect([...device.removed]).toEqual([clergyWelcomeKey(READER)]);
    resetInboxForTests();
    await refreshInbox();
    expect(device.answer.clergy).toMatchObject({ welcomed: false });
    expect(getInbox().clergy?.welcomed).toBe(true);
  });

  it("closes nothing for a reader who has no such news", async () => {
    device.answer = { notifications: [], unread: 0, clergy: null };
    await refreshInbox();
    markClergyWelcomed();
    expect(device.removed.size).toBe(0);
  });
});

describe("when it opens", () => {
  it("never by itself over the team's own pages, a sign-in, a payment or a prayer", () => {
    for (const p of ["/", "/community", "/saints/nicholas", "/bible/john/1", "/prayers", "/prayers/today", "/prayers/today/", "/settings", "/account", "/shop"]) expect(welcomeMayOpenOn(p), p).toBe(true);
    for (const p of ["/admin", "/admin/shop", "/owner", "/signin", "/signup", "/auth/callback", "/premium", "/shop/checkout", "/shop/cart", "/prayers/morning", "/prayers/evening/", "/prayers/hours/first"]) expect(welcomeMayOpenOn(p), p).toBe(false);
  });

  it("is mounted once for the whole app, loads its window only for them, and waits for a page with nothing on it", () => {
    expect(read("components/layout/RootFrame.tsx").match(/<ClergyWelcomeHost \/>/g)).toHaveLength(1);
    const host = read("components/community/ClergyWelcomeHost.tsx");
    expect(host).toContain('const loadWindow = () => import("./ClergyWelcome").then((m) => exported(m, "ClergyWelcome"));');
    expect(host).toContain("if (!card) return null;");
    expect(host).toContain("inbox.clergy !== null && !inbox.clergy.welcomed && welcomeMayOpenOn(pathname)");
    for (const asked of ["isOverlayOpen()", "isRouteExiting()", "launchCoverUp()", "tourUp()", "document.querySelector(`${OVER_THE_PAGE}, ${OPEN_MENU}`) !== null", "questionsFirst(pathname)"]) expect(host).toContain(asked);
    expect(host).toContain("onClose={done}");
  });

  it("takes turns with a release's tour and the store's prompt, which wait the same moment: one an open", () => {
    // The first walk of it on the front page: the tour's title page came up over the welcome, both at 1.2 seconds.
    resetUpdateScreenForTests();
    expect(claimUpdateScreen("clergy")).toBe(true);
    expect(claimUpdateScreen("tour")).toBe(false);
    expect(claimUpdateScreen("store")).toBe(false);
    resetUpdateScreenForTests();
    expect(claimUpdateScreen("tour")).toBe(true);
    expect(claimUpdateScreen("clergy")).toBe(false);
    resetUpdateScreenForTests();
    // Claimed before anything is waited for, so nothing comes up while their profile is read.
    const host = read("components/community/ClergyWelcomeHost.tsx");
    expect(host).toMatch(/claimUpdateScreen\("clergy"\);\s+stopWaiting\(\);\s+void show\(/);
    // And after the tour, however long it took: the wait is counted from its end, and a minute lies between them
    // (lib/ui/__tests__/windowTurns.test.ts).
    expect(host).toMatch(/if \(questionsFirst\(pathname\) \|\| tourUp\(\)\) \{\s+arrivedAt\.current = Date\.now\(\);/);
  });

  it("opens again from the bell's line", () => {
    expect(read("components/nav/bell/BellRows.tsx")).toMatch(/onOpen\(\);\s+openClergyWelcome\(\);/);
    expect(read("components/nav/NotificationsSheet.tsx")).toContain("...clergyItems(ready ? inbox.clergy : null, account),");
  });
});

describe("Ask a Priest, where it leads", () => {
  it("has an address of its own in Community, read when the page opens and when it is already open", () => {
    expect(ASK_HREF).toBe("/community#ask-a-priest");
    expect(halfFromHash(ASK_HASH)).toBe("talk");
    // Heard as the page comes, and each time the hash changes while it is open.
    const asks = read("components/community/feed/useAddressAsks.ts");
    expect(asks).toMatch(/if \(hash === ASK_HASH\) \{\s+askPriest\(\);/);
    expect(asks).toMatch(/\n\s+hear\(\);/);
    expect(asks).toContain('window.addEventListener("hashchange", hear);');
    expect(read("components/community/CommunityClient.tsx")).toMatch(/useAddressAsks\([^;]*setFilter\("questions"\)/);
    expect(read("components/community/ClergyWelcome.tsx")).toContain("<Link href={ASK_HREF} onClick={onOpenQuestions}");
  });

  it("keeps the window's promise: what verified clergy said in a question stands first", () => {
    const thread = [aReply({ id: "first" }), aReply({ id: "second", author_clergy: "priest" }), aReply({ id: "third" })];
    expect(asOpened(thread, true).map((r) => r.id)).toEqual(["second", "first", "third"]);
    // In a discussion a thread is read in the order it was said.
    expect(asOpened(thread, false).map((r) => r.id)).toEqual(["first", "second", "third"]);
    expect(read("components/community/feed/useThread.ts")).toContain("asOpened(");
  });
});

describe("its words", () => {
  const languages = readdirSync(join(process.cwd(), "lib/i18n/messages")).filter((f) => f.endsWith(".json"));
  const KEYS = ["father", "title", "lead", "can", "answer", "post", "time", "timeLine", "go", "help", "notice"].map((k) => `clergy.welcome.${k}`);

  it("are in every language, and none is left in English", () => {
    expect(languages).toHaveLength(21);
    const en = JSON.parse(read("lib/i18n/messages/en.json")) as Record<string, string>;
    for (const file of languages) {
      const words = JSON.parse(read(`lib/i18n/messages/${file}`)) as Record<string, string>;
      for (const key of KEYS) {
        expect(words[key], `${file} ${key}`).toBeTruthy();
        if (file !== "en.json") expect(words[key], `${file} ${key}`).not.toBe(en[key]);
      }
    }
  });

  it("call the tab what the tab is called, and greet only a priest as Father", () => {
    for (const file of languages) {
      const words = JSON.parse(read(`lib/i18n/messages/${file}`)) as Record<string, string>;
      expect(words["clergy.welcome.go"], file).toContain(words["community.filterQuestions"]);
      expect(words["clergy.welcome.father"], file).not.toBe(words["clergy.welcome.title"]);
    }
    expect(read("components/community/ClergyWelcome.tsx")).toContain('t(mark === "priest" ? "clergy.welcome.father" : "clergy.welcome.title")');
  });
});
