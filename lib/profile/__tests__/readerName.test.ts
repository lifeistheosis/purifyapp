import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { NO_NAME, handleBeside, keptName, mayBeFromAddress, nameFacts, readerName, shownName } from "../readerName";
import { forgetNames, tidyNames } from "../readerNameServer";

const nameless = { email: "quiet.lamp@example.org", user_metadata: { full_name: "Quiet Lamp" } };
const chose = (display_name: string, email = "quiet.lamp@example.org") => ({ email, user_metadata: { display_name } });

describe("the name a reader goes by", () => {
  it("is the one they chose", () => {
    expect(readerName(chose("  Seraphim  "))).toBe("Seraphim");
    expect(readerName(chose("quiet.lamp"))).toBe("quiet.lamp");
    expect(readerName(chose("x".repeat(200)))).toHaveLength(80);
  });

  it("is Reader without one, whatever else the account says", () => {
    expect(readerName(nameless)).toBe(NO_NAME);
    expect(readerName(chose("   "))).toBe(NO_NAME);
    expect(readerName({ email: "quiet.lamp@example.org" })).toBe(NO_NAME);
    expect(readerName(null)).toBe(NO_NAME);
  });
});

describe("a name kept beside someone's words", () => {
  it("stands when they chose it, also when it is what their address begins with", () => {
    expect(keptName("quiet.lamp", nameFacts(chose("quiet.lamp")))).toBe("quiet.lamp");
    expect(keptName("seraphim", nameFacts(chose("seraphim")))).toBe("seraphim");
  });

  it("stands when it is an older one of theirs", () => {
    expect(keptName("seraphim", nameFacts(chose("Maria")))).toBe("seraphim");
  });

  it("is Reader when it is what an address of theirs begins with", () => {
    expect(keptName("quiet.lamp", nameFacts(nameless))).toBe(NO_NAME);
    expect(keptName("quiet.lamp", nameFacts(chose("Maria")))).toBe(NO_NAME);
    expect(keptName("Quiet.Lamp", nameFacts(nameless))).toBe(NO_NAME);
    expect(keptName("old.lamp", nameFacts({ ...chose("Maria"), identities: [{ identity_data: { email: "old.lamp@example.org" } }] }))).toBe(NO_NAME);
  });

  it("is Reader as well where a listed word in it was masked, or it was cut", () => {
    expect(keptName("quiet.***", nameFacts(chose("Maria")))).toBe(NO_NAME);
    expect(keptName("a".repeat(80), nameFacts(chose("Maria", `${"a".repeat(90)}@example.org`)))).toBe(NO_NAME);
  });

  it("is Reader for a reader who chose none and has changed their address since", () => {
    expect(keptName("old.lamp", nameFacts(nameless))).toBe(NO_NAME);
  });

  it("asks nobody about a name an address could not have given", () => {
    expect(mayBeFromAddress("Maria")).toBe(false);
    expect(mayBeFromAddress("maria of egypt")).toBe(false);
    expect(mayBeFromAddress("quiet.lamp")).toBe(true);
    expect(keptName("Maria", null)).toBe("Maria");
    expect(keptName("quiet.lamp", null)).toBe(NO_NAME);
    expect(keptName("", null)).toBe(NO_NAME);
  });
});

describe("what stands in a missing name's place", () => {
  it("is their handle as it is today, and Reader only without one", () => {
    expect(shownName(NO_NAME, "reader4821")).toBe("reader4821");
    expect(shownName(NO_NAME, null)).toBe(NO_NAME);
    expect(shownName("Maria", "reader4821")).toBe("Maria");
  });

  it("is said once: no handle beside the same handle", () => {
    expect(handleBeside("reader4821", "reader4821")).toBeNull();
    expect(handleBeside("Maria", "reader4821")).toBe("reader4821");
    expect(handleBeside("Maria", null)).toBeNull();
  });
});

