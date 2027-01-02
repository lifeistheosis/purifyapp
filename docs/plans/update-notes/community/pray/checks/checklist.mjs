// Writes ../../../checklist/46.json: where his note N46 is seen, in the newest build and in the one he had, with the made-up people (sample.mjs) as
// plain answers. node checklist.mjs, and once more when the sample changes.
import fs from "node:fs";

import { community, NOW } from "../../feed/checks/sample.mjs";
import { DAY, ID, praying } from "./sample.mjs";

const p = praying(), ask = { searchParams: new URLSearchParams() }, get = { method: () => "GET" };
const plain = (key) => (typeof p.answers[key] === "function" ? p.answers[key](ask, get) : p.answers[key]);
const answers = { "/api/community/mine": community(NOW)["/api/community/mine"] };
for (const key of ["/api/campaigns/open", "/api/campaigns", "/api/campaigns/mine", "/api/campaigns/circles", `/api/campaigns/${ID.maria}`, `/api/campaigns/${ID.maria}/thread`]) answers[key] = plain(key);
const base = { day: DAY, time: "20:40", answers };
const shots = [
  { say: "Pray together, as it opens: one short prayer for everyone at nine, then who is asked for, by name", open: "/community/#pray", ...base },
  { say: "One person: the icon of the need, the words of whoever asks, the Church's prayer with the name in it, and Amen", open: `/campaigns/detail/?id=${ID.maria}`, ...base },
  { say: "Asking for prayers is one calm page: a first name, a few words, and rows that already say what most would choose", open: "/campaigns/new/", ...base },
];
const to = new URL("../../../checklist/46.json", import.meta.url).pathname;
fs.writeFileSync(to, `${JSON.stringify({ shots }, null, 1)}\n`);
console.log(to, `${Math.round(fs.statSync(to).size / 1024)} KB`);
