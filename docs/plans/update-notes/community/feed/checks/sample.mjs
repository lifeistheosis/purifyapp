// A full feed for the checks: made-up readers and plain words, one of everything a post can be. The verse is the app's own (data/bible/john/1.json).
// Given to the design's checks as `answers` (system/checks/lib.mjs), and to screens.mjs as "feed", "post", "question" and "quiet-post".
const H = 3_600_000;
const id = (n) => `51a2d1e5-0000-4000-8000-0000000001${String(n).padStart(2, "0")}`;
const rid = (n) => `61a2d1e5-0000-4000-8000-0000000001${String(n).padStart(2, "0")}`;
export const ID = { feast: id(1), notice: id(2), question: id(3), verse: id(4), long: id(5), short: id(6), campaign: id(7), mine: id(8), old: id(12) };

const FACE = { Anastasia: "/art/saints.v2.webp", Basil: "/art/quiet.webp", Nina: "/art/reading.v2.webp", "Fr. Seraphim": "/art/rule.webp", Thekla: "/art/chants.v2.webp", Catherine: "/art/parish.v2.webp", Purify: "/icon-192.png" };
const WEARS = { Anastasia: { author_decoration: "laurel", author_mark: "pro" }, Nina: { author_decoration: "pearls", author_mark: "plus" }, "Fr. Seraphim": { author_clergy: "priest" }, Purify: { author_verified: true, author_staff: true } };
const who = (name) => ({ author_name: name, author_handle: name.toLowerCase().replace(/[^a-z]+/g, ""), author_avatar: FACE[name] ?? null, author_verified: false, author_staff: false, author_mark: null, author_decoration: null, author_name_color: null, author_clergy: null, author_status: null, author_colors: null, ...(WEARS[name] ?? {}) });
const none = { title: null, body: null, quote_text: null, quote_source: null, quote_href: null, reply_count: 0, like_count: 0, dislike_count: 0, pinned_at: null, category: null, chapter_ref: null, feast_slug: null, feast_calendar: null, clergy_reply_count: 0, edited_at: null, removed_by_author: false, amen_count: 0, praying_count: 0, glory_count: 0 };
const LONG = "I moved here in the autumn and did not know a soul. The first Sunday I stood at the back and left before the coffee. The second Sunday a woman with a basket asked my name, and the third Sunday she asked for me by it.\n\nI write this for whoever is standing at the back this week. Stay for the coffee. It is not very good coffee, and nobody minds that you do not know when to stand.\n\nSince then I have been to two name days and one funeral, and I have learned to make the bread.";

