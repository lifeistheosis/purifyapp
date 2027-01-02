// A small database, kept in memory, that answers as the real one does through supabase-js: each statement by itself and
// whole, a moment as Postgres tells it, a second row of one name refused, and the free week's own functions, which here
// are the SQL of supabase/migrations/20261225151427_plus_week.sql said in TypeScript.
//
// `before` is asked ahead of each statement, so a test can hold it up, refuse it, or lose its answer.

export type Row = Record<string, unknown>;
export type Statement = { table: string; does: "read" | "insert" | "update" | "upsert" | "delete" | "call" };
type Failure = { code?: string; message: string };
type Answer = { data: unknown; error: Failure | null };
/** Null lets it through. "lost": it is done, and whoever asked does not hear so. */
export type Verdict = Failure | "lost" | null;

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const MOMENT = /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.(\d+))?(?:Z|[+-]\d\d:\d\d)$/;

/** A moment as Postgres tells it, to the millionth of a second. Anything else as it is. */
function told(v: unknown): unknown {
  const m = typeof v === "string" ? MOMENT.exec(v) : null;
  if (!m) return v;
  const parts = (m[1] ?? "").slice(0, 6).replace(/0+$/, "");
  return `${new Date(Date.parse(v as string)).toISOString().slice(0, 19)}${parts ? `.${parts}` : ""}+00:00`;
}
const stored = (row: Row): Row => Object.fromEntries(Object.entries(row).map(([k, v]) => [k, told(v)]));
const ms = (v: unknown) => (v ? Date.parse(String(v)) : NaN);

/** What no two rows of a table may share. */
const ONCE: Record<string, string> = { entitlements: "user_id", plus_events: "event_id", gifts: "id", email_sends: "dedupe_key", plus_lifetime: "user_id" };
/** A column that was never written is null. */
const EMPTY: Record<string, Row> = {
  entitlements: { is_supporter: false, plus_until: null, plus_source: null, pro_until: null, auto_renew: null, billing_issue_at: null, updated_at: null },
  gifts: { message: null, claimed_at: null },
  plus_weeks: { starts_at: null, ends_at: null, settled_at: null },
};

class Query implements PromiseLike<Answer> {
  private where: ((r: Row) => boolean)[] = [];
  private by: { col: string; up: boolean }[] = [];
  private span: [number, number] = [0, Infinity];
  private does: Statement["does"] = "read";
  private change: Row[] | Row = [];
  private on: { onConflict?: string; ignoreDuplicates?: boolean } = {};
  private one = false;

  constructor(private db: MadeUpDatabase, private table: string) {}

  private only(ok: (r: Row) => boolean) { this.where.push(ok); return this; }
  select() { return this; }
  returns() { return this; }
  order(col: string, how?: { ascending?: boolean }) { this.by.push({ col, up: how?.ascending !== false }); return this; }
  limit(n: number) { this.span = [0, n]; return this; }
  range(from: number, to: number) { this.span = [from, to + 1]; return this; }
  eq(col: string, v: unknown) { return this.only((r) => r[col] === told(v)); }
  neq(col: string, v: unknown) { return this.only((r) => r[col] !== told(v)); }
  is(col: string, v: unknown) { return this.only((r) => (r[col] ?? null) === v); }
  not(col: string, _how: "is", v: unknown) { return this.only((r) => (r[col] ?? null) !== v); }
  in(col: string, vs: readonly unknown[]) { return this.only((r) => vs.includes(r[col])); }
  gt(col: string, v: string) { return this.only((r) => ms(r[col]) > ms(v)); }
  gte(col: string, v: string) { return this.only((r) => ms(r[col]) >= ms(v)); }
  lt(col: string, v: string) { return this.only((r) => ms(r[col]) < ms(v)); }
  lte(col: string, v: string) { return this.only((r) => ms(r[col]) <= ms(v)); }
  contains(col: string, part: Row) { return this.only((r) => Object.entries(part).every(([k, v]) => (r[col] as Row | undefined)?.[k] === v)); }
  insert(rows: Row | Row[]) { this.does = "insert"; this.change = rows; return this; }
  update(patch: Row) { this.does = "update"; this.change = patch; return this; }
  upsert(rows: Row | Row[], on: { onConflict: string; ignoreDuplicates?: boolean }) { this.does = "upsert"; this.change = rows; this.on = on; return this; }
  delete() { this.does = "delete"; return this; }
  maybeSingle() { this.one = true; return this; }
  single() { this.one = true; return this; }

