import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { planLifecycle, type LifecycleRow } from "@/lib/email/lifecyclePlan";

/**
 * A free week of Plus for every account (his word, 2026-12-25;
 * supabase/migrations/*_plus_week.sql) may not make the daily job write to
 * every account: "Your Plus has ended" goes to whoever's date passed in the
 * last two days, and "come back" a month later. So the rows are put back when
 * the week ends, and renewal reads as unknown while it runs. The database's
 * side of it, on a real Postgres, is docs/plans/v2.1/free-week/sqltest.mjs.
 */
const DAY = 86_400_000;
const START = Date.parse("2026-12-25T18:00:00Z");
const END = Date.parse("2027-01-02T04:59:00Z");
const PUT_BACK = END + 10 * 60_000; // the timer runs every ten minutes
const iso = (t: number) => new Date(t).toISOString();

const row = (over: Partial<LifecycleRow>): LifecycleRow => ({ user_id: "reader", plus_until: null, pro_until: null, plus_source: null, auto_renew: null, billing_issue_at: null, ...over });
const theWeek = row({ plus_until: iso(END), plus_source: "comp" });

/** Every email the job plans, run each day at 11:00 UTC as it is, from the start to five weeks after the end. */
function planned(rowOn: (t: number) => LifecycleRow | null): string[] {
  const seen = new Set<string>();
  for (let t = Date.parse("2026-12-26T11:00:00Z"); t < END + 38 * DAY; t += DAY) {
    const r = rowOn(t);
    for (const p of planLifecycle({ rows: r ? [r] : [], openDrops: [], claimedBy: new Map(), now: new Date(t) })) seen.add(p.kind);
  }
  return [...seen].sort();
}

describe("a free week of Plus writes to nobody", () => {
  it("a reader who never had Plus: their row goes, and no email is planned", () => {
    expect(planned((t) => (t < PUT_BACK ? theWeek : null))).toEqual([]);
  });

  it("a member who left long ago: their old row comes back, and nothing new is planned", () => {
    const old = row({ plus_until: iso(START - 80 * DAY), plus_source: "google", auto_renew: false });
    expect(planned(() => old)).toEqual([]);
    expect(planned((t) => (t < PUT_BACK ? theWeek : old))).toEqual([]);
  });

  it("left to lapse, the week would have written to every account twice: why the rows are put back", () => {
    expect(planned(() => theWeek)).toEqual(["plus_ended", "winback"]);
  });

  it("with an old member's renewal still off, it would warn them three days before: why it is emptied", () => {
    expect(planned((t) => (t < PUT_BACK ? { ...theWeek, auto_renew: false } : null))).toEqual(["plus_ending"]);
  });

  it("the week ends hours before the daily job, and the file gives nothing by itself", () => {
    const folder = path.join(process.cwd(), "supabase/migrations");
    const sql = fs.readFileSync(path.join(folder, fs.readdirSync(folder).find((f) => f.endsWith("_plus_week.sql"))!), "utf8");
    const code = sql.split("\n").filter((l) => !l.trimStart().startsWith("--")).join("\n");
    expect(sql).toContain("'2027-01-02 04:59:00+00'");
    expect(code).not.toMatch(/(select|perform)[^;]*start_plus_week\(/);
    expect(code).toContain("auto_renew = null");
    expect(code).toMatch(/set plus_until = w\.prior_plus_until,\s+plus_source = w\.prior_plus_source,\s+auto_renew = w\.prior_auto_renew/);
  });

  it("should the timer fail, the email log refuses those three emails as already sent, and no other", () => {
    const folder = path.join(process.cwd(), "supabase/migrations");
    const sql = fs.readFileSync(path.join(folder, fs.readdirSync(folder).find((f) => f.endsWith("_plus_week.sql"))!), "utf8");
    expect(sql).toMatch(/new\.kind in \('plus_ending', 'plus_ended', 'winback'\)/);
    expect(sql).toMatch(/before insert on public\.email_sends/);
    // The ledger reads this one error as "someone already sent it"; any other would hold up the job (lib/email/ledger.ts).
    expect(sql).toContain("using errcode = 'unique_violation'");
    expect(fs.readFileSync(path.join(process.cwd(), "lib/email/ledger.ts"), "utf8")).toContain('const UNIQUE_VIOLATION = "23505"');
  });

  it("what the owner pastes is the file itself, without its comments, and the one line that starts it", () => {
    const folder = path.join(process.cwd(), "supabase/migrations");
    const sql = fs.readFileSync(path.join(folder, fs.readdirSync(folder).find((f) => f.endsWith("_plus_week.sql"))!), "utf8");
    const paste = fs.readFileSync(path.join(process.cwd(), "docs/plans/v2.1/free-week/paste.sql"), "utf8");
    const code = sql.split("\n").filter((l) => l.trim() && !l.trimStart().startsWith("--")).join("\n");
    expect(paste).toBe(`${code}\n\nselect * from public.start_plus_week('christmas-2026', '2027-01-02 04:59:00+00');\n`);
  });
});
