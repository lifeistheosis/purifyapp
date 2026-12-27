// The made-up readers and devices of the saved-places check. A device runs a version's own sync code (from its commit), with a storage
// and a clock of its own, against the true PostgREST and the repository's own row rules. Nothing here is real, and nothing leaves this machine.
import { execFileSync } from "node:child_process"; import { createRequire } from "node:module"; import crypto from "node:crypto"; import path from "node:path"; import fs from "node:fs";
export const HERE = import.meta.dirname, REPO = process.env.REPO ?? path.resolve(HERE, "../../../../.."); const need = createRequire(`${REPO}/package.json`); const ts = need("typescript");
export const { createClient } = need("@supabase/supabase-js");
export const DOOR = process.env.DOOR ?? "http://127.0.0.1:3299"; export const ROOM = process.env.HOUSE_ROOM ?? "/var/lib/postgresql/saved-places-check", PORT = process.env.HOUSE_PORT ?? "54432";
export const PSQL = ["-u", "postgres", "--", "psql", "-h", ROOM, "-p", PORT, "-U", "postgres", "-d", "postgres", "-X", "-q", "-A", "-t", "-v", "ON_ERROR_STOP=1"];
export const sql = (text) => { try { return execFileSync("runuser", [...PSQL, "-f", "-"], { input: text, maxBuffer: 1 << 28, stdio: ["pipe", "pipe", "pipe"] }).toString().trim(); } catch (e) { throw new Error(String(e.stderr ?? e.message).slice(0, 600)); } };
export const rows = (text) => JSON.parse(sql(`select coalesce(json_agg(t), '[]') from (${text}) t`) || "[]");
export const lit = (v) => (v === null || v === undefined ? "null" : `'${String(v).replace(/'/g, "''")}'`);

let failed = 0, passed = 0; const only = process.env.ONLY ? new RegExp(process.env.ONLY) : null;
export const say = (ok, what, more = "") => { if (ok) passed++; else failed++; console.log(`${ok ? "yes" : "NO "}  ${what}${more ? `   [${more}]` : ""}`); return ok; };
export const note = (what) => console.log(`     ${what}`);
export const done = () => { console.log(`\n${passed} yes, ${failed} no`); return failed; };
export const wanted = (name) => !only || only.test(name);

let n = 0; const born = `${process.pid}-${Date.now().toString(36)}`;
/** The builder's SQL in ("on"), out ("off"), or what stands ("state"). */
export const mend = (how) => execFileSync("bash", [path.join(HERE, "mend.sh"), how]).toString().trim();
/** A made-up reader with an account of their own. */
export function reader(name) { const id = crypto.randomUUID(), email = `${name}-${++n}-${born}@example.com`; sql(`insert into auth.users (id, email, encrypted_password) values ('${id}', ${lit(email)}, 'made-up-pass')`); return { id, email, name }; }
export async function token(who, door = DOOR) { const r = await fetch(`${door}/auth/v1/token?grant_type=password`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email: who.email, password: "made-up-pass" }) }); const b = await r.json(); if (!b.access_token) throw new Error(`no token for ${who.name}`); return b.access_token; }
export const SERVICE = "service-drawing", ANON = "drawing";
/** One request as PostgREST gets it: the answer's status, its body and its headers. */
export async function rest(bearer, method, where, { body, prefer, headers = {}, door = DOOR } = {}) {
  const r = await fetch(`${door}/rest/v1/${where}`, { method, headers: { "content-type": "application/json", authorization: `Bearer ${bearer}`, apikey: ANON, ...(prefer ? { prefer } : {}), ...headers }, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await r.text(); let b = null; try { b = text ? JSON.parse(text) : null; } catch { b = text; } return { status: r.status, body: b, headers: r.headers };
}

// ── A device ───────────────────────────────────────────────────────────────
const sources = new Map();
const fromGit = (commit, file) => { const k = `${commit}:${file}`; if (!sources.has(k)) { let s = null; try { s = commit === "work" ? fs.readFileSync(`${REPO}/${file}`, "utf8") : execFileSync("git", ["-C", REPO, "show", k], { maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "ignore"] }).toString(); } catch { /* not there */ } sources.set(k, s); } return sources.get(k); };
const built = new Map();
const find = (commit, base) => { for (const f of [base, `${base}.ts`, `${base}.tsx`, `${base}/index.ts`, `${base}.json`]) if (/\.\w+$/.test(f) && fromGit(commit, f) !== null) return f; return null; };
function code(commit, file) {
  const k = `${commit}:${file}`; if (!built.has(k)) { const src = fromGit(commit, file); built.set(k, file.endsWith(".json") ? `module.exports = ${src}` : ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true }, fileName: file }).outputText); } return built.get(k);
}
const REACT = { ...need("react"), useCallback: (f) => f, useMemo: (f) => f(), useRef: (v) => ({ current: v }), useState: (v) => [typeof v === "function" ? v() : v, () => {}], useSyncExternalStore: (_s, snap) => snap(), useEffect: (f) => { REACT.last = f(); } };
/**
 * A device in a reader's hand. `commit`: whose code it runs. `ahead`: how far its clock stands before the machine's, in days (move it with .later()).
 * `calls`: every request it sent and what came back.
 */
