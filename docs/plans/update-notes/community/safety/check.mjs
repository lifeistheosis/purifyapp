// What must be true of reports and removals before posting grows (N58, round 1), asked one by one of a made-up house
// (docs/plans/v2.1/desktop/made-up-house/) through the addresses the apps call. The rest of its lines are with the Overseer.
// It writes and deletes in that house, so it refuses any other.
//   WEB_PORT=3100 HOUSE=<folder of the running house> node check.mjs        yes, or NOT YET, for each line; it ends with 1 while any is not yet
import fs from "node:fs"; import { execFileSync } from "node:child_process";
const WEB = `http://localhost:${process.env.WEB_PORT ?? 3100}`, DOOR = "http://127.0.0.1:3199", HOUSE = process.env.HOUSE ?? "/home/user/house/house";
const READERS = JSON.parse(fs.readFileSync(`${HOUSE}/readers.json`, "utf8")), tokens = {};
const sql = (q) => execFileSync("psql", ["-h", "/var/lib/postgresql/house", "-p", process.env.HOUSE_PORT ?? "54332", "-U", "postgres", "-d", "postgres", "-v", "ON_ERROR_STOP=1", "-Atc", q], { stdio: ["ignore", "pipe", "pipe"] }).toString().trim();
if (!Object.values(READERS).every((r) => r.email.endsWith("@example.com"))) throw new Error("These are not made-up readers.");
const token = async (r) => (tokens[r] ??= (await (await fetch(`${DOOR}/auth/v1/token?grant_type=password`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email: READERS[r].email, password: "made-up-pass" }) })).json()).access_token);
const ask = async (r, method, path, body) => { const res = await fetch(WEB + path, { method, headers: { origin: "https://localhost", "content-type": "application/json", "x-forwarded-for": `10.1.1.${r ? READERS[r].id.slice(-2) : 9}`, ...(r ? { authorization: `Bearer ${await token(r)}` } : {}) }, body: body ? JSON.stringify(body) : undefined }); const t = await res.text(); let j = {}; try { j = JSON.parse(t); } catch {} return { status: res.status, body: j ?? {}, text: t }; };
const id = (r) => READERS[r].id, A = "catherine", B = "freeweek", MOD = "ambassador", WITNESS = "plus", OTHERS = ["plus", "ended"];
const wait = (ms) => new Promise((f) => setTimeout(f, ms));
const clean = () => sql(`delete from community_reports; delete from community_text_holds; delete from community_mod_log; delete from community_notifications; delete from rate_limits; delete from community_posts where title like 'check:%'`);
const post = async (r, title, body) => (await ask(r, "POST", "/api/community/posts", { kind: "discussion", title: `check: ${title}`, body })).body.id;
const inFeed = async (r, p, q = "") => ((await ask(r, "GET", `/api/community/posts${q}`)).body.posts ?? []).some((x) => x.id === p);
const refused = (r) => r.status >= 400; let open = 0;
const must = (what, ok) => { if (!ok) open++; console.log(`${ok ? "yes     " : "NOT YET "} ${what}`); };
clean(); sql(`insert into user_badges (user_id, badge) values ('${id(MOD)}', 'moderator') on conflict do nothing`);

console.log("\nReports");
const p1 = await post(B, "one", "Words for the check."); await inFeed(WITNESS, p1);
await ask(A, "POST", "/api/community/report", { postId: p1, reason: "unkind" }); await ask(A, "POST", "/api/community/report", { postId: p1, reason: "unkind" });
must("a reader's two reports of one thing count once", sql(`select count(*) from community_reports where post_id='${p1}'`) === "1");
for (const r of OTHERS) await ask(r, "POST", "/api/community/report", { postId: p1, reason: "unkind" }); await wait(1200);
must("enough readers' reports hide a post", sql(`select status from community_posts where id='${p1}'`) === "held");
must("what is hidden is gone at the next look", !(await inFeed(WITNESS, p1)));
const q = (await ask(MOD, "GET", "/api/community/moderation")).body; must("a moderator finds one card for it, not one for each report", (q.holds ?? []).filter((h) => h.post?.id === p1).length + (q.reports ?? []).filter((r) => r.post_id === p1).length === 1);
const p2 = await post(B, "two", "More words for the check."); await inFeed(WITNESS, p2); await ask(MOD, "POST", "/api/community/moderation", { action: "remove_post", id: p2, reason: null, reason_code: "unkind" });
must("what a moderator removes is gone at the next look", !(await inFeed(WITNESS, p2)));
must("its writer is told why", sql(`select count(*) from community_notifications where user_id='${id(B)}' and kind='removed' and reason='unkind'`) === "1");

clean(); console.log(open ? `\n${open} not yet.` : "\nAll true."); process.exit(open ? 1 : 0);
