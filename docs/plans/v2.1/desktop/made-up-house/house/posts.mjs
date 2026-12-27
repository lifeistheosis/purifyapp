// A few made-up posts by the made-up readers, so that Community has names to tap. The throwaway database only.
import { sql, ID } from "../walk/house.mjs";
const posts = [
  [31, "discussion", "On keeping quiet", "I sat with one psalm this morning and left the rest for tomorrow."],
  [34, "discussion", "Which akathist first?", "A friend asked me where to begin. What would you say?"],
  [40, "discussion", "Before the feast", "Come early, stay a little after, and light a candle for someone else."],
  [33, "discussion", null, "My first week here. Glad to have found it."],
  [32, "discussion", "The Hours at work", "Does anyone keep the sixth hour on a lunch break?"],
];
const text = (v) => (v === null ? "null" : `'${v.replace(/'/g, "''")}'`);
for (const [n, kind, title, body] of posts) {
  try {
    sql(`insert into public.community_posts (user_id, kind, title, body, author_name, author_handle, author_decoration, author_name_color, author_clergy, created_at)
      select p.id, ${text(kind)}, ${text(title)}, ${text(body)}, coalesce(nullif(p.display_name, ''), 'Reader'), p.handle, p.avatar_decoration, p.name_color, ${n === 40 ? "'priest'" : "null"}, now() - interval '${posts.length} hours'
      from public.profiles p where p.id = '${ID(n)}'`);
  } catch (e) { console.log(n, String(e.stderr ?? e).split("\n").slice(0, 2).join(" ")); }
}
console.log("posts:", sql("select count(*) from public.community_posts"), "| handles:", sql("select string_agg(handle || ' ' || coalesce(avatar_decoration, '-') || ' ' || coalesce(profile_effect, '-'), ', ') from public.profiles where handle is not null"));