const ROWS = (now) => [
  { id: ID.feast, ...who("Purify"), kind: "discussion", category: "feast", feast_slug: "seraphim-of-sarov", feast_calendar: "new", title: "Today we remember St. Seraphim of Sarov", body: "Share a thought, a prayer, or a line from their life that has stayed with you.", reply_count: 6, like_count: 14, h: 4, pinned: 4 },
  { id: ID.notice, ...who("Purify"), kind: "discussion", title: "A new home for Community", body: "The page is lighter now, and a post opens on a page of its own. Tell us what you think in the replies.", reply_count: 11, like_count: 23, h: 30, pinned: 20 },
  { id: ID.question, ...who("Basil"), kind: "discussion", category: "question", title: "My first visit on Sunday", body: "I have never been inside an Orthodox church. Is there anything I should know before I go?", reply_count: 4, like_count: 9, clergy_reply_count: 1, h: 1.2 },
  { id: ID.verse, ...who("Nina"), kind: "scripture", body: "I keep coming back to this one in the dark weeks of the year.", quote_text: "And the light shineth in darkness; and the darkness comprehended it not.", quote_source: "John 1:5", quote_href: "/bible/john/1/#v5", reply_count: 2, like_count: 12, h: 3 },
  { id: ID.long, ...who("Anastasia"), kind: "discussion", title: "For whoever is standing at the back", body: LONG, reply_count: 7, like_count: 31, edited: 5, h: 6 },
  { id: ID.short, ...who("Philip"), kind: "discussion", body: "My first week here. Glad to have found it.", reply_count: 3, like_count: 6, h: 9 },
  { id: ID.mine, ...who("Catherine"), kind: "discussion", title: "The Hours at work", body: "Does anyone keep the sixth hour on a lunch break? I have ten minutes and a bench.", reply_count: 5, like_count: 5, h: 20 },
  { id: id(9), ...who("Thekla"), kind: "discussion", title: "On keeping quiet", body: "I sat with one psalm this morning and left the rest for tomorrow.", reply_count: 1, like_count: 4, h: 26 },
  { id: id(10), ...who("Mark"), kind: "discussion", category: "question", title: "Lighting a candle", body: "Where do I put it, and may I light one for somebody who is not Orthodox?", reply_count: 2, like_count: 2, h: 31 },
  { id: id(11), ...who("Basil"), kind: "discussion", body: "Thank you to everyone who wrote last week. We found a place to stay.", reply_count: 0, like_count: 17, h: 40 },
  { id: ID.old, ...who("Purify"), kind: "discussion", category: "feast", feast_slug: "sylvester-of-rome", feast_calendar: "new", title: "Today we remember St. Sylvester of Rome", body: "Share a thought, a prayer, or a line from their life that has stayed with you.", reply_count: 3, like_count: 8, h: 54 },
  ...Array.from({ length: 24 }, (_, i) => { const n = ["Philip", "Thekla", "Nina", "Basil", "Mark", "Anastasia"][i % 6]; return { id: id(20 + i), ...who(n), kind: "discussion", title: i % 3 ? null : ["The bus to the early service", "A book for a long winter", "Bread for the first time"][(i / 3) % 3], body: ["We had our first meal together after the service, and nobody hurried home.", "Does anyone else read on the way to work? A short page is enough for a bus ride, and the longer ones wait for the evening.", "I put one thing down before I take up the next, and some weeks it goes better than others.", "Thank you for the answers last week."][i % 4], reply_count: i % 4, like_count: (i * 5) % 13, h: 60 + i * 7 }; }),
].map(({ h, edited, pinned, ...p }) => ({ ...none, ...p, created_at: new Date(now - h * H).toISOString(), edited_at: edited ? new Date(now - edited * H).toISOString() : null, pinned_at: pinned ? new Date(now - pinned * H).toISOString() : null }));

const REPLIES = {
  [ID.question]: [["Nina", "Wear what you would wear to a friend's table. Flat shoes, if you can.", 1.1, 4], ["Fr. Seraphim", "Come as you are, a little early, and stand where you can see. You are welcome to only look and listen. If you would like, tell me your name after, and I will show you the church.", 0.9, 11], ["Philip", "I was you three weeks ago. It was easier than I thought.", 0.7, 3], ["Anastasia", "@basil I will be by the candles on the left. Look for the green scarf.", 0.3, 2]],
  [ID.long]: [["Thekla", "I was at the back for two years. Thank you for this.", 5.5, 8], ["Mark", "The coffee really is not very good.", 5.1, 12], ["Nina", "Which bread? I am learning too.", 4.6, 1], ["Catherine", "I read this on the train and stayed for the coffee this morning.", 2, 6], ["Basil", "Good words for the start of a year.", 1.5, 0], ["Philip", "I will look for whoever stands at the back this Sunday.", 1, 5], ["Anastasia", "@nina the plain round one. I will write it down for you.", 0.5, 2]],
  [ID.feast]: [["Nina", "We have a small icon of this saint by the door. My grandmother carried it here in her coat.", 3.4, 7], ["Mark", "I am reading the life today, a little at each break.", 3, 2], ["Thekla", "His feast was the first I ever kept.", 2.2, 3], ["Basil", "Our church is named for him. Good feast to everyone there.", 2, 4], ["Philip", "New to me. Where do I begin?", 1.6, 0], ["Anastasia", "@philip with the life in the library, then the spiritual instructions.", 1, 3]],
};
const replies = (post, now) => (REPLIES[post] ?? [["Nina", "Glad you are here.", 2, 1], ["Basil", "Welcome.", 1, 0], ["Thekla", "Good to read this today.", 0.5, 2]]).map(([name, body, h, likes], i) => ({ id: `${rid(i + 1).slice(0, -6)}${post.slice(-2)}${String(i + 1).padStart(4, "0")}`, post_id: post, body, ...who(name), like_count: likes, dislike_count: 0, created_at: new Date(now - h * H).toISOString(), author_muted: false, edited_at: null, removed_by_author: false, amen_count: 0, praying_count: 0, glory_count: 0 }));

