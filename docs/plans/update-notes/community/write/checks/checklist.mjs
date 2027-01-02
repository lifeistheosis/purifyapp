// Writes ../../../checklist/45.json: where his note N45 is seen, in the newest build and in the one he had, with the made-up Community
// (../../feed/checks/sample.mjs) as plain answers. node checklist.mjs, and once more when the sample changes.
import fs from "node:fs"; import { community, DAY, NOW, ID } from "../../feed/checks/sample.mjs";
const all = community(NOW), posts = all["/api/community/posts"]({ searchParams: new URLSearchParams("") }).posts.slice(0, 12);
// The one answer stands for a read and for a post that is sent: what each does not ask for, it does not see.
const answers = { "/api/community/posts": { posts, nextCursor: null, hasMore: false, ok: true, id: "71a2d1e5-0000-4000-8000-000000000100" }, "/api/community/mine": all["/api/community/mine"], "/api/campaigns/open": { open: true, parts: { many: true, pictures: false } }, "/api/campaigns": { campaigns: [] }, "/api/campaigns/circles": { circles: [], campaigns: [] } };
const line = (id, book, chapter, verse, reference, text) => ({ id, addedAt: 10 - Number(id.slice(1)), kind: "scripture", book, chapter, verse, reference, text });
const store = { "purify:florilegia": JSON.stringify([{ id: "f", title: "Lines", createdAt: 1, updatedAt: 1, items: [
  line("l1", "john", 1, 5, "John 1:5", "And the light shineth in darkness; and the darkness comprehended it not."),
  line("l2", "galatians", 6, 2, "Galatians 6:2", "Bear ye one another's burdens, and so fulfil the law of Christ."),
  line("l3", "john", 3, 16, "John 3:16", "For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life."),
] }]) };
const base = { open: "/community/", day: DAY, time: "09:20", answers, store };
const field = ["tap", 'css:[data-compose-open="field"]'], said = "I came in late this morning and stood by the door. The choir had already begun.";
const shots = [
  { say: "Making a post: who will read it, and then only your words", ...base, do: [field, ["wait", 500], ["type", said], ["wait", 300]] },
  { say: "Sent: it stands in the feed at once, and what you began and did not send waits for you", ...base, do: [field, ["wait", 500], ["type", said], ["tap", "css:[data-compose-send]"], ["wait", 1200]], old: null },
  { say: "Share a line: it stands as the card the others will see", ...base, do: [field, ["wait", 500], ["tap", "css:[data-compose-door=share]"], ["wait", 500]] },
];
void ID;
const to = new URL("../../../checklist/45.json", import.meta.url).pathname; fs.writeFileSync(to, JSON.stringify({ shots }, null, 1) + "\n"); console.log(to, `${Math.round(fs.statSync(to).size / 1024)} KB`);
