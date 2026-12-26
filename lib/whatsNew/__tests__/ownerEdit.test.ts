// His editing in place on /whats-new, and a line's before and after (2.0; his word of
// 2026-11-29 and his calls: him alone, pictures on any line; docs/plans/v2.0/whats-new-2.md).

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { toItems } from "@/components/whats-new/OwnerEdit";
import { NoteItemInput } from "@/lib/whatsNew/patchNoteShape";
import { itemKey, normaliseItem } from "@/lib/whatsNew/updateHierarchy";

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");
const BUCKET = "https://avbqyvjgcrucjwevwixt.supabase.co/storage/v1/object/public/whats-new/2026-11/a.jpg";
const pic = (src: string, alt = "the screen") => ({ src, alt });

describe("a line's pictures, as the routes take them", () => {
  it("takes a before and an after together, from the bucket or the site, each saying what it shows", () => {
    expect(NoteItemInput.safeParse({ category: "library", text: "A change.", before: pic(BUCKET), after: pic("/whats-new/after.jpg") }).success).toBe(true);
    expect(NoteItemInput.safeParse({ category: "library", text: "No pictures." }).success).toBe(true);
  });

  it("refuses half a pair, a picture from anywhere else, and a picture with no words", () => {
    expect(NoteItemInput.safeParse({ category: "library", text: "Half.", before: pic(BUCKET) }).success).toBe(false);
    expect(NoteItemInput.safeParse({ category: "library", text: "Elsewhere.", before: pic("https://example.com/a.jpg"), after: pic(BUCKET) }).success).toBe(false);
    expect(NoteItemInput.safeParse({ category: "library", text: "Another bucket.", before: pic(BUCKET.replace("whats-new", "shop")), after: pic(BUCKET) }).success).toBe(false);
    expect(NoteItemInput.safeParse({ category: "library", text: "Mute.", before: pic(BUCKET, " "), after: pic(BUCKET) }).success).toBe(false);
  });
});

describe("a line's pictures, read back from the table and the file", () => {
  it("ride with the line whole, and a half pair is dropped, never the line", () => {
    const whole = normaliseItem({ category: "fixes", text: "Seen.", before: pic(BUCKET), after: pic(BUCKET) });
    expect(whole).toEqual({ category: "fixes", text: "Seen.", before: pic(BUCKET), after: pic(BUCKET) });
    expect(normaliseItem({ category: "fixes", text: "Half.", before: pic(BUCKET) })).toEqual({ category: "fixes", text: "Half." });
    expect(normaliseItem({ category: "fixes", text: "Bad.", before: { src: 4 }, after: pic(BUCKET) })).toEqual({ category: "fixes", text: "Bad." });
  });

  it("make a line count as changed when they change, for the review queue", () => {
    const a = { category: "fixes" as const, text: "Seen.", before: pic(BUCKET), after: pic(BUCKET) };
    expect(itemKey(a)).not.toBe(itemKey({ category: "fixes", text: "Seen." }));
    expect(itemKey(a)).not.toBe(itemKey({ ...a, after: pic(BUCKET, "another") }));
  });

  it("go through the admin tab's own editor untouched", () => {
    const tab = read("components/admin/releases/notes.tsx");
    expect(tab).toContain("...(typeof it !== \"string\" && it.before && it.after ? { before: it.before, after: it.after } : {}),");
    expect(tab).toContain("...(it.before && it.after ? { before: it.before, after: it.after } : {})");
  });
});

describe("his editing in place", () => {
  it("saves a pair only whole, and only on a line filed under a category", () => {
    const lines = [
      { text: " Both. ", category: "library" as const, before: pic(BUCKET), after: pic(BUCKET) },
      { text: "Half.", category: "library" as const, before: pic(BUCKET), after: null },
      { text: "Unfiled.", category: "" as const, before: pic(BUCKET), after: pic(BUCKET) },
      { text: "   ", category: "fixes" as const, before: null, after: null },
    ];
    expect(toItems(lines)).toEqual([
      { category: "library", text: "Both.", before: pic(BUCKET), after: pic(BUCKET) },
      { category: "library", text: "Half." },
      "Unfiled.",
    ]);
  });

  it("is every admin's, the owner and each moderator, past the admin's own gate; anyone else is answered 403", () => {
    // First his alone; his word of 2026-11-29, "able to edit this screen on whats new when signed into a
    // moderator account", opens it to every admin (lib/admin/access.ts, getAdminUser: the admin list and
    // its second step), as the admin tab's patch notes, which the page's saves go through, already were.
    for (const route of ["app/api/admin/whats-new/route.ts", "app/api/admin/whats-new/picture/route.ts"]) {
      const code = read(route);
      expect(code, route).toContain("const editor = await getAdminUser();");
      expect(code, route).toContain('if (!editor) return NextResponse.json({ error: "Forbidden" }, { status: 403 });');
      expect(code, route).not.toContain("getOwnerUser");
    }
    expect(read("app/api/admin/patch-notes/actions/route.ts")).toContain("const admin = await getAdminUser();");
    expect(read("components/whats-new/OwnerEdit.tsx")).toContain("return j.editor && Array.isArray(j.notes) ? j.notes : null;");
    const send = read("app/api/admin/whats-new/picture/route.ts");
    expect(send).toContain("if (file.size > WHATS_NEW_MAX_BYTES)");
    expect(send).toContain(".upload(path, await file.arrayBuffer(), { contentType: file.type, upsert: false })");
  });

  it("asks only when someone is signed in, and draws nothing for anyone but him", () => {
    const door = read("components/whats-new/OwnerEdit.tsx");
    expect(door).toContain("if (!data.session) return null;");
    expect(door).toContain('fetch("/api/admin/whats-new", { cache: "no-store" })');
    expect(door).toContain("if (!note) return null;");
    // Saved through the admin tab's own route, so the two cannot disagree.
    expect(door).toContain('fetch("/api/admin/patch-notes/actions", {');
    expect(door).toContain('action: "note-upsert", id: note.id');
  });

  it("stands on the page and not in the admin tab's preview", () => {
    // The newest release on What's new, and every one before it on Earlier updates (2.1, round 12, 8).
    // From 2.1 the newest note stands open on the page, and his door under it; a note of the old form keeps its card.
    expect(read("app/(app)/whats-new/page.tsx")).toContain("{newest && board ? <OwnerEditDoor version={newest.version} /> : null}");
    expect(read("app/(app)/whats-new/page.tsx")).toContain("<ReleaseDetails entry={newest} editable />");
    expect(read("app/(app)/whats-new/earlier/page.tsx")).toContain("<ReleaseDetails key={entry.version} entry={entry} when={when} editable />");
    expect(read("components/admin/releases/notes.tsx")).not.toMatch(/<ReleaseDetails[^>]*editable/);
  });
});

describe("a frame that cannot reach its pictures", () => {
  it("draws nothing, never an empty frame (the pre-build gate's rule 2)", () => {
    const frame = read("components/whats-new/BeforeAfter.tsx");
    expect(frame).toContain("if (broken) return null;");
    expect(frame.match(/onError=\{\(\) => setBroken\(true\)\}/g)).toHaveLength(2);
  });
});

describe("the bucket", () => {
  it("is recorded as the SQL he ran, and runs again as nothing", () => {
    const sql = read("supabase/migrations/20261129092441_whats_new_bucket.sql");
    expect(sql).toContain("insert into storage.buckets (id, name, public)");
    expect(sql).toContain("values ('whats-new', 'whats-new', true)");
    expect(sql).toContain("on conflict (id) do nothing;");
  });
});
