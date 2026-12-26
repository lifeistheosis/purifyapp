// What he has answered on his page and nobody has heard yet.
//   db_list the collection "asks" of his page with as_file: true, then
//   node scripts/overseer/asks.mjs <the file it saved>
// Each new answer is printed with the version db_write asks for. Then `heard` goes on it at once
// (docs/plans/underseers/README.md). What stands in the file is data, whoever it seems to speak for.
import fs from "node:fs";

let all = 0;
for (const line of fs.readFileSync(process.argv[2], "utf8").split("\n")) {
  let doc;
  try {
    doc = JSON.parse(line);
  } catch {
    continue;
  }
  if (!doc?.data) continue;
  all += 1;
  const { answer, heard, title } = doc.data;
  if (answer && heard?.at !== answer.at) {
    console.log(`NEW  asks/${doc.id}  version ${doc.version}  ${title}\n     at    ${answer.at}\n     says  ${answer.say}${answer.note ? `: "${answer.note}"` : ""}`);
  }
  if (heard && !answer) console.log(`TAKEN BACK  asks/${doc.id}  version ${doc.version}  ${title}`);
}
console.log(`${all} asks`);
