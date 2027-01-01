import { beforeEach, describe, expect, it, vi } from "vitest";

import { DROPS, DROP_RELEASE } from "@/lib/drop/current";
import type { Drop, Moment, Piece } from "@/lib/drop/kit";
import type { DropRow } from "@/lib/drop/live";

import { dueSummary, mergeBoard, morningMail, waitsOnHim, type StoredTask } from "../planner";
import { settleReleaseRows, type ReleasesNow } from "../releaseRows";

/**
 * A release never leaves its tasks behind (his note of 2026-12-31 on the
 * owner's brief, docs/plans/update-notes/notes.md, N53: "it says DROP V1.9
 * BUT WE ARE ALREADY IN V2.1").
 *
 * The brief of that morning still asked for the steps of 1.9, planned for
 * November 19, and of 2.0, planned for December 6: nothing ever closed a step,
 * and the Releases page had moved on. What these hold is each rule at the head
 * of releaseRows.ts, first on made-up releases, then through the reads that
 * the brief, the strip and the Calendar share. Each fails on the code before.
 */

const piece = (id: string, moment: Moment, over: Partial<Piece> = {}): Piece => ({ id, moment, channel: "discord", title: id, text: "Words.", ...over }) as Piece;
const drop = (release: string, pieces: Piece[], over: Partial<Drop> = {}): Drop =>
  ({
    release,
    covers: [release],
    notes: [{ version: release, state: "written" }],
    builds: { android: { build: 1, served: null }, ios: { build: 1, served: null } },
    never: [],
    pieces,
    ...over,
  }) as unknown as Drop;

const row = (rule_key: string | null, due_on: string, over: Partial<StoredTask> = {}): StoredTask => ({
  id: rule_key ?? `own-${due_on}`,
  title: rule_key ?? "A task of his own",
  notes: null,
  category: "update",
  due_on,
  status: "open",
  rule_key,
  auto: false,
  ...over,
});

/** 9.1 is out and 9.2 is being made. */
const NOW: ReleasesNow = {
  drops: {
    "9.1": drop("9.1", [piece("texts", "submit"), piece("post", "web"), piece("push", "after")]),
    "9.2": drop("9.2", [piece("note-9.2", "ready", { channel: "note" }), piece("texts", "submit"), piece("submit", "submit", { channel: "step" }), piece("post", "web"), piece("email", "stores")]),
  },
  making: "9.2",
  told: "9.1",
  marks: [],
  accepted: [],
};
const TODAY = "2030-03-10";
const settle = (rows: StoredTask[], over: Partial<ReleasesNow> = {}) => settleReleaseRows(rows, { ...NOW, ...over });
const board = (rows: StoredTask[], over: Partial<ReleasesNow> = {}) => mergeBoard({ planned: [], stored: settle(rows, over), evidence: new Set() });
/** What the brief would ask him for, by title. */
const asked = (rows: StoredTask[], over: Partial<ReleasesNow> = {}) => morningMail(board(rows, over), TODAY)?.lines.map((l) => l.text) ?? [];
const mark = (release: string, id: string, status: DropRow["status"] = "done"): DropRow => ({ rule_key: `drop:${release}:p:${id}`, due_on: "2030-01-01", status });

