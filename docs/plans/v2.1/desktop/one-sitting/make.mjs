// Makes one-paste.sql out of the reads that stand beside their plans, so that Edgar sits down once and pastes once.
// Supabase's editor shows the answer of the last statement alone, so several reads pasted together would answer one.
//   node docs/plans/v2.1/desktop/one-sitting/make.mjs
import { readFileSync, writeFileSync } from "node:fs";

const here = new URL("../", import.meta.url);
/** A file's one statement, without its notes at the head and its last semicolon. */
const read = (path) => {
  const text = readFileSync(new URL(path, here), "utf8").replace(/^(?:\s*--[^\n]*\n)+/, "").trim().replace(/;$/, "");
  if (/;\s*$/m.test(text) || !/^(with|select)\b/i.test(text)) throw new Error(`${path} is not one single read`);
  return text;
};
const parts = [
  ["the names", "names/look.sql", "place, rows, to_change, of_these_from_an_older_address"],
  ["the stores", "gift-days/what-the-stores-say.sql", "asked, store, answer, times"],
  ["the ropes", "page-true/ropes-look.sql", "since_it_came_back, from_before_1_6"],
];
const body = parts.map(([name, path, columns], i) =>
  `-- ${i + 1}. ${name}: docs/plans/v2.1/desktop/${path}\nselect ${i + 1} as part, row_number() over () as n, concat_ws(' | ', '${name}', ${columns}) as line from (\n${read(path)}\n) part_${i + 1}`);
body.push(`-- ${parts.length + 1}. The gift's own door marks a gift itself (pro-beside-plus/gift-door.md). It must say true.\nselect ${parts.length + 1}, 1, concat_ws(' | ', 'the server may mark a gift', has_table_privilege('service_role', 'public.gifts', 'UPDATE')::text)`);

writeFileSync(new URL("one-sitting/one-paste.sql", here), `-- For Edgar, in Supabase: SQL Editor, a new query, paste all of it, press Run. It only reads, changes nothing, and names nobody.
-- It answers with one box of text. Copy that box into the Overseer's chat. What it says is never written into a file, a
-- commit or a log. Made by make.mjs beside it, from the files it names: change those, never this one.
select string_agg(line, E'\\n' order by part, n) as copy_this from (
${body.join("\nunion all\n")}
) everything;
`);