export async function device(who, { commit = "HEAD", door = DOOR, name = "device" } = {}) {
  const store = new Map(), clock = { ahead: 0 }, calls = [];
  const localStorage = { getItem: (k) => (store.has(String(k)) ? store.get(String(k)) : null), setItem: (k, v) => void store.set(String(k), String(v)), removeItem: (k) => void store.delete(String(k)), key: (i) => [...store.keys()][i] ?? null, clear: () => store.clear(), get length() { return store.size; } };
  const window = new EventTarget(); Object.assign(window, { localStorage, location: { href: "http://localhost/", pathname: "/", search: "" }, navigator: { userAgent: "made-up", language: "en", languages: ["en"] }, setTimeout, clearTimeout, matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }) }); window.window = window;
  const real = Date.now.bind(Date); class Clock extends Date { constructor(...a) { if (a.length) super(...a); else super(real() + clock.ahead); } static now() { return real() + clock.ahead; } }
  const bearer = await token(who, door);
  const supabase = createClient(door, ANON, { accessToken: undefined, auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }, global: { headers: { Authorization: `Bearer ${bearer}` }, fetch: async (u, init = {}) => { if (dev.offline) throw new TypeError("fetch failed"); if (dev.before) await dev.before(String(u), init); const r = await fetch(u, init); const t = await r.clone().text(); calls.push({ method: init.method ?? "GET", url: String(u).slice(door.length), prefer: new Headers(init.headers).get("prefer"), body: init.body ? JSON.parse(init.body) : undefined, status: r.status, said: r.status >= 400 ? t.slice(0, 200) : "" }); return r; } } });
  supabase.auth.getUser = async () => ({ data: { user: { id: who.id, email: who.email } }, error: null });
  const stubs = { react: REACT, "react/jsx-runtime": { jsx: () => null, jsxs: () => null, Fragment: null }, "@/lib/supabase/client": { createClient: () => supabase }, "@/lib/sync/gate": { canSyncPlaces: async () => true }, "@/lib/supabase/localSession": { readLocalSessionUser: () => ({ id: who.id }) } };
  const mods = new Map();
  const load = (spec, from) => {
    if (stubs[spec]) return stubs[spec];
    let base = null; if (spec.startsWith("@/")) base = spec.slice(2); else if (spec.startsWith(".")) base = path.posix.normalize(path.posix.join(path.posix.dirname(from), spec)); else return need(spec);
    if (stubs[`@/${base}`]) return stubs[`@/${base}`];
    const file = find(commit, base); if (!file) throw new Error(`not in ${commit}: ${spec} (from ${from})`);
    if (mods.has(file)) return mods.get(file).exports; const m = { exports: {} }; mods.set(file, m);
    new Function("require", "module", "exports", "window", "localStorage", "document", "navigator", "Date", "self", code(commit, file))((s) => load(s, file), m, m.exports, window, localStorage, { visibilityState: "visible", addEventListener() {}, removeEventListener() {}, documentElement: { classList: { add() {}, remove() {} }, dataset: {}, style: {} } }, window.navigator, Clock, window);
    return m.exports;
  };
  const B = load("@/lib/bookmarks", ""), SB = load("@/lib/sync/bookmarks", ""), SA = load("@/lib/sync/annotations", ""), V = load("@/lib/bible/annotations", ""), P = load("@/lib/saints/annotations", ""), T = load("@/lib/marks/textAnnotations", ""), TS = load("@/lib/sync/tombstones", "");
  const pending = { keys: new Set(), sweep: false, bookmarks: false };
  // What components/profile/SyncBridge.tsx hears; its half-second wait is settle() here.
  window.addEventListener("purify:bookmark", () => { pending.bookmarks = true; });
  window.addEventListener("purify:annotation", (e) => { if (e.detail?.source === SA.FROM_SYNC) return; const k = SA.annotationKeyOf(e.detail); if (k) pending.keys.add(k); else pending.sweep = true; });
  const { useBookmarks: list } = B; // the hook, run outside React by the stand-in above
  const dev = {
    who, name, commit, store, calls, clock, supabase, load, window, offline: false, before: null, bearer,
    later: (days) => { clock.ahead += days * 86_400_000; },
    list: () => JSON.parse(localStorage.getItem("purify:bookmarks") ?? "[]"),
    keys: () => dev.list().map((b) => TS.canonicalKey(b.kind, B.syncLocator(b) ?? { id: b.id })).sort(),
    toggle: (b) => list().toggle(b), removeAt: (loc) => list().removeByLocator(loc), remove: (id) => B.removeBookmark(id), restore: (b) => B.restoreBookmark(b),
    verse: (book, chapter, verse, v) => V.writeVerseAnnotation(book, chapter, verse, v), para: (...a) => P.writeParagraphAnnotation(...a), text: (place, v) => T.writeTextAnnotation(place, v),
    notes: () => Object.fromEntries([...store].filter(([k]) => /^purify:(bible|saint|text):/.test(k)).map(([k, v]) => [k, JSON.parse(v)])),
    /** A page of the app opens: the two-way sync SyncBridge runs. */
    open: async () => { await SB.syncBookmarks(); await SA.syncAnnotations(); },
    /** The pushes a change brings, half a second after it. */
    settle: async () => { const { bookmarks, sweep } = pending, keys = [...pending.keys]; pending.bookmarks = pending.sweep = false; pending.keys.clear(); if (dev.offline) return; /* sent, failed, and forgotten, as SyncBridge does */ if (bookmarks) await SB.pushAllLocalBookmarks(); if (sweep) await SA.pushAllLocalAnnotations(); if (keys.length) await SA.pushAnnotationKeys(keys); },
    sweepBookmarks: SB.pushAllLocalBookmarks, sweepNotes: SA.pushAllLocalAnnotations,
  };
  return dev;
}
/** What the server holds of a reader's, by the same key a device uses. */
const key = (kind, loc) => `${kind}|${Object.keys(loc).sort().map((k) => `${k}:${String(loc[k])}`).join("|")}`;
export const kept = (who, table = "bookmarks") => rows(`select * from public.${table} where user_id = '${who.id}' order by id`).map((r) => ({ ...r, key: key(r.kind, r.locator) }));
export const verse = (book, chapter, v) => ({ kind: "bible-verse", book, bookName: book, chapter, verse: v, label: `${book} ${chapter}:${v}` });
export const chapter = (book, c) => ({ kind: "bible-chapter", book, bookName: book, chapter: c, label: `${book} ${c}` });
export const section = (saintSlug, workSlug, sectionN) => ({ kind: "writing-section", saintSlug, saintName: saintSlug, workSlug, workTitle: workSlug, sectionN, sectionTitle: `§${sectionN}`, label: `${saintSlug}, ${workSlug}, ${sectionN}` });
