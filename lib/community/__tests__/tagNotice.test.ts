import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { KIND_KEYS } from "@/components/community/NotificationsInbox";
import { fromPurify } from "@/lib/community/inbox";
import { notifyOfTag } from "@/lib/community/notify";
import { COMMUNITY_PUSH_KEYS } from "@/lib/push/copy";

/**
 * A post the owner tags tells its author Purify took it into account (2.1; his
 * word, 2026-12-11: "add a notifier that signifies that the users request has
 * been taken into account (send the user a notification after we tag their
 * post) (this post had been taken into account by Purify)").
 *
 * What would go wrong if this broke: a reader told twice, or every time the
 * owner tags and untags; the owner notified of his own post; a notice with no
 * words in some language; or a tag that tells nobody.
 */

const ROOT = process.cwd();
const read = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8");
const AUTHOR = "11111111-1111-4111-8111-111111111111";
const OWNER = "99999999-9999-4999-8999-999999999999";
const POST = "22222222-2222-4222-8222-222222222222";

function admin({ author = AUTHOR as string | null, told = false, title = "Please add a saint" as string | null, body = null as string | null } = {}) {
  const inserted: Record<string, unknown>[] = [];
  const client = {
    from(table: string) {
      if (table === "community_posts") {
        return { select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: author ? { user_id: author, title, body } : null, error: null }) }) }) };
      }
      if (table === "community_notifications") {
        return {
          select: () => ({ eq: () => ({ eq: () => ({ eq: () => ({ limit: async () => ({ data: told ? [{ id: "n1" }] : [], error: null }) }) }) }) }),
          insert: async (rows: Record<string, unknown>[]) => {
            inserted.push(...rows);
            return { error: null };
          },
        };
      }
      throw new Error(`no table ${table} here`);
    },
  };
  return { client: client as never, inserted };
}

describe("the notice that Purify took a post into account", () => {
  it("is written once to the post's author, from Purify, with the post's own words", async () => {
    const { client, inserted } = admin();
    expect(await notifyOfTag(client, POST, OWNER)).toBe(true);
    expect(inserted).toEqual([{ user_id: AUTHOR, kind: "tagged", post_id: POST, actor_name: "Purify", actor_handle: null, excerpt: "Please add a saint" }]);
  });

  it("takes the post's body when it has no title", async () => {
    const { client, inserted } = admin({ title: null, body: "Could you add the Optina Elders?" });
    await notifyOfTag(client, POST, OWNER);
    expect(inserted[0]?.excerpt).toBe("Could you add the Optina Elders?");
  });

  it("is never written twice for one post, however often it is tagged again", async () => {
    const { client, inserted } = admin({ told: true });
    expect(await notifyOfTag(client, POST, OWNER)).toBe(false);
    expect(inserted).toEqual([]);
  });

  it("is never written for the owner's own post, nor for a post that is gone", async () => {
    const own = admin({ author: OWNER });
    expect(await notifyOfTag(own.client, POST, OWNER)).toBe(false);
    expect(own.inserted).toEqual([]);
    const gone = admin({ author: null });
    expect(await notifyOfTag(gone.client, POST, OWNER)).toBe(false);
    expect(gone.inserted).toEqual([]);
  });

  it("is sent when the owner tags a post, after the tag is kept, and never when he untags it", () => {
    const route = read("app/api/community/tags/route.ts");
    const kept = route.indexOf(".upsert({ key: TAGS_KEY");
    const told = route.indexOf("if (tag) await notifyOfTag(admin, postId, user.id);");
    expect(kept).toBeGreaterThan(0);
    expect(told).toBeGreaterThan(kept);
  });

  it("stands under From Purify, with its words and its push in every language", () => {
    expect(fromPurify({ kind: "tagged" })).toBe(true);
    const keys = [KIND_KEYS.tagged, COMMUNITY_PUSH_KEYS.tagged.title, COMMUNITY_PUSH_KEYS.tagged.body];
    expect(keys).toEqual(["community.tookIntoAccount", "push.community.tagged", "push.community.body"]);
    const dir = path.join(ROOT, "lib/i18n/messages");
    const catalogs = fs.readdirSync(dir).filter((f) => f.endsWith(".json"));
    expect(catalogs.length).toBe(21);
    for (const file of catalogs) {
      const words = JSON.parse(fs.readFileSync(path.join(dir, file), "utf8")) as Record<string, string>;
      for (const key of keys) expect(words[key], `${file} ${key}`).toBeTruthy();
      expect(words["push.community.tagged"], file).toContain("Purify");
    }
  });
});
