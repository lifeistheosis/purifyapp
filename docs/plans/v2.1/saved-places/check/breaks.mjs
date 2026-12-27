// The new test's guards, broken one by one in a tree of my own: each must be noticed.
import fs from "node:fs"; import path from "node:path"; import { spawnSync } from "node:child_process";
const T = path.resolve(process.argv[2] ?? "."); // a tree of its own, with the SQL as a migration and the new test in it
 const mig = fs.readdirSync(`${T}/supabase/migrations`).find((f) => f.endsWith("_saved_places.sql")); const SQL = `supabase/migrations/${mig}`;
const run = () => spawnSync("npx", ["vitest", "run", "lib/sync/__tests__/savedPlaces.test.ts"], { cwd: T, encoding: "utf8" }).status;
const cases = [
  ["the function runs with the owner's rights", SQL, (s) => s.replace("security invoker", "security definer")],
  ["its search path is left open", SQL, (s) => s.replace(" set search_path = ''", "")],
  ["bookmarks are put in without 'on conflict'", SQL, (s) => s.replace("insert into public.bookmarks select new.* on conflict do nothing;", "insert into public.bookmarks select new.*;")],
  ["annotations lack their trigger", SQL, (s) => s.replace(/create trigger saved_place_once before insert on public\.annotations[^;]*;/, "")],
  ["a field of a place is named", SQL, (s) => s.replace("return null;", "if new.locator is null then return new; end if; return null;")],
  ["a right is given", SQL, (s) => s.replace("commit;", "grant execute on function public.saved_place_once() to anon;\ncommit;")],
  ["the bookmarks' sending reads its rows back", "lib/sync/bookmarks.ts", (s) => s.replace(".upsert(rows, { ignoreDuplicates: true })", ".upsert(rows, { ignoreDuplicates: true }).select()")],
  ["the bookmarks' sending writes over what is there", "lib/sync/bookmarks.ts", (s) => s.replace(".upsert(rows, { ignoreDuplicates: true })", ".upsert(rows)")],
  ["the notes' sending names what it collides with", "lib/sync/annotations.ts", (s) => s.replace("{ ignoreDuplicates: true }", '{ ignoreDuplicates: true, onConflict: "id" }')],
  ["a new place in the app puts a note in and reads it back", "lib/sync/kept.ts", (s) => `${s}\nexport const zz = (c: { from: (t: string) => { insert: (r: object) => { select: () => unknown } } }) => c.from("annotations").insert({}).select();\n`],
  ["a column the database works out is added", "supabase/migrations/20991231000000_zz.sql", () => "alter table public.bookmarks add column book text generated always as (locator->>'book') stored;\n"],
];
if (run() !== 0) { console.log("the test does not pass before anything is broken"); process.exit(1); } console.log("before anything is broken: passes");
let missed = 0; for (const [what, file, f] of cases) { const p = path.join(T, file), had = fs.existsSync(p), was = had ? fs.readFileSync(p, "utf8") : ""; const now = f(was); if (now === was) { console.log(`NOT BROKEN (nothing changed): ${what}`); missed++; continue; } fs.rmSync(p, { force: true }); fs.writeFileSync(p, now); const seen = run() !== 0; fs.rmSync(p); if (had) fs.writeFileSync(p, was); if (!seen) missed++; console.log(`${seen ? "noticed" : "MISSED "}  ${what}`); }
console.log(run() === 0 ? "put back: passes" : "put back: DOES NOT PASS"); console.log(`${cases.length - missed} of ${cases.length} noticed`);
