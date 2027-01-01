// One verse, cut out of its chapter's recording so that it begins and ends cleanly (N50). Nothing is recorded anew.
//
//   node cut-verse.mjs <out folder> mark/11/22 "1-peter/2/9/<the words shown>" ...
//   node cut-verse.mjs <out folder> --daily [1/4]    every Verse of the Day there is (data/today/verse-picks.json), or a quarter
//
// Where it is cut: the timings the website keeps beside each chapter (public/audio/read), and for a part of a verse the
// times already measured (data/today/verse-part-times.json). Between two verses the recordings are wholly silent for
// about 0.4 s, so a whole verse is cut inside that silence. A part begins in the pause before its first word; where the
// voice makes none ("that ye should shew forth"), it begins at the last breath before it, a word or two sooner, and
// `carries` names those words: nothing is ever cut inside a word.
// Then: 0.30 s of silence before (a phone's speaker and earphones wake in it, and eat no word), 10 ms up, 60 ms down,
// 0.45 s of silence after. Nothing is made louder or softer. MP3, one channel, 24 kHz, 64 kbit/s.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../../..");
const RATE = 24000, LEAD = 0.3, TAIL = 0.45, UP = 0.01, DOWN = 0.06;
const json = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), "utf8"));
const PARTS = json("data/today/verse-part-times.json").times;
const CACHE = process.env.READER_CACHE ?? path.join(os.tmpdir(), "purify-reader-cache");
fs.mkdirSync(CACHE, { recursive: true });

/** A chapter's recording, fetched once and kept, and the seconds of it round a verse. */
function around(book, chapter, from, to) {
  const kept = path.join(CACHE, `read-${book}-${chapter}.mp3`);
  if (!fs.existsSync(kept)) execFileSync("curl", ["-sSf", "-m", "90", "--retry", "3", "-o", kept, `https://audio.purifyapp.net/read/${book}/${chapter}.mp3`]);
  const base = Math.max(0, from - 1);
  const raw = execFileSync("ffmpeg", ["-v", "error", "-i", kept, "-ss", String(base), "-to", String(to + 1), "-ac", "1", "-ar", String(RATE), "-f", "s16le", "-"], { maxBuffer: 1 << 28 });
  return { s: new Int16Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length - (raw.length % 2))), base };
}
const db = (x) => (x > 0 ? Math.round(20 * Math.log10(x)) : -140);
const level = (s, a, b) => { let t = 0, n = 0; for (let i = Math.max(0, a); i < Math.min(s.length, b); i++) { t += (s[i] / 32768) ** 2; n++; } return n ? Math.sqrt(t / n) : 0; };

const QUIET = -50, PAUSE = 0.12, STEP = 0.01;
/**
 * Where a part begins: in the quiet just before its first word, and where the voice makes none, in the last pause before
 * it. A pause is 0.12 s of quiet: the stop inside a "t" is shorter, and a cut there would leave half a word.
 */
function breath(s, base, t, least) {
  const at = (x) => db(level(s, Math.round((x - base - 0.006) * RATE), Math.round((x - base + 0.006) * RATE)));
  let best = t;
  for (let x = t - 0.06; x <= t + 0.03; x += STEP) if (at(x) < at(best) - 1) best = x;
  let loudest = -140;
  for (let x = best; x <= t - 0.01; x += STEP) loudest = Math.max(loudest, at(x));
  if (at(best) <= QUIET && loudest <= -35) return { at: best, back: false };
  let run = 0;
  for (let x = t - STEP; x > least; x -= STEP) { run = at(x) <= QUIET ? run + STEP : 0; if (run >= PAUSE - 1e-9) return { at: x + PAUSE - 0.04, back: true }; }
  return { at: least, back: true };
}
/** The words between the last stop or comma and the part: what a part that begins a breath sooner carries. */
function carried(text, part) {
  const before = text.slice(0, Math.max(0, text.indexOf(part))).trim();
  return before.replace(/[,;:.?!]+$/, "").split(/[,;:.?!]/).at(-1).trim() + (/[,;:]$/.test(before) ? before.at(-1) : "");
}