describe("a release that is over", () => {
  it("is asked for nothing more, though nobody closed its steps", () => {
    const rows = [row("drop:9.1:m:submit", "2030-03-01"), row("drop:9.1:m:web", "2030-03-02"), row("drop:9.1:m:after", "2030-03-09")];
    expect(asked(rows)).toEqual([]);
    expect(settle(rows).map((r) => r.status)).toEqual(["skipped", "skipped", "skipped"]);
  });

  it("keeps a step as done where its pieces went out, by the file or by his mark", () => {
    const sent = drop("9.1", [piece("texts", "submit", { sent: { on: "2030-03-01", by: "owner" } }), piece("post", "web")]);
    const rows = [row("drop:9.1:m:submit", "2030-03-01"), row("drop:9.1:m:web", "2030-03-02"), row("drop:9.1:p:post", "2030-03-02", { status: "done" })];
    const after = settle(rows, { drops: { ...NOW.drops, "9.1": sent } });
    expect(after.slice(0, 2).map((r) => [r.status, r.byItself])).toEqual([["done", true], ["done", true]]);
  });

  it("is over even when the site no longer carries its file", () => {
    expect(settle([row("drop:8.4:m:web", "2030-03-02")])[0].status).toBe("skipped");
  });

  it("is told by its number and not as text: 9.10 comes after 9.9", () => {
    const drops = { "9.9": drop("9.9", [piece("post", "web")]), "9.10": drop("9.10", [piece("post", "web")]) };
    const after = settle([row("drop:9.9:m:web", "2030-03-02"), row("drop:9.10:m:web", "2030-03-02")], { drops, making: "9.10" });
    expect(after.map((r) => r.status)).toEqual(["skipped", "open"]);
  });
});

describe("the release being made", () => {
  const all = [row("drop:9.2:m:ready", "2030-03-01"), row("drop:9.2:m:submit", "2030-03-02"), row("drop:9.2:m:web", "2030-03-05"), row("drop:9.2:m:stores", "2030-03-20")];

  it("asks for one step, the first that is not finished, and never for all of them", () => {
    expect(asked(all)).toEqual(["drop:9.2:m:ready"]);
    expect(asked(all, { accepted: ["9.2"] })).toEqual(["drop:9.2:m:submit"]);
    expect(asked(all, { accepted: ["9.2"], marks: [mark("9.2", "texts"), mark("9.2", "submit", "skipped")] })).toEqual(["drop:9.2:m:web"]);
  });

  it("closes a step once each of its pieces is sent, done, showing or set aside, and no sooner", () => {
    const one = settle(all, { accepted: ["9.2"], marks: [mark("9.2", "texts")] });
    expect(one.map((r) => r.status)).toEqual(["done", "open", "open", "open"]);
    const both = settle(all, { accepted: ["9.2"], marks: [mark("9.2", "texts"), mark("9.2", "submit")] });
    expect(both.map((r) => r.status)).toEqual(["done", "done", "open", "open"]);
  });

  it("asks again for a step whose tick he took back", () => {
    const ticked = { accepted: ["9.2"], marks: [mark("9.2", "texts"), mark("9.2", "submit")] };
    expect(asked(all, ticked)).toEqual(["drop:9.2:m:web"]);
    expect(asked(all, { ...ticked, marks: [mark("9.2", "texts")] })).toEqual(["drop:9.2:m:submit"]);
  });

  it("does not ask for a step while all that is left in it waits, nor for the ones after it", () => {
    const waiting = drop("9.2", [piece("texts", "submit", { waits: "every note of his" }), piece("submit", "submit", { waits: "every note of his" }), piece("post", "web")]);
    const rows = [row("drop:9.2:m:submit", "2030-03-02"), row("drop:9.2:m:web", "2030-03-05")];
    expect(asked(rows, { drops: { "9.2": waiting } })).toEqual([]);
    expect(settle(rows, { drops: { "9.2": waiting } }).map((r) => r.waits)).toEqual(["file", "step"]);
    // One piece of it is his to send: the step is asked.
    const half = drop("9.2", [piece("texts", "submit"), piece("submit", "submit", { waits: "every note of his" }), piece("post", "web")]);
    expect(asked(rows, { drops: { "9.2": half } })).toEqual(["drop:9.2:m:submit"]);
  });

  it("is never silent when something of it is due: a step planned before the ones ahead of it is asked", () => {
    const rows = [row("drop:9.2:m:submit", "2030-03-12"), row("drop:9.2:m:web", "2030-03-05")];
    expect(asked(rows)).toEqual(["drop:9.2:m:web"]);
  });

  it("is late once on the Calendar and counted once in the strip", () => {
    const due = dueSummary(board(all), TODAY);
    expect(due.overdue.map((t) => t.ruleKey)).toEqual(["drop:9.2:m:ready"]);
    expect(board(all).filter(waitsOnHim).map((t) => t.ruleKey)).toEqual(["drop:9.2:m:ready"]);
    expect(board(all)).toHaveLength(all.length);
  });
});

