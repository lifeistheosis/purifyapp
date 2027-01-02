import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createContext, runInContext } from "node:vm";

import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * What stays on a browser's screen when several notices come. A browser shows
 * one notice of each name, and public/sw.js gave every notice without a name
 * the same one: an answer in Community took the place of word from Purify,
 * without a sound. The worker here is the real file, run on a made-up
 * browser, and the payloads are the ones the server sends it.
 */

type Shown = { title: string; tag: string; url: string };
const state = vi.hoisted(() => ({ toBrowser: null as null | ((payload: string) => void) }));

vi.mock("../providers/webpush", () => ({
  webPushConfigured: () => true,
  webPushProblem: () => null,
  webPushClient: async () => ({ sendNotification: async (_sub: unknown, payload: string) => state.toBrowser!(payload) }),
}));
vi.mock("../providers/apns", () => ({ apnsConfigured: () => false }));
vi.mock("../providers/fcm", () => ({ fcmConfigured: () => false }));
vi.mock("@/lib/security/ratelimit", () => ({ rateLimited: async () => false }));

import { sendCommunityPushes } from "@/lib/community/push";
import { NOTIFICATION_COPY, reminderCopy } from "../copy";
import { broadcast, sendWebPushOne } from "../send";

const SUB = { endpoint: "https://push.example/1", p256dh: "p", auth: "a" };
const admin = {
  from(table: string) {
    const rows = table === "profiles" ? [{ id: "anna", push_community: true, preferred_language: "en" }] : table === "push_subscriptions" ? [{ user_id: "anna", timezone: "UTC", ...SUB }] : [];
    const q: Record<string, unknown> = { then: (resolve: (v: unknown) => void) => resolve({ data: rows, error: null }) };
    for (const m of ["select", "in", "eq", "limit", "update", "delete"]) q[m] = () => q;
    return q;
  },
} as never;

/** The notices on the screen, as the browser keeps them: one of each tag, the newest last. */
let screen: Map<string, Shown>;
/** What made a sound: a notice that takes another's place makes none. */
let heard: string[];

beforeEach(() => {
  screen = new Map();
  heard = [];
  const on = new Map<string, (e: unknown) => void>();
  const self = {
    location: { origin: "https://purifyapp.net" },
    addEventListener: (name: string, fn: (e: unknown) => void) => void on.set(name, fn),
    registration: {
      showNotification: async (title: string, o: { tag: string; data: { url: string } }) => {
        if (!screen.has(o.tag)) heard.push(title);
        screen.delete(o.tag);
        screen.set(o.tag, { title, tag: o.tag, url: o.data.url });
      },
    },
  };
  runInContext(readFileSync(join(__dirname, "..", "..", "..", "public", "sw.js"), "utf8"), createContext({ self, URL, caches: {}, fetch: () => {}, console }));
  state.toBrowser = (payload) => on.get("push")!({ data: { json: () => JSON.parse(payload) }, waitUntil: () => {} });
});

const titles = () => [...screen.values()].map((n) => n.title);
const reply = (post: string) => sendCommunityPushes(admin, [{ user_id: "anna", kind: "reply", post_id: post }]);

describe("several notices in one browser", () => {
  it("keeps word from Purify when an answer comes, and the answer when more word comes", async () => {
    await broadcast(admin, { title: "New in the shop", body: "A cross.", url: "/shop" }, { webSubs: [SUB], tokens: [] });
    await reply("p1");
    await broadcast(admin, { title: "Purify 2.1 is here", body: "See what is new.", url: "/whats-new" }, { webSubs: [SUB], tokens: [] });
    await sendWebPushOne(admin, SUB, { kind: "morning", ...reminderCopy("morning") });
    expect(titles()).toEqual(["New in the shop", "Someone replied to your post", "Purify 2.1 is here", "Morning prayer"]);
    expect(heard).toHaveLength(4);
  });

  it("shows one notice for the answers under one post, and another for the next post's", async () => {
    await reply("p1");
    await reply("p1");
    await reply("p2");
    await sendCommunityPushes(admin, [{ user_id: "anna", kind: "mention", post_id: "p1" }]);
    expect([...screen.values()].map((n) => `${n.title} ${n.url}`)).toEqual([
      "Someone replied to your post /community#post-p1",
      "Someone replied to your post /community#post-p2",
      "Someone mentioned you /community#post-p1",
    ]);
    // The second answer under the first post is there, and made no sound of its own.
    expect(heard).toHaveLength(3);
  });

  it("still shows one morning prayer, never a week of them", async () => {
    for (let day = 0; day < 3; day++) await sendWebPushOne(admin, SUB, { kind: "morning", ...reminderCopy("morning") });
    expect(titles()).toEqual([NOTIFICATION_COPY.morning.title]);
  });
});
