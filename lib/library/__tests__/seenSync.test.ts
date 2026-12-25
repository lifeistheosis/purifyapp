// One look and it is done, on every device (his word, 2026-12-25: "it's more or less local. So whenever I switch to my
// PC or whenever I refresh my PC, whenever I download the app again, it re-pops up with the new areas. I want it to be
// one time, one done"). Each device here is the app's own code, run fresh with its own storage, and one account between
// them that behaves as Supabase does: it merges the record name by name, and a sign-in kept on a device is as old as it is.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import manifest from "@/data/library/new.json";

const MOSES = "/saints/prophet-moses";
const MARK = "/saints/apostle-mark";
type Meta = Record<string, unknown>;
type User = { id: string; created_at: string; user_metadata: Meta };

const server = { user: null as unknown as User, asked: 0, sent: 0, down: false };
const storage = () => {
  const kept = new Map<string, string>();
  return { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, String(v)), removeItem: (k: string) => void kept.delete(k) };
};

beforeEach(() => {
  // An hour into the version's day: nothing is marked, or asked of the account, before it (lib/whatsNew/opens.ts).
  vi.useFakeTimers({ now: Date.parse(manifest.opens) + 3_600_000 });
  Object.assign(server, { user: { id: "reader", created_at: "2026-06-01T00:00:00Z", user_metadata: {} }, asked: 0, sent: 0, down: false });
});
afterEach(() => {
  vi.useRealTimers();
  vi.doUnmock("@/lib/supabase/localSession");
});

/** A phone or a computer, with what it keeps. Each open() is the app started on it. */
function device() {
  const local = storage();
  local.setItem("purify:onboarded", "9");
  let session = storage();
  let signIn: User | null = structuredClone(server.user);
  return {
    local,
    /** The tab or the app closed: what it kept for the run is gone. */
    close: () => void (session = storage()),
    signOut: () => void (signIn = null),
    async open(ms = 200) {
      const events: Record<string, (() => void)[]> = {};
      const page = { visibilityState: "visible", addEventListener: (k: string, f: () => void) => void (events[k] ??= []).push(f), removeEventListener() {} };
      vi.stubGlobal("localStorage", local);
      vi.stubGlobal("sessionStorage", session);
      vi.stubGlobal("document", page);
      vi.stubGlobal("window", { localStorage: local, addEventListener() {}, removeEventListener() {}, setTimeout, clearTimeout });
      vi.resetModules();
      vi.doMock("@/lib/supabase/localSession", () => ({ readLocalSessionUser: () => signIn }));
      const marks = await import("@/lib/library/newMarks");
      const { startSeenSync } = await import("@/lib/library/seenSync");
      const seen = await import("@/lib/whatsNew/seenStore");
      let tell: (event: string, s: { user: User } | null) => void = () => {};
      startSeenSync({
        auth: {
          onAuthStateChange(fn: typeof tell) {
            tell = fn;
            queueMicrotask(() => fn("INITIAL_SESSION", signIn ? { user: signIn } : null));
            return { data: { subscription: { unsubscribe() {} } } };
          },
          async getUser() {
            server.asked += 1;
            if (server.down) throw new Error("no signal");
            return { data: { user: structuredClone(server.user) } };
          },
          async updateUser({ data }: { data: Meta }) {
            server.sent += 1;
            if (server.down) throw new Error("no signal");
            Object.assign(server.user.user_metadata, structuredClone(data));
            signIn = structuredClone(server.user);
            tell("USER_UPDATED", { user: signIn });
            return { data: { user: signIn } };
          },
        },
      } as never);
      const before = { on: marks.peekNewMarks().on };
      await vi.advanceTimersByTimeAsync(ms);
      return {
        marks,
        seen,
        /** Whether anything was shown before the account had answered. */
        before,
        isNew: (href: string) => marks.peekNewMarks().isNew(href),
        door: (s: "saints" | "reading") => marks.peekNewMarks().door(s),
        async leave() {
          page.visibilityState = "hidden";
          for (const f of events.visibilitychange ?? []) f();
          await vi.advanceTimersByTimeAsync(50);
        },
        async comeBack() {
          page.visibilityState = "visible";
          for (const f of events.visibilitychange ?? []) f();
          await vi.advanceTimersByTimeAsync(200);
        },
      };
    },
  };
}
const later = (ms: number) => vi.advanceTimersByTimeAsync(ms);
const record = () => server.user.user_metadata.purify_seen as { s?: Record<string, string>; n?: string } | undefined;