export function cut(spec, folder) {
  const [book, c, v, ...rest] = spec.split("/");
  const words = rest.join("/"), chapter = Number(c), n = Number(v);
  const verse = json(`public/audio/read/${book}/${chapter}.json`).verses.find((x) => x.n === n);
  const part = words ? PARTS[`${book}.${chapter}.${n}:${words}`] : null;
  if (words && !part) throw new Error(`no times for the part: ${spec}`);
  const end = part?.end ?? verse.end;
  const { s, base } = around(book, chapter, verse.at, end);
  const from = part && part.at > verse.at ? breath(s, base, part.at, verse.at) : { at: part?.at ?? verse.at, back: false };
  const at = from.at, carries = from.back ? carried(json(`data/bible/${book}/${chapter}.json`).verses.find((x) => x.n === n).text, words) : "";
  const p = (t) => Math.round((t - base) * RATE);
  const body = s.slice(Math.max(0, p(at)), Math.min(s.length, p(end)));
  const before = part && part.at > verse.at, after = part && part.end < verse.end;
  // At the join the sound is as quiet as it gets: how quiet says whether a word was touched.
  const joins = { start: db(level(s, p(at) - 120, p(at) + 120)), end: db(level(s, p(end) - 120, p(end) + 120)) };
  const up = Math.round(UP * RATE), down = Math.round(DOWN * RATE);
  for (let i = 0; i < up; i++) body[i] = Math.round((body[i] * i) / up);
  for (let i = 0; i < down; i++) { const k = body.length - 1 - i; body[k] = Math.round((body[k] * i) / down); }
  const out = new Int16Array(Math.round(LEAD * RATE) + body.length + Math.round(TAIL * RATE));
  out.set(body, Math.round(LEAD * RATE));
  const name = `${book}-${chapter}-${n}${words ? "-part" : ""}`, to = path.join(folder, `${name}.mp3`);
  execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "s16le", "-ar", String(RATE), "-ac", "1", "-i", "-", "-c:a", "libmp3lame", "-b:a", "64k", "-map_metadata", "-1", to], { input: Buffer.from(out.buffer) });
  return { name, seconds: +(out.length / RATE).toFixed(2), spoken: +(end - at).toFixed(2), bytes: fs.statSync(to).size, joins, before, after, carries, words: [carries, words || verse.text].filter(Boolean).join(" ") };
}
const [folder, ...asked] = process.argv.slice(2);
if (folder) {
  fs.mkdirSync(folder, { recursive: true });
  const specs = asked[0] === "--daily" ? [...new Set(Object.values(json("data/today/verse-picks.json").picks).map((x) => `${x.book}/${x.chapter}/${x.verse}${x.part ? "/" + x.part : ""}`))] : asked;
  const [nth, of] = (asked[0] === "--daily" && asked[1] ? asked[1] : "1/1").split("/").map(Number), made = [];
  if (of > 1) specs.splice(0, specs.length, ...specs.filter((_, i) => i % of === nth - 1));
  for (const spec of specs) { const r = cut(spec, folder); made.push(r); if (specs.length < 10) console.log(JSON.stringify(r)); }
  if (specs.length >= 10) {
    fs.writeFileSync(path.join(folder, of > 1 ? `made-${nth}.json` : "made.json"), JSON.stringify(made, null, 1));
    const joined = made.filter((m) => m.before || m.after), size = made.map((m) => m.bytes);
    console.log(`${made.length} verses, ${(size.reduce((a, b) => a + b, 0) / 1e6).toFixed(1)} MB, ${Math.round(size.reduce((a, b) => a + b, 0) / made.length / 1000)} KB each, the longest ${Math.max(...made.map((m) => m.seconds))} s`);
    console.log(`joins inside a verse: ${joined.length}; the loudest at a join: ${joined.map((m) => [Math.max(m.before ? m.joins.start : -140, m.after ? m.joins.end : -140), m.name]).sort((a, b) => b[0] - a[0]).slice(0, 12).map((x) => x.join(" dB ")).join(", ")}`);
    console.log(`begin a breath sooner: ${made.filter((m) => m.carries).map((m) => `${m.name} "${m.carries}"`).join(", ") || "none"}`);
    console.log(`whole verses whose edge is not silent: ${made.filter((m) => !m.before && !m.after && Math.max(m.joins.start, m.joins.end) > -55).map((m) => `${m.name} ${m.joins.start}/${m.joins.end}`).join(", ") || "none"}`);
  }
}
