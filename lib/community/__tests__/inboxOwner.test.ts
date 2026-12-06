import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Whose inbox the store holds (build 108 note 6, his word of 2026-12-06: "opening the notifications for
// the first time after logging in is laggy"). Read at launch while signed out, the inbox was taken by the
// bell's sheet as the signed-in reader's own: "Nothing from other readers yet", then the real rows a beat
// later, the sheet jumping taller. The store now says whose it is, and a read asked for one reader while
// another's was on its way waits for it and has the last word.

let signedIn: string | null = null;
const answers: Array<{ for: string | null; resolve: () => void }> = [];

vi.mock("@/lib/supabase/localSession", () => ({
  readLocalSessionUser: () => (signedIn ? { id: signedIn } : null),
}));
vi.mock("@/lib/api/client", () => ({
  apiFetch: (path: string) => {
    const asker = signedIn;
    return new Promise((resolve) => {
      answers.push({
        for: asker,
        resolve: () =>
          resolve(
            asker
              ? new Response(JSON.stringify({ notifications: [{ id: `n-${asker}`, kind: "reply" }], unread: 1 }), { status: 200 })
              : new Response("{}", { status: 401 }),
          ),
      });
      void path;
    });
  },
}));

const { getInbox, inboxReadFor, refreshInbox, resetInboxForTests } = await import("@/lib/community/inbox");

beforeEach(() => {
  resetInboxForTests();
  signedIn = null;
  answers.length = 0;
});
afterEach(() => resetInboxForTests());

/** Lets the queued answers through, one by one, as the network would. */
async function settle(): Promise<void> {
  for (let i = 0; i < 10; i++) {
    const next = answers.shift();
    if (next) next.resolve();
    await new Promise((r) => setTimeout(r, 0));
  }
}

describe("the inbox says whose it is", () => {
  it("read signed out, it is no one's: never the inbox of a reader who signs in after", async () => {
    const done = refreshInbox();
    await settle();
    await done;
    expect(getInbox().loaded).toBe(true);
    expect(getInbox().owner).toBeNull();
    expect(inboxReadFor(getInbox(), "reader-1")).toBe(false);
    expect(inboxReadFor(getInbox(), null)).toBe(true);
  });

  it("a sign-in while the signed-out read is on its way: the reader's own read follows it and has the last word", async () => {
    const first = refreshInbox();
    signedIn = "reader-1";
    const second = refreshInbox();
    expect(second).not.toBe(first);
    await settle();
    await Promise.all([first, second]);
    expect(getInbox().owner).toBe("reader-1");
    expect(getInbox().notifications.map((n) => n.id)).toEqual(["n-reader-1"]);
    expect(inboxReadFor(getInbox(), "reader-1")).toBe(true);
  });

  it("callers for the same reader still share one request", async () => {
    signedIn = "reader-1";
    const a = refreshInbox();
    const b = refreshInbox();
    expect(b).toBe(a);
    await settle();
    await a;
    expect(answers).toHaveLength(0);
  });
});

describe("the bell reads the inbox again the moment someone signs in", () => {
  it("at launch and at a sign-in, from a timer outside the auth callback, and hands the sheet whose it is", async () => {
    const { readFileSync } = await import("node:fs");
    const { join } = await import("node:path");
    const button = readFileSync(join(process.cwd(), "components/nav/NotificationsButton.tsx"), "utf8");
    expect(button).toContain("createClient().auth.onAuthStateChange((event) => {");
    expect(button).toContain('if (event !== "SIGNED_IN" && event !== "USER_UPDATED") return;');
    // An auth call made inside the callback never returns: the read waits for a timer.
    expect(button).toContain("timer = window.setTimeout(readFor, 0);");
    expect(button).toContain("if (!inboxReadFor(getInbox(), user.id)) void refreshInbox();");
    expect(button).toContain("data.subscription.unsubscribe();");
    expect(button).toContain("account={account}");
  });
});