  private work(): Answer {
    const rows = this.db.rows(this.table);
    const hits = () => rows.filter((r) => this.where.every((ok) => ok(r)));
    const out = (found: Row[]): Answer => ({ data: this.one ? (found[0] ? { ...found[0] } : null) : found.map((r) => ({ ...r })), error: null });
    switch (this.does) {
      case "read": {
        const side = (a: Row, b: Row) => this.by.reduce((n, { col, up }) => n || String(a[col] ?? "").localeCompare(String(b[col] ?? "")) * (up ? 1 : -1), 0);
        return out(hits().sort(side).slice(...this.span));
      }
      case "delete": {
        const gone = hits();
        for (const r of gone) rows.splice(rows.indexOf(r), 1);
        return out(gone);
      }
      case "update":
        return out(hits().map((r) => this.db.write(this.table, r, this.change as Row)));
      default: {
        const done: Row[] = [];
        for (const row of [this.change].flat()) {
          const once = this.on.onConflict ?? ONCE[this.table];
          const was = once && row[once] !== undefined ? rows.find((r) => r[once] === row[once]) : undefined;
          if (!was) done.push(this.db.write(this.table, null, row));
          else if (this.does === "insert") return { data: null, error: { code: "23505", message: `duplicate key: ${once}` } };
          else if (!this.on.ignoreDuplicates) done.push(this.db.write(this.table, was, row));
        }
        return out(done);
      }
    }
  }

  then<A, B>(yes?: ((v: Answer) => A | PromiseLike<A>) | null, no?: ((e: unknown) => B | PromiseLike<B>) | null) {
    return this.db.ask({ table: this.table, does: this.does }, () => this.work()).then(yes, no);
  }
}

export class MadeUpDatabase {
  private tables = new Map<string, Row[]>();
  private made = 0;
  /** Asked ahead of each statement. */
  before: (what: Statement) => Verdict | Promise<Verdict> = () => null;
  /** How many statements it was asked, by table. */
  asked: Record<string, number> = {};

  constructor(readonly users: readonly string[]) {}

  /** Another one with the same rows. */
  copy(): MadeUpDatabase {
    const other = new MadeUpDatabase(this.users);
    other.tables = structuredClone(this.tables);
    other.made = this.made;
    return other;
  }

  /** The rows themselves, for a test to look at or to put there. */
  rows(table: string): Row[] {
    if (!this.tables.has(table)) this.tables.set(table, []);
    return this.tables.get(table) as Row[];
  }
  from(table: string) {
    return new Query(this, table);
  }
  rpc(name: string, args: Row = {}): PromiseLike<Answer> {
    if (name === "upsert_entitlement") {
      const { p_user_id: user_id, p_is_supporter: is_supporter, p_plus_until: plus_until, p_plus_source: plus_source, p_pro_until: pro_until } = args;
      return this.from("entitlements").upsert({ user_id, is_supporter, plus_until, plus_source, pro_until, updated_at: new Date().toISOString() }, { onConflict: "user_id" });
    }
    return this.ask({ table: name, does: "call" }, () => ({ data: null, error: null }));
  }
  auth = {
    admin: {
      getUserById: async (id: string) => ({ data: { user: { id, email: `${id.slice(0, 8)}@example.com` } }, error: null }),
      listUsers: async () => ({ data: { users: this.users.map((id) => ({ id, email: `${id.slice(0, 8)}@example.com`, user_metadata: {} })) }, error: null }),
    },
  };

  async ask(what: Statement, work: () => Answer): Promise<Answer> {
    this.asked[what.table] = (this.asked[what.table] ?? 0) + 1;
    const verdict = await this.before(what);
    if (verdict && verdict !== "lost") return { data: null, error: verdict };
    const answer = work();
    return verdict === "lost" ? { data: null, error: { message: "the answer was lost" } } : answer;
  }

  /** One row, changed where it stands or made. */
  write(table: string, was: Row | null, values: Row): Row {
    let next = { ...(was ?? { id: `${table}-${(this.made += 1)}`.padEnd(24, "0"), created_at: told(new Date().toISOString()), ...EMPTY[table] }), ...stored(values) };
    if (table === "entitlements") next = this.keepPlusWeek(next, was);
    if (was) return Object.assign(was, next);
    this.rows(table).push(next);
    return next;
  }

