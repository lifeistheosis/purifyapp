# The file sent as Supabase's own runner sends a migration: its statements one after another in one batch of the extended protocol, then the row that
# says it ran, and one Sync at the end (the CLI's ExecBatch). Usage: runner.py <port> <file> <version> [--break N]  (--break: statement N is made to fail)
import sys, re, psycopg
port, file, version = sys.argv[1:4]; brk = int(sys.argv[sys.argv.index("--break") + 1]) if "--break" in sys.argv else None
text = open(file).read()
def split(sql):
    out, cur, i, dollar = [], "", 0, None
    while i < len(sql):
        if dollar is None and sql.startswith("--", i):
            j = sql.find("\n", i); j = len(sql) if j < 0 else j; cur += sql[i:j]; i = j; continue
        m = re.match(r"\$\w*\$", sql[i:])
        if m and (dollar is None or m.group(0) == dollar):
            dollar = None if dollar else m.group(0); cur += m.group(0); i += len(m.group(0)); continue
        if sql[i] == ";" and dollar is None:
            out.append(cur.strip()); cur = ""; i += 1; continue
        cur += sql[i]; i += 1
    if cur.strip(): out.append(cur.strip())
    return [s for s in out if re.sub(r"--.*", "", s).strip()]
parts = split(text)
if brk is not None: parts[brk] = "select 1/0"
c = psycopg.connect(f"host=127.0.0.1 port={port} user=postgres dbname=postgres", autocommit=True); seen = []
c.add_notice_handler(lambda d: seen.append(f"{d.severity}: {d.message_primary}"))
try:
    with c.pipeline():
        cur = c.cursor()
        for p in parts: cur.execute(p, prepare=False)
        cur.execute("insert into supabase_migrations.schema_migrations(version, name, statements) values (%s, %s, %s)", (version, "saved_places", parts), prepare=False)
    print(len(parts), "statements went in")
except Exception as e:
    print("stopped:", type(e).__name__, str(e).splitlines()[0])
print("said:", seen or "nothing"); print("the connection stands", c.info.transaction_status.name)
c.close(); c = psycopg.connect(f"host=127.0.0.1 port={port} user=postgres dbname=postgres", autocommit=True)
print("triggers", c.execute("select count(*) from pg_trigger where tgname='saved_place_once'").fetchone()[0], "| recorded", c.execute("select count(*) from supabase_migrations.schema_migrations where version=%s", (version,)).fetchone()[0])