describe("a list of them", () => {
  beforeEach(forgetNames);

  function admin(accounts: Record<string, unknown>, handles: Record<string, string> = {}) {
    const asked: string[] = [];
    let profileReads = 0;
    const client = {
      auth: {
        admin: {
          getUserById: async (id: string) => {
            asked.push(id);
            return accounts[id] ? { data: { user: accounts[id] }, error: null } : { data: { user: null }, error: { message: "not found" } };
          },
        },
      },
      from: () => ({
        select: () => ({
          in: async (by: "id" | "handle", wanted: string[]) => {
            profileReads += 1;
            return { data: Object.entries(handles).map(([handle, id]) => ({ handle, id })).filter((p) => wanted.includes(p[by])) };
          },
        }),
      }),
    };
    return { client: client as never, asked, reads: () => profileReads };
  }

  it("asks about each reader once, and only where the name could be from an address", async () => {
    const a = admin({ u1: nameless, u2: chose("seraphim") });
    const rows = () => [
      { user_id: "u1", author_name: "quiet.lamp" },
      { user_id: "u1", author_name: "quiet.lamp" },
      { user_id: "u2", author_name: "seraphim" },
      { user_id: "u3", author_name: "Maria" },
      { user_id: "u4", author_name: "gone" },
    ];
    const first = rows();
    await tidyNames(a.client, first, { name: "author_name", id: "user_id" });
    expect(first.map((r) => r.author_name)).toEqual([NO_NAME, NO_NAME, "seraphim", "Maria", NO_NAME]);
    expect(a.asked.sort()).toEqual(["u1", "u2", "u4"]);
    a.asked.length = 0;
    await tidyNames(a.client, rows(), { name: "author_name", id: "user_id" });
    expect(a.asked).toEqual(["u4"]);
  });

  it("finds readers by handle with one read, and none when the handles are known", async () => {
    const a = admin({ u1: nameless, u2: chose("seraphim") }, { reader1: "u1", seraphim: "u2" });
    const rows = [
      { actor_handle: "reader1", actor_name: "quiet.lamp" },
      { actor_handle: "seraphim", actor_name: "seraphim" },
      { actor_handle: null, actor_name: "quiet.lamp" },
      { actor_handle: null, actor_name: "Purify" },
    ];
    await tidyNames(a.client, rows, { name: "actor_name", handle: "actor_handle" });
    expect(rows.map((r) => r.actor_name)).toEqual(["reader1", "seraphim", NO_NAME, "Purify"]);
    expect(a.reads()).toBe(1);
  });

  it("tells two writers without a name apart in one talk, with one read and nobody asked", async () => {
    const a = admin({}, { reader4821: "u1", "lamp.lit": "u2" });
    const rows = [
      { user_id: "u1", author_name: NO_NAME },
      { user_id: "u2", author_name: NO_NAME },
      { user_id: "u1", author_name: NO_NAME },
      { user_id: "u3", author_name: NO_NAME },
      { user_id: "u4", author_name: "Maria" },
    ];
    await tidyNames(a.client, rows, { name: "author_name", id: "user_id" });
    expect(rows.map((r) => r.author_name)).toEqual(["reader4821", "lamp.lit", "reader4821", NO_NAME, "Maria"]);
    expect(a.reads()).toBe(1);
    expect(a.asked).toEqual([]);
  });

  it("takes the handle a post carries, with no read at all", async () => {
    const a = admin({});
    const rows = [{ author_name: NO_NAME, author_handle: "reader4821" }, { author_name: NO_NAME, author_handle: "lamp.lit" }];
    await tidyNames(a.client, rows, { name: "author_name", handle: "author_handle" });
    expect(rows.map((r) => r.author_name)).toEqual(["reader4821", "lamp.lit"]);
    expect(a.reads()).toBe(0);
  });

  it("says no handle a notice was written with once nobody has it", async () => {
    const a = admin({}, { reader4821: "u1" });
    const rows = [{ actor_name: NO_NAME, actor_handle: "reader4821" }, { actor_name: NO_NAME, actor_handle: "reader7" }];
    await tidyNames(a.client, rows, { name: "actor_name", handle: "actor_handle", handleAsWritten: true });
    expect(rows.map((r) => r.actor_name)).toEqual(["reader4821", NO_NAME]);
  });

  it("names nobody on what its writer deleted", async () => {
    const a = admin({ u1: nameless }, { reader4821: "u1" });
    const rows = [{ user_id: "u1", author_name: NO_NAME, status: "withdrawn" }];
    await tidyNames(a.client, rows, { name: "author_name", id: "user_id" });
    expect(rows[0].author_name).toBe(NO_NAME);
    expect(a.reads()).toBe(0);
  });

  it("keeps no handle in what is written", async () => {
    const a = admin({ u1: nameless }, { reader4821: "u1" });
    for (const name of ["quiet.lamp", "reader4821", NO_NAME]) {
      const row = { id: "u1", name };
      await tidyNames(a.client, [row], { name: "name", id: "id", toKeep: true });
      expect(row.name).toBe(NO_NAME);
    }
    expect(a.reads()).toBe(0);
  });

  it("takes a name chosen a moment ago", async () => {
    const accounts: Record<string, unknown> = { u1: nameless };
    const a = admin(accounts);
    await tidyNames(a.client, [{ id: "u1", name: "quiet.lamp" }], { name: "name", id: "id" });
    accounts.u1 = chose("seraphim");
    const now = [{ id: "u1", name: "seraphim" }];
    await tidyNames(a.client, now, { name: "name", id: "id" });
    expect(now[0].name).toBe("seraphim");
  });

  it("leaves a row without a name as it is, and never throws", async () => {
    const rows = [{ id: "u1", name: null as string | null }, null, { id: "u1", name: "quiet.lamp" }];
    await tidyNames({} as never, rows, { name: "name", id: "id" });
    expect(rows).toEqual([{ id: "u1", name: null }, null, { id: "u1", name: NO_NAME }]);
  });
});

describe("one place", () => {
  /** Where an address is cut at its @, and why that is no name for anyone else. */
  const ALLOWED = [
    "app/api/admin/eikon-box/packing/route.ts", // the owner's packing screen, which has the address itself
    "lib/admin/readers.ts", // the owner's list of readers, likewise
    "lib/accounts/saved.ts", // the reader's own device, to tell their accounts apart
    "lib/profile/handle.ts", // the handle's rule, which looks for it to leave it out
    "lib/profile/readerName.ts",
  ];
  const root = join(__dirname, "../../..");
  const files = (dir: string): string[] =>
    readdirSync(join(root, dir), { withFileTypes: true }).flatMap((e) =>
      e.name === "__tests__" || e.name === "node_modules" ? [] : e.isDirectory() ? files(`${dir}/${e.name}`) : /\.tsx?$/.test(e.name) ? [`${dir}/${e.name}`] : [],
    );

  it("nothing else makes a name from an address", () => {
    const cut = ["app", "components", "lib"].flatMap(files).filter((f) => /split\(\s*["'`]@["'`]\s*\)\s*(\[0\]|\.at\(0\))/.test(readFileSync(join(root, f), "utf8")));
    expect(cut.filter((f) => !ALLOWED.includes(f))).toEqual([]);
  });
});
