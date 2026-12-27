// A reader's name is written to both places it is read from, and an error from either is said (lib/profile/displayName.ts).
import { beforeEach, describe, expect, it, vi } from "vitest";

const said = { auth: null as string | null, row: null as string | null, user: { id: "u1" } as { id: string } | null };
const wrote: unknown[] = [];
vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({
    auth: {
      updateUser: async (v: unknown) => {
        wrote.push(v);
        return { data: { user: said.user }, error: said.auth ? { message: said.auth } : null };
      },
    },
    from: (table: string) => ({
      update: (v: Record<string, unknown>) => ({
        eq: async (col: string, id: string) => {
          wrote.push([table, v.display_name, col, id]);
          return { error: said.row ? { message: said.row } : null };
        },
      }),
    }),
  }),
}));

describe("a reader's name", () => {
  beforeEach(() => {
    Object.assign(said, { auth: null, row: null, user: { id: "u1" } });
    wrote.length = 0;
  });

  it("goes to the account and to the reader's own row", async () => {
    const { saveDisplayName } = await import("@/lib/profile/displayName");
    await saveDisplayName("Anna");
    expect(wrote).toEqual([{ data: { display_name: "Anna" } }, ["profiles", "Anna", "id", "u1"]]);
  });

  it("is an error when either refuses, or when nobody is signed in", async () => {
    const { saveDisplayName } = await import("@/lib/profile/displayName");
    said.auth = "no";
    await expect(saveDisplayName("Anna")).rejects.toThrow("no");
    said.auth = null;
    said.row = "denied";
    await expect(saveDisplayName("Anna")).rejects.toThrow("denied");
    said.row = null;
    said.user = null;
    await expect(saveDisplayName("Anna")).rejects.toThrow("Not signed in.");
  });
});