  /** The guard on the row: a week that waits begins once both days are past, and one that runs is not written away. */
  private keepPlusWeek(is: Row, was: Row | null): Row {
    const now = Date.now();
    const weeks = this.rows("plus_weeks").filter((w) => w.user_id === is.user_id);
    if (ms(is.plus_until) > now + HOUR || ms(is.pro_until) > now + HOUR) {
      const intoAWeek = was && is.plus_source === "comp" && was.plus_source !== "comp" && weeks.some((w) => ms(w.ends_at) === ms(is.plus_until));
      return intoAWeek ? { ...is, auto_renew: null } : is;
    }
    let until = Math.max(0, ...weeks.filter((w) => w.kind !== "added" && !w.settled_at && ms(w.ends_at) > now).map((w) => ms(w.ends_at)));
    if (!until) {
      const waits = weeks.filter((w) => w.kind === "kept" && !w.settled_at && !w.starts_at);
      if (waits.length) {
        until = now + waits.reduce((n, w) => n + Number(w.days), 0) * DAY;
        for (const w of waits) Object.assign(w, stored({ starts_at: new Date(now).toISOString(), ends_at: new Date(until).toISOString() }));
      }
    }
    return until ? { ...is, plus_until: told(new Date(until).toISOString()), plus_source: "comp", auto_renew: null } : is;
  }

  /** Every account gets a free week now: at once, after what they pay for, or as so many days more of what they were given. */
  startPlusWeek(offer: string, until: number, days = 7) {
    const now = new Date().toISOString();
    for (const user_id of this.users) {
      const row = this.rows("entitlements").find((e) => e.user_id === user_id);
      const access = Math.max(0, ...[row?.plus_until, row?.pro_until].map(ms).filter((d) => d > Date.now()));
      if (access >= Date.UTC(2090, 0)) continue;
      const kind = !access ? "running" : ["comp", "gift", "legacy", ""].includes(String(row?.plus_source ?? "")) ? "added" : "kept";
      const ends = kind === "running" ? until : kind === "added" ? access + days * DAY : null;
      const { plus_until = null, plus_source = null, auto_renew = null } = row ?? {};
      const week = { offer, user_id, kind, days, starts_at: kind === "kept" ? null : now, ends_at: ends && new Date(ends).toISOString(), had_row: !!row, prior_plus_until: plus_until, prior_plus_source: plus_source, prior_auto_renew: auto_renew };
      const kept = this.write("plus_weeks", null, week);
      if (kind === "running") this.write("entitlements", row ?? null, { user_id, plus_until: kept.ends_at, plus_source: "comp", auto_renew: null, updated_at: now });
      if (kind !== "added") continue;
      this.write("entitlements", row ?? null, { plus_until: kept.ends_at, updated_at: now });
      kept.settled_at = told(now);
    }
  }

  /** Every ten minutes: a week that is over gives the row back what stood there, if it is the week's still. */
  endPlusWeeks() {
    const now = new Date().toISOString();
    for (const w of this.rows("plus_weeks").filter((x) => x.kind === "running" && !x.settled_at && ms(x.ends_at) <= Date.now())) {
      w.settled_at = told(now);
      const rows = this.rows("entitlements");
      const row = rows.find((e) => e.user_id === w.user_id && e.plus_source === "comp" && e.plus_until === w.ends_at);
      if (!row) continue;
      if (!w.had_row && !row.pro_until && !row.is_supporter && !row.billing_issue_at) rows.splice(rows.indexOf(row), 1);
      else this.write("entitlements", row, { plus_until: w.prior_plus_until, plus_source: w.prior_plus_source, auto_renew: w.prior_auto_renew, updated_at: now });
    }
  }
}

/** Whoever chooses what comes next. */
type Chance = { int: (from: number, to: number) => number };

/** Several things at once, one statement at a time, in an order that is left to chance. */
export async function atOnce<T>(db: MadeUpDatabase, chance: Chance, jobs: readonly (() => Promise<T>)[]): Promise<T[]> {
  const waiting: (() => void)[] = [];
  const ahead = db.before;
  db.before = async (what) => {
    await new Promise<void>((go) => waiting.push(go));
    return ahead(what);
  };
  let done = false;
  const all = Promise.all(jobs.map((job) => job())).finally(() => (done = true));
  while (!done) {
    await new Promise((r) => setImmediate(r));
    if (waiting.length) waiting.splice(chance.int(0, waiting.length - 1), 1)[0]();
  }
  db.before = ahead;
  return all;
}
