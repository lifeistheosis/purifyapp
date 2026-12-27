// A new bookmark reaches the account, also when the account holds some of the list already: a trigger in the database
// hands each row to "on conflict do nothing" (docs/plans/v2.1/saved-places/). It takes no field of a place's index by
// name, so none can fall out of step; what it counts on is held here. Bookmarks alone (his yes, 2026-12-27): highlights
// and notes follow once the server remembers what was removed.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();
const migrations = join(root, "supabase/migrations");
const file = join(migrations, readdirSync(migrations).filter((f) => f.endsWith("_saved_places.sql")).at(-1) ?? "");
const bare = (sql: string) => sql.replace(/^\s*--.*$/gm, "");

/** Every .ts and .tsx file of the app, tests apart. */
function sources(dir: string): string[] {
  return readdirSync(join(root, dir), { withFileTypes: true, recursive: true })
    .filter((e) => e.isFile() && /\.tsx?$/.test(e.name) && !e.parentPath.includes("__tests__"))
    .map((e) => join(e.parentPath, e.name));
}

describe("saved places reach the account", () => {
  it("each bookmark is handed to the database's own rules, with the reader's own rights, and no highlight or note is", () => {
    const sql = bare(readFileSync(file, "utf8"));
    expect(sql).toContain("insert into public.bookmarks select new.* on conflict do nothing;");
    expect(sql.match(/create trigger [^;]*;/g)).toEqual([
      "create trigger saved_place_once before insert on public.bookmarks for each row execute function public.saved_place_once();",
    ]);
    expect(sql).toContain("security invoker set search_path = ''");
    expect(sql).not.toMatch(/security definer|\bgrant\b/i);
    // No place's field by name: an index that changes needs no change here.
    expect(sql).not.toMatch(/locator|coalesce/);
  });

  it("nothing in the app reads back a row it puts there, or names what it collides with: it would hear of none", () => {
    const calls = ["app", "lib", "components"].flatMap(sources).flatMap((f) => {
      const code = readFileSync(f, "utf8");
      return [...code.matchAll(/from\(\s*["'`](bookmarks|annotations)["'`]\s*\)\s*\.(insert|upsert)\([\s\S]*?;/g)].map((m) => m[0]);
    });
    expect(calls.length).toBe(3);
    for (const call of calls) {
      expect(call).not.toMatch(/\.select\(|\.single\(|onConflict/);
      if (call.includes(".upsert(")) expect(call).toContain("ignoreDuplicates: true");
    }
  });

  it("neither table has a column the database works out itself, which a row handed on whole cannot carry", () => {
    for (const f of readdirSync(migrations).filter((n) => n.endsWith(".sql"))) {
      for (const [statement] of bare(readFileSync(join(migrations, f), "utf8")).matchAll(/(create|alter) table [^;]*?public\.(bookmarks|annotations)\b[^;]*;/gi)) {
        expect(statement, f).not.toMatch(/generated always/i);
      }
    }
  });
});