/** The answers of Community's own addresses for a day: what `answers` takes. `empty`, `down` and `signal` are its quiet states. */
export function community(now, { empty = false, mine = true } = {}) {
  const all = empty ? [] : ROWS(now), one = (u) => all.filter((p) => p.id === u.searchParams.get("post"));
  const out = {
    "/api/community/posts": (u) => u.searchParams.get("post") ? { posts: one(u) } : { posts: all.filter((p) => !u.searchParams.get("category") || p.category === u.searchParams.get("category")), nextCursor: null, hasMore: false },
    "/api/community/mine": { postIds: mine ? [ID.mine] : [], replyIds: [], reactions: { posts: mine ? { [ID.long]: 1 } : {}, replies: {} }, responses: { posts: mine ? { [ID.verse]: ["amen"] } : {}, replies: {} }, moderator: false, owner: false, tagged: [] },
    "/api/campaigns/open": { open: true, parts: {} },
  };
  for (const p of all) out[`/api/community/posts/${p.id}/replies`] = { replies: p.reply_count ? replies(p.id, now) : [] };
  return out;
}
/** The same Community, alive: a like, a candle, an answer, an edit, a deletion and a new post are kept and given back, as the
 *  server does. `log` holds every write, `next` the status the next write is answered with (a refusal), `down` cuts the line. */
