import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

/**
 * The SSM board in the admin's switcher (his word, 2026-12-09: "distinct and shown here but SEPERATE.
 * so it shows up here and acts as a hyperlink, but the data is stored not on purifys public code and
 * website"). The switcher links to a route that sends the owner on; the board's own address lives only
 * in the server's SSM_BOARD_URL, never in this repository, which is public.
 */

const ROOT = path.resolve(__dirname, "../../..");
const read = (p: string) => fs.readFileSync(path.join(ROOT, p), "utf8");

function filesUnder(dir: string): string[] {
  const out: string[] = [];
  const walk = (d: string) => {
    for (const e of fs.readdirSync(path.join(ROOT, d), { withFileTypes: true })) {
      const rel = path.join(d, e.name);
      if (e.isDirectory()) walk(rel);
      else if (/\.(tsx?|mjs|js)$/.test(e.name)) out.push(rel);
    }
  };
  walk(dir);
  return out;
}

describe("the SSM board link", () => {
  it("is in the owner's switcher and opens through the owner-only route", () => {
    const shell = read("components/admin/AdminShell.tsx");
    expect(shell).toContain('href="/api/admin/ssm-board"');
    expect(shell).toContain(">SSM board<");
    const route = read("app/api/admin/ssm-board/route.ts");
    expect(route).toContain("getOwnerUser()");
    expect(route).toContain("process.env.SSM_BOARD_URL");
  });

  // His word, 2026-12-10: "there's actually no way for me to access the SSM board on mobile". The
  // switcher lives in the rail, which a phone does not draw; More's You rows carry the same row.
  it("is on a phone too: in More, under You, for the owner", () => {
    const shell = read("components/admin/AdminShell.tsx");
    const you = shell.slice(shell.indexOf("const phoneYou = ("), shell.indexOf("const Current = current.component;"));
    expect(you).toMatch(/\{isOwner \? \([\s\S]*<SsmBoardRow \/>[\s\S]*\) : null\}/);
    expect(shell).toMatch(/<SsmBoardRow menu onOpen=\{\(\) => setOpen\(false\)\} \/>/);
  });

  it("keeps the board's address out of the admin's code", () => {
    const places = ["components/admin", "app/admin", "app/api/admin", "lib/admin"].flatMap(filesUnder);
    const leaks = places.filter((f) => /claude\.ai\/artifact\/|claude\.ai\/code\/artifact\//.test(read(f)) && !f.endsWith("ssmBoardLink.test.ts"));
    expect(leaks).toEqual([]);
  });
});