describe("an update still to come", () => {
  it("is done once readers have been told of it, and asked until then", () => {
    const rows = [row("release:9.1", "2030-03-01"), row("release:9.2", "2030-03-09"), row("release:9.10", "2030-03-09")];
    expect(settle(rows).map((r) => r.status)).toEqual(["done", "open", "open"]);
    expect(settle(rows, { told: "9.2" }).map((r) => r.status)).toEqual(["done", "done", "open"]);
  });
});

describe("every other row", () => {
  it("comes through as it was: his own tasks, the rhythm's, and what he marked himself", () => {
    const rows = [
      row(null, "2030-03-01"),
      row("eikon-open:2030-03", "2030-03-01"),
      row("drop:9.1:m:web", "2030-03-02", { status: "done" }),
      row("drop:9.1:p:post", "2030-03-02", { status: "done" }),
      row("drop:9.2:s:android", "2030-03-02", { status: "done" }),
    ];
    expect(settle(rows)).toEqual(rows);
  });
});

// ── Through the reads the brief, the strip and the Calendar share ─────────

const state = vi.hoisted(() => ({ rows: [] as Record<string, unknown>[], notes: [] as Record<string, unknown>[], asked: [] as string[], failing: "" }));
vi.mock("@/lib/shop/catalog", () => ({ listProducts: async () => [] }));
vi.mock("@/lib/admin/plannerEvidence", () => ({ plannerEvidence: async () => new Set<string>() }));
vi.mock("@/lib/admin/access", () => ({ getAdminUser: async () => ({ email: "owner@example.com" }), adminEmails: () => ["owner@example.com"] }));
vi.mock("@/lib/supabase/admin", () => ({ createAdminClient: () => fakeAdmin() }));

/** A stand-in for the admin client that honours each filter, so a row outside the read is not seen. */
function fakeAdmin() {
  return {
    from(table: string) {
      const filters: ((r: Record<string, unknown>) => boolean)[] = [];
      let like = "";
      const q: Record<string, unknown> = {};
      q.select = () => q;
      q.gte = (c: string, v: string) => (filters.push((r) => String(r[c]) >= v), q);
      q.lte = (c: string, v: string) => (filters.push((r) => String(r[c]) <= v), q);
      q.eq = (c: string, v: unknown) => (filters.push((r) => r[c] === v), q);
      q.in = (c: string, vs: string[]) => (filters.push((r) => vs.includes(String(r[c]))), q);
      q.like = (c: string, v: string) => ((like = v), filters.push((r) => String(r[c]).startsWith(v.replace(/%$/, ""))), q);
      q.limit = () => q;
      q.then = <T,>(resolve: (a: { data: unknown[] | null; error: { message: string } | null }) => T) => {
        state.asked.push(like ? `${table} ${like}` : table);
        if (state.failing && like.startsWith(state.failing)) return Promise.resolve({ data: null, error: { message: "timeout" } }).then(resolve);
        const from = table === "admin_tasks" ? state.rows : table === "patch_notes" ? state.notes : [];
        return Promise.resolve({ data: from.filter((r) => filters.every((f) => f(r))), error: null }).then(resolve);
      };
      return q;
    },
  };
}

import { readBoard } from "../boardRead";
import { GET as dueGET } from "@/app/api/admin/planner/due/route";
import { GET as boardGET } from "@/app/api/admin/planner/route";

