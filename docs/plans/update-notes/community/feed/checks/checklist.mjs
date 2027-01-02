// Writes ../../../checklist/44.json: where his note N44 is seen, in the newest build and in the one he had, with the made-up Community (sample.mjs) as
// plain answers. node checklist.mjs, and once more when the sample changes.
import fs from "node:fs"; import { community, DAY, NOW, ID } from "./sample.mjs";
const all = community(NOW), ask = (q = "") => ({ searchParams: new URLSearchParams(q) }); const posts = all["/api/community/posts"](ask()).posts.slice(0, 12);
const answers = { "/api/community/posts": { posts, nextCursor: null, hasMore: false }, "/api/community/mine": all["/api/community/mine"], "/api/campaigns/open": { open: true, parts: { many: true, pictures: false } }, "/api/campaigns": { campaigns: [] }, "/api/campaigns/circles": { circles: [], campaigns: [] } };
for (const id of [ID.long, ID.question]) answers[`/api/community/posts/${id}/replies`] = all[`/api/community/posts/${id}/replies`];
const base = { day: DAY, time: "09:20", answers };
// The old feed's card has no name of its own in the page: its replies are found by the words of its button, in the card that holds the post's title.
const shots = [
  { say: "Talk together, as it opens: the saint of the day and the announcements are rows now, and the posts come right after", open: "/community/", ...base },
  { say: "A post has a page of its own, with its replies and the field to answer at the foot", open: "/community/", ...base, do: [["tap", `css:article[data-post="${ID.long}"] .post-open`], ["wait", 900]], old: { do: [["words", "^For whoever is standing at the back$"], ["tap", "^7 replies$"], ["wait", 900]] } },
  { say: "A question to a priest: what clergy answered stands first", open: "/community/", ...base, do: [["tap", `css:article[data-post="${ID.question}"] .post-open`], ["wait", 900]], old: { do: [["words", "^My first visit on Sunday$"], ["tap", "^4 replies$"], ["wait", 900], ["words", "^My first visit on Sunday$"]] } },
];
const to = new URL("../../../checklist/44.json", import.meta.url).pathname; fs.writeFileSync(to, JSON.stringify({ shots }, null, 1) + "\n"); console.log(to, `${Math.round(fs.statSync(to).size / 1024)} KB`);