export function living(now, o = {}) {
  const posts = ROWS(now), own = new Set([ID.mine]), ownReplies = new Set(), log = [], at = { next: null, down: false, n: 0 };
  const held = { p: { [ID.long]: 1 }, r: {} }, lit = { p: { [ID.verse]: ["amen"] }, r: {} };
  const threads = new Map(posts.map((p) => [p.id, p.reply_count ? replies(p.id, now) : []]));
  const fresh = Array.from({ length: 8 }, (_, i) => `71a2d1e5-0000-4000-8000-0000000001${String(i).padStart(2, "0")}`), told = Array.from({ length: 12 }, (_, i) => `81a2d1e5-0000-4000-8000-0000000001${String(i).padStart(2, "0")}`);
  const reply = (id) => [...threads.values()].flat().find((r) => r.id === id), stamp = () => new Date(now + ++at.n * 1000).toISOString();
  const body = (q) => { try { return q.postDataJSON() ?? {}; } catch { return {}; } };
  const write = (u, q, done) => { const b = body(q); log.push({ do: q.method(), to: u.pathname.replace(/\/$/, ""), ...b }); if (at.next) { const r = at.next; at.next = null; return { __status: r.status, ...r.body }; } return done(b); };
  const counted = (x, b, side, id) => { const was = held[side][id] ?? 0, to = b.target ?? 0; x.like_count += (to === 1) - (was === 1); held[side][id] = to || undefined; return { ok: true, mine: to || null, likeCount: x.like_count, dislikeCount: 0 }; };
  const KINDS = ["amen", "praying", "glory"], FIELD = { amen: "amen_count", praying: "praying_count", glory: "glory_count" };
  const out = {
    "/api/community/posts": (u, q) => {
      if (q.method() === "POST") return write(u, q, (b) => { const p = { ...none, ...who("Catherine"), id: fresh.shift(), kind: b.kind ?? "discussion", title: b.title || null, body: b.body || null, category: b.category ?? null, chapter_ref: b.chapterRef ?? null, created_at: stamp(), edited_at: null, ...(b.kind && b.kind !== "discussion" ? o.library?.(b) : null) }; posts.splice(posts.findIndex((x) => !x.pinned_at), 0, p); own.add(p.id); threads.set(p.id, []); return { ok: true, id: p.id }; });
      const one = u.searchParams.get("post"), kind = u.searchParams.get("category");
      return { posts: posts.filter((p) => (one ? p.id === one : !kind || p.category === kind)), nextCursor: null, hasMore: false };
    },
    "/api/community/mine": () => ({ postIds: [...own], replyIds: [...ownReplies], reactions: { posts: { ...held.p }, replies: { ...held.r } }, responses: { posts: { ...lit.p }, replies: { ...lit.r } }, moderator: Boolean(o.staff), owner: Boolean(o.owner), tagged: [] }),
    "/api/community/reactions": (u, q) => write(u, q, (b) => (b.postId ? counted(posts.find((p) => p.id === b.postId), b, "p", b.postId) : counted(reply(b.replyId), b, "r", b.replyId))),
    "/api/community/responses": (u, q) => write(u, q, (b) => { const side = b.postId ? "p" : "r", id = b.postId ?? b.replyId, x = b.postId ? posts.find((p) => p.id === id) : reply(id), mine = new Set(lit[side][id] ?? []); if (b.on !== mine.has(b.kind)) x[FIELD[b.kind]] = (x[FIELD[b.kind]] ?? 0) + (b.on ? 1 : -1); if (b.on) mine.add(b.kind); else mine.delete(b.kind); lit[side][id] = KINDS.filter((k) => mine.has(k)); return { ok: true, counts: Object.fromEntries(KINDS.map((k) => [k, x[FIELD[k]] ?? 0])), mine: lit[side][id] }; }),
    "/api/community/report": (u, q) => write(u, q, () => ({ ok: true })), "/api/community/block": (u, q) => write(u, q, () => ({ ok: true })), "/api/community/mute": (u, q) => write(u, q, () => ({ ok: true })), "/api/community/moderation": (u, q) => (q.method() === "GET" ? { waiting: 3, reports: 2, held: 1 } : write(u, q, (b) => { const p = posts.find((x) => x.id === b.id); if (p && b.action === "pin") p.pinned_at = stamp(); if (p && b.action === "unpin") p.pinned_at = null; return { ok: true }; })),
    "/api/campaigns/open": { open: true, parts: {} },
  };
  for (const id of [...posts.map((p) => p.id), ...fresh]) {
    out[`/api/community/posts/${id}`] = (u, q) => write(u, q, (b) => { const i = posts.findIndex((p) => p.id === id); if (q.method() === "DELETE") { const answered = (threads.get(id) ?? []).length > 0; if (answered) Object.assign(posts[i], { removed_by_author: true, title: null, body: null, author_name: "", author_handle: null, author_avatar: null }); else posts.splice(i, 1); return { ok: true, outcome: answered ? "withdrawn" : "deleted" }; } Object.assign(posts[i], { ...(b.title !== undefined ? { title: b.title } : {}), ...(b.body !== undefined ? { body: b.body } : {}), edited_at: stamp() }); return { ok: true, post: { title: posts[i].title, body: posts[i].body, edited_at: posts[i].edited_at } }; });
    out[`/api/community/posts/${id}/replies`] = (u, q) => q.method() === "GET" ? { replies: threads.get(id) ?? [] } : write(u, q, (b) => { const r = { id: told.shift(), post_id: id, body: b.body, ...who("Catherine"), like_count: 0, dislike_count: 0, created_at: stamp(), author_muted: false, edited_at: null, removed_by_author: false, amen_count: 0, praying_count: 0, glory_count: 0 }; (threads.get(id) ?? []).push(r); ownReplies.add(r.id); const p = posts.find((x) => x.id === id); if (p) p.reply_count += 1; return { ok: true, id: r.id }; });
  }
  for (const id of [...[...threads.values()].flat().map((r) => r.id), ...told]) out[`/api/community/replies/${id}`] = (u, q) => write(u, q, (b) => { const r = reply(id), list = threads.get(r.post_id); if (q.method() === "DELETE") { list.splice(list.indexOf(r), 1); const p = posts.find((x) => x.id === r.post_id); p.reply_count -= 1; return { ok: true, outcome: "deleted" }; } Object.assign(r, { body: b.body, edited_at: stamp() }); return { ok: true, reply: { body: r.body, edited_at: r.edited_at } }; });
  return { answers: out, log, at, posts, threads };
}
/** The day of the samples: the feast of St. Seraphim, January 2, 9:20 in New York. */
export const DAY = "2027-01-02";
export const NOW = Date.parse(`${DAY}T09:20:00-05:00`);