describe("seen once, on every device", () => {
  it("a saint looked at on the phone is new nowhere again: not on the PC, not refreshed, not installed again", async () => {
    const phone = device();
    let on = await phone.open();
    expect(on.isNew(MOSES)).toBe(true);
    expect(on.door("saints")).toBe(30);
    on.marks.markSeen("/saints");
    const release = on.marks.holdNew(MOSES);
    await later(2000);
    release();
    expect(on.isNew(MOSES)).toBe(false);
    expect(on.door("saints"), "through the door once").toBe(0);
    expect(server.sent, "one write for both").toBe(1);

    const pc = device();
    const there = await pc.open();
    expect(there.before.on, "not shown for a moment, either").toBe(false);
    expect(there.isNew(MOSES)).toBe(false);
    expect(there.door("saints")).toBe(0);
    expect(there.isNew(MARK), "what was never looked at still is").toBe(true);
    expect((await pc.open()).isNew(MOSES), "refreshed").toBe(false);

    const reinstalled = await device().open();
    expect(reinstalled.isNew(MOSES)).toBe(false);
    expect(reinstalled.door("saints")).toBe(0);
    expect(reinstalled.door("reading")).toBe(11);

    phone.close();
    on = await phone.open();
    expect(on.isNew(MOSES)).toBe(false);
  });

  it("keeps what each of two devices saw apart from the other", async () => {
    const phone = device();
    const pc = device();
    // The PC sees Mark with no signal, and says so the next time it has one: the phone's Moses is not written over.
    const away = await pc.open();
    server.down = true;
    away.marks.markSeen(MARK);
    await later(3000);
    server.down = false;
    const on = await phone.open();
    on.marks.markSeen(MOSES);
    await later(2000);
    const back = await pc.open();
    await later(2000);
    for (const saint of [MOSES, MARK]) expect(back.isNew(saint), saint).toBe(false);
    const third = await device().open();
    for (const saint of [MOSES, MARK]) expect(third.isNew(saint), saint).toBe(false);
  });

  it("with both open, the one come back to hears what the other saw", async () => {
    const pc = await device().open();
    expect(pc.isNew(MOSES)).toBe(true);
    const seenOnPhone = structuredClone(server.user);
    const { nameOf } = await import("@/lib/library/seenRecord");
    seenOnPhone.user_metadata.purify_seen = { s: { [manifest.release]: nameOf(MOSES) } };
    server.user = seenOnPhone;
    await later(31_000);
    await pc.comeBack();
    expect(pc.isNew(MOSES)).toBe(false);
  });

  it("sends at once when the page is left, and does not wait", async () => {
    const on = await device().open();
    on.marks.markSeen(MOSES);
    expect(server.sent).toBe(0);
    await on.leave();
    expect(server.sent).toBe(1);
    expect(record()?.s?.[manifest.release]).toBeTruthy();
  });
});

describe("the version's notes, told once", () => {
  it("opened on one device, the bell lights on no other", async () => {
    const phone = await device().open();
    phone.seen.markWhatsNewSeen(manifest.release);
    await later(2000);
    expect(record()?.n).toBe(manifest.release);
    const pc = device();
    const there = await pc.open();
    expect(there.seen.getSeenSnapshot()).toBe(manifest.release);
    expect(JSON.parse(pc.local.getItem("purify:tour") ?? "{}"), "nor is its pop-up offered there").toHaveProperty([manifest.release], "seen");
  });
});

describe("when the account cannot be heard", () => {
  it("a device it has never answered on shows nothing, sooner than show it twice", async () => {
    server.down = true;
    const fresh = await device().open(200);
    expect(fresh.marks.peekNewMarks().on).toBe(false);
    await later(4000);
    expect(fresh.marks.peekNewMarks().on, "nor after the wait").toBe(false);
  });

  it("a device it has answered on shows what the device keeps, after a moment", async () => {
    const phone = device();
    const on = await phone.open();
    on.marks.markSeen(MOSES);
    await later(2000);
    phone.close();
    server.down = true;
    const offline = await phone.open(200);
    expect(offline.marks.peekNewMarks().on, "it waits first").toBe(false);
    await later(3100);
    expect(offline.isNew(MARK)).toBe(true);
    expect(offline.isNew(MOSES)).toBe(false);
  });
});

describe("what it costs", () => {
  it("one question an open while anything is left, none once all is seen, and no write that changes nothing", async () => {
    const phone = device();
    const on = await phone.open();
    expect(server.asked).toBe(1);
    await later(5000);
    expect(server.sent, "nothing seen, nothing sent").toBe(0);
    on.marks.markAllSeen();
    on.seen.markWhatsNewSeen(manifest.release);
    await later(2000);
    expect(record()).toEqual({ s: { [manifest.release]: "*" }, n: manifest.release });
    const { asked, sent } = server;
    for (let i = 0; i < 3; i++) {
      phone.close();
      const again = await phone.open();
      expect(again.marks.peekNewMarks().count("saints")).toBe(0);
      await later(3000);
      await again.comeBack();
    }
    expect([server.asked, server.sent]).toEqual([asked, sent]);
  });

  it("a signed-out reader keeps their marks on the device, and nothing is asked of anyone", async () => {
    const phone = device();
    phone.signOut();
    const on = await phone.open();
    expect(on.isNew(MOSES)).toBe(true);
    on.marks.markSeen(MOSES);
    await later(3000);
    expect((await phone.open()).isNew(MOSES)).toBe(false);
    expect([server.asked, server.sent]).toEqual([0, 0]);
  });
});