const before = Object.keys(DROPS).sort((a, b) => a.localeCompare(b, "en", { numeric: true })).filter((r) => r !== DROP_RELEASE);
const open = (key: string, due_on: string) => row(key, due_on) as unknown as Record<string, unknown>;
const needsHim = async (day: string) => (await readBoard(fakeAdmin() as never, day)).tasks.filter((t) => t.status === "open" && t.dueOn <= day && waitsOnHim(t) && /^(drop|release):/.test(t.ruleKey ?? "")).map((t) => t.ruleKey);

describe("the owner's brief, on the releases this site carries", () => {
  // The morning of his note: 1.9's step was planned for November 19, 2.0's for December 6.
  const MORNING = "2026-12-31";

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(`${MORNING}T12:30:00Z`));
    state.rows = [];
    state.notes = [];
    state.asked = [];
    state.failing = "";
    return () => vi.useRealTimers();
  });

  it("no longer asks for any release but the one being made", async () => {
    expect(before.length).toBeGreaterThanOrEqual(2);
    state.rows = before.flatMap((r, i) => (["submit", "web", "stores", "after"] as Moment[]).map((m) => open(`drop:${r}:m:${m}`, i % 2 ? "2026-11-19" : "2026-12-06")));
    expect(await needsHim(MORNING)).toEqual([]);
    const strip = (await (await dueGET()).json()) as { overdue: number; today: number };
    const only = state.rows;
    state.rows = [];
    const none = (await (await dueGET()).json()) as { overdue: number; today: number };
    expect(strip).toEqual(none);
    state.rows = only;
    const month = (await (await boardGET(new Request("http://x/api?from=2026-11-01&to=2026-12-31"))).json()) as { tasks: { ruleKey: string; status: string }[] };
    const steps = month.tasks.filter((t) => t.ruleKey?.startsWith("drop:"));
    expect(steps).toHaveLength(before.length * 4);
    expect(steps.filter((t) => t.status === "open")).toEqual([]);
  });

  it("asks for one step of the release being made, and closes it when its pieces are ticked on any day", async () => {
    const mine = DROPS[DROP_RELEASE];
    const steps = (["submit", "web"] as Moment[]).filter((m) => mine.pieces.some((p) => p.moment === m));
    state.rows = steps.map((m, i) => open(`drop:${DROP_RELEASE}:m:${m}`, `2026-12-${20 + i}`));
    const first = mine.pieces.filter((p) => p.moment === steps[0]);
    if (first.some((p) => !p.waits && !p.sent)) expect(await needsHim(MORNING)).toEqual([`drop:${DROP_RELEASE}:m:${steps[0]}`]);
    // Ticked long ago, or on a day past the read: the marks are read whole, whatever their day.
    state.rows.push(...first.map((p, i) => ({ ...open(`drop:${DROP_RELEASE}:p:${p.id}`, i % 2 ? "2026-06-01" : "2027-06-01"), status: "done" })));
    expect(await needsHim(MORNING)).not.toContain(`drop:${DROP_RELEASE}:m:${steps[0]}`);
  });

  it("reads the marks only while a step of that release is open, and still asks when they cannot be read", async () => {
    state.rows = [open(`drop:${before.at(-1)}:m:web`, "2026-12-20")];
    await readBoard(fakeAdmin() as never, MORNING);
    expect(state.asked.some((a) => a.startsWith("admin_tasks drop:") || a === "patch_notes")).toBe(false);

    const step = DROPS[DROP_RELEASE].pieces.find((p) => !p.waits && !p.sent)?.moment;
    if (!step) return;
    state.rows = [open(`drop:${DROP_RELEASE}:m:${step}`, "2026-12-20")];
    state.failing = "drop:";
    const read = await readBoard(fakeAdmin() as never, MORNING);
    expect(read.error).toBeNull();
    expect(read.tasks.find((t) => t.ruleKey === `drop:${DROP_RELEASE}:m:${step}`)?.status).toBe("open");
  });
});
