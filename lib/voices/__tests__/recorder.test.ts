import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { afterAll, describe, expect, it } from "vitest";

import { timingsFit, type ListenBatch, type ListenTimings } from "@/lib/listen/texts";
import type { ReadAloudManifest } from "@/lib/readAloud/chapters";

/**
 * The voices recorder (scripts/voices/record.py, 1.9) hands back what the app
 * reads: Heart's chapter files for a Bible chapter, V1's timings for a batch
 * (docs/1.9-build/OWNER-STEPS.md), each with a row for every verse, block and
 * sentence it was handed, and its sound exactly as long as its timings say.
 * Run with the recorder's stand-in voice, so no model is needed: what is held
 * here is the shape, the counts, the pauses and the length. Needs Python 3.10
 * or later; skipped, and said so, where there is none.
 *
 * Four voices, his picks of 2026-12-11: Heart, Charlotte, George and Ryan
 * (docs/plans/v2.1/voices.md). A shard is one engine's. The run file the go
 * copies over scripts/voices/run.json for the rest of the library names Heart
 * alone; a trial of the others records without a secret and uploads nothing.
 */

const ROOT = process.cwd();
const SCRIPT = path.join(ROOT, "scripts", "voices", "record.py");
const SR = 24000;

const python = ["python3", "python"].find((cmd) => spawnSync(cmd, ["-c", "import sys; assert sys.version_info >= (3, 10)"]).status === 0);
if (!python) console.warn("recorder.test.ts: no Python 3.10 here, so the recorder's formats are not checked on this machine");

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "voices-recorder-"));
afterAll(() => fs.rmSync(tmp, { recursive: true, force: true }));

function record(...args: string[]) {
  return spawnSync(python as string, ["-I", SCRIPT, ...args], { encoding: "utf8", cwd: ROOT });
}

/** Samples in a 16-bit mono wav the stand-in writes. */
function wavSamples(file: string): number {
  const b = fs.readFileSync(file);
  const data = b.indexOf("data");
  return b.readUInt32LE(data + 4) / 2;
}

const hundredths = (n: number) => Math.abs(n * 100 - Math.round(n * 100)) < 1e-6;
const close = (a: number, b: number) => Math.abs(a - b) < 1e-6;

const BATCH: ListenBatch = {
  id: "history/the-recorder-test",
  href: "/history/the-recorder-test",
  title: "A test of the recorder",
  by: "Purify",
  words: 40,
  blocks: [
    { kind: "title", sentences: ["A test of the recorder."] },
    { kind: "para", at: { sectionN: 1, paragraphIdx: 0 }, sentences: ["The first sentence is read.", "The second follows it.", "And a third."] },
    { kind: "quote", sentences: ["A passage quoted, read with no place of its own."] },
    { kind: "para", at: { sectionN: 2, paragraphIdx: 3 }, sentences: ["The last paragraph has one sentence."] },
  ],
};

describe.skipIf(!python)("the voices recorder's formats", () => {
  const out = path.join(tmp, "out");
  const batchFile = path.join(tmp, "batches", `${BATCH.id}.json`);
  fs.mkdirSync(path.dirname(batchFile), { recursive: true });
  fs.writeFileSync(batchFile, JSON.stringify(BATCH));
  const run = python ? record("record", "--engine", "stand-in", "--voice", "af_heart", "--chapter", "jude/1", "--batch", batchFile, "--out", out) : null;

  it("records a chapter and a batch where the app reads Heart's", () => {
    expect(run?.status, run?.stderr).toBe(0);
    for (const f of ["read/jude/1.json", "read/jude/1.wav", `listen/${BATCH.id}.json`, `listen/${BATCH.id}.wav`]) {
      expect(fs.existsSync(path.join(out, f)), f).toBe(true);
    }
    expect(fs.existsSync(path.join(out, "plus"))).toBe(false);
  });

  it("writes a chapter's timings in the shape of Heart's, a row for every verse, 0.45 s after each", () => {
    const chapter = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "bible", "jude", "1.json"), "utf8")) as { verses: { n: number; text: string }[] };
    const heart = JSON.parse(fs.readFileSync(path.join(ROOT, "public", "audio", "read", "john", "1.json"), "utf8")) as ReadAloudManifest;
    const t = JSON.parse(fs.readFileSync(path.join(out, "read/jude/1.json"), "utf8")) as ReadAloudManifest;
    expect(Object.keys(t)).toEqual(Object.keys(heart));
    expect(Object.keys(t.verses[0])).toEqual(Object.keys(heart.verses[0]));
    expect(t.voice).toBe("af_heart");
    expect(t.verses.map((v) => v.n)).toEqual(chapter.verses.map((v) => v.n));
    expect(t.verses.map((v) => v.text)).toEqual(chapter.verses.map((v) => v.text));
    expect(t.verses[0].at).toBe(0);
    t.verses.forEach((v, i) => {
      expect(hundredths(v.at) && hundredths(v.end)).toBe(true);
      expect(v.end).toBeGreaterThan(v.at);
      if (i > 0) expect(close(v.at - t.verses[i - 1].end, 0.45)).toBe(true);
    });
    expect(close(t.seconds - t.verses[t.verses.length - 1].end, 0.45)).toBe(true);
    expect(wavSamples(path.join(out, "read/jude/1.wav"))).toBe(Math.round(t.seconds * SR));
  });

  it("writes a batch's timings as V1 says, which the app's own check accepts", () => {
    const t = JSON.parse(fs.readFileSync(path.join(out, `listen/${BATCH.id}.json`), "utf8")) as ListenTimings;
    expect(Object.keys(t)).toEqual(["voice", "seconds", "blocks"]);
    expect(timingsFit(BATCH, t)).toBeNull();
    expect(t.blocks.map((b) => b.s.length)).toEqual(BATCH.blocks.map((b) => b.sentences.length));
    expect(t.blocks.map((b) => b.at ?? null)).toEqual(BATCH.blocks.map((b) => b.at ?? null));
    const flat = t.blocks.flatMap((b, i) => b.s.map((s, j) => ({ s, last: j === b.s.length - 1, i })));
    flat.forEach(({ s }, k) => {
      expect(hundredths(s[0]) && hundredths(s[1])).toBe(true);
      if (k > 0) expect(close(s[0] - flat[k - 1].s[1], flat[k - 1].last ? 0.9 : 0.45)).toBe(true);
    });
    expect(close(t.seconds - flat[flat.length - 1].s[1], 0.9)).toBe(true);
    expect(wavSamples(path.join(out, `listen/${BATCH.id}.wav`))).toBe(Math.round(t.seconds * SR));
  });

  it("puts Heart where the app reads Heart, and never records Heart's published New Testament for the bucket", () => {
    const heartOut = path.join(tmp, "heart");
    const r = record("record", "--engine", "stand-in", "--voice", "af_heart", "--chapter", "obadiah/1", "--out", heartOut);
    expect(r.status, r.stderr).toBe(0);
    expect(fs.existsSync(path.join(heartOut, "read/obadiah/1.json"))).toBe(true);
    const order = [{ group: "history", batches: [{ id: BATCH.id, words: 40, minutes: 0.2 }] }];
    fs.writeFileSync(path.join(tmp, "batches", "order.json"), JSON.stringify(order));
    const runFile = path.join(tmp, "run-nt.json");
    fs.writeFileSync(runFile, JSON.stringify({ run: 1, mode: "full", rtf: 6, shardHours: 2.5, work: [{ voice: "af_heart", groups: ["new-testament"] }] }));
    const refused = record("plan", "--run", runFile, "--batches", path.join(tmp, "batches"), "--out", path.join(tmp, "plan-nt.json"));
    expect(refused.status).not.toBe(0);
    expect(refused.stderr).toContain("never recorded again");
    const dry = record("record", "--engine", "stand-in", "--voice", "af_heart", "--chapter", "jude/1", "--out", heartOut, "--upload");
    expect(dry.status).not.toBe(0);
    expect(dry.stderr).toContain("uploads nothing");
  });

  it("sends Heart to the Bible's public bucket", () => {
    const where = (...args: string[]) => JSON.parse(record("where", ...args).stdout) as { bucket: string; key: string };
    expect(where("--voice", "af_heart", "--chapter", "genesis/1")).toMatchObject({ bucket: "R2_BUCKET", key: "read/genesis/1" });
    expect(where("--voice", "af_heart", "--batch", "history/pentecost")).toMatchObject({ bucket: "R2_BUCKET", key: "listen/history/pentecost" });
  });

  it("sends each Plus voice under its own name to the private bucket, and Heart where the 1.9 and 2.0 apps stream it", () => {
    // His word of 2026-12-11: "yes the voices should be plus".
    const where = (...args: string[]) => JSON.parse(record("where", ...args).stdout) as { bucket: string; key: string };
    expect(where("--voice", "charlotte", "--chapter", "genesis/1")).toMatchObject({ bucket: "R2_PLUS_BUCKET", key: "charlotte/read/genesis/1" });
    expect(where("--voice", "george", "--chapter", "john/1")).toMatchObject({ bucket: "R2_PLUS_BUCKET", key: "george/read/john/1" });
    expect(where("--voice", "ryan", "--batch", "history/pentecost")).toMatchObject({ bucket: "R2_PLUS_BUCKET", key: "ryan/listen/history/pentecost" });
    expect(where("--voice", "af_heart", "--chapter", "genesis/1")).toMatchObject({ bucket: "R2_BUCKET", key: "read/genesis/1" });
    const r = record("record", "--engine", "stand-in", "--voice", "charlotte", "--chapter", "obadiah/1", "--out", path.join(tmp, "charlotte"));
    expect(r.status, r.stderr).toBe(0);
    expect(fs.existsSync(path.join(tmp, "charlotte", "charlotte/read/obadiah/1.json"))).toBe(true);
  });

  it("reads the World English Bible's chapters too, in its own words and verses and in a folder of their own (N35)", () => {
    const web = (book: string, n: number) =>
      (JSON.parse(fs.readFileSync(path.join(ROOT, "public", "bibles", "en-web", `${book}.json`), "utf8")) as { chapters: [number, string][][] }).chapters[n - 1];
    const webOut = path.join(tmp, "web");
    for (const [voice, folder] of [["george", "george/read/web"], ["af_heart", "read/web"]]) {
      const r = record("record", "--engine", "stand-in", "--voice", voice, "--text", "web", "--chapter", "romans/14", "--out", webOut);
      expect(r.status, r.stderr).toBe(0);
      const t = JSON.parse(fs.readFileSync(path.join(webOut, folder, "romans/14.json"), "utf8")) as ReadAloudManifest;
      // Twenty-six verses, where the King James has twenty-three.
      expect(t.verses.map((v) => [v.n, v.text])).toEqual(web("romans", 14));
      expect(t.verses).toHaveLength(26);
      const where = JSON.parse(record("where", "--voice", voice, "--text", "web", "--chapter", "romans/14").stdout) as { key: string };
      expect(where.key).toBe(`${folder}/romans/14`);
    }
    // Heart has not read it before, so hers may be recorded for the bucket; her King James's New Testament never again.
    const planned = (text?: string) => {
      const runFile = path.join(tmp, "run-web.json");
      fs.writeFileSync(runFile, JSON.stringify({ run: 6, mode: "full", rtf: 3.3, shardHours: 3, work: [{ voice: "af_heart", ...(text ? { text } : {}), chapters: ["romans/2"] }] }));
      return record("plan", "--run", runFile, "--batches", path.join(tmp, "batches"), "--out", path.join(tmp, "plan-web.json"));
    };
    expect(planned("web").status, planned("web").stderr).toBe(0);
    expect(JSON.parse(fs.readFileSync(path.join(tmp, "plan-web.json"), "utf8")).shards[0].items).toMatchObject([{ voice: "af_heart", text: "web", id: "romans/2" }]);
    expect(planned().status).not.toBe(0);
    expect(planned("asv").stderr).toContain("not one of the Bibles that are read aloud");
    // The runner has those words to read.
    expect(fs.readFileSync(path.join(ROOT, ".github", "workflows", "voices-record.yml"), "utf8")).toMatch(/data\/bible\n\s+public\/bibles\/en-web\n/);
  });

  it("plans one engine to a shard, each at its own speed, and the New Testament for every voice but Heart", () => {
    const runFile = path.join(tmp, "run-four.json");
    const rtf = { kokoro: 6, ming: 0.4, qwen: 0.26 };
    fs.writeFileSync(runFile, JSON.stringify({ run: 4, mode: "full", rtf, shardHours: 3, work: [
      { voice: "af_heart", groups: ["history"] },
      { voice: "charlotte", groups: ["history"], chapters: ["john/1"] },
      { voice: "george", groups: ["history"] },
      { voice: "ryan", groups: ["history"] },
    ] }));
    const planFile = path.join(tmp, "plan-four.json");
    const r = record("plan", "--run", runFile, "--batches", path.join(tmp, "batches"), "--out", planFile);
    expect(r.status, r.stderr).toBe(0);
    const plan = JSON.parse(fs.readFileSync(planFile, "utf8")) as { shards: { engine: string; hours: number; items: { voice: string; minutes: number }[] }[] };
    const engineOf: Record<string, string> = { af_heart: "kokoro", charlotte: "ming", george: "ming", ryan: "qwen" };
    for (const s of plan.shards) {
      expect(new Set(s.items.map((i) => engineOf[i.voice]))).toEqual(new Set([s.engine]));
      const minutes = s.items.reduce((n, i) => n + i.minutes, 0);
      // Hours to the hundredth, as the plan writes them.
      expect(Math.abs(s.hours - minutes / rtf[s.engine as keyof typeof rtf] / 60)).toBeLessThan(0.006);
    }
    expect(new Set(plan.shards.map((s) => s.engine))).toEqual(new Set(["kokoro", "ming", "qwen"]));
  });

  it("gives each recording of a trial its own runner, tells each runner its engine, and takes no more of them than it is given", () => {
    // N35, 2027-01-02: a few chapters in the slow engines, for the test build in his hand, beside the builds and the gate.
    const plan = (run: object) => {
      const runFile = path.join(tmp, "run-trial.json");
      const said = path.join(tmp, "said.txt");
      fs.writeFileSync(runFile, JSON.stringify(run));
      fs.writeFileSync(said, "");
      const r = spawnSync(python as string, ["-I", SCRIPT, "plan", "--run", runFile, "--batches", path.join(tmp, "batches"), "--out", path.join(tmp, "plan-trial.json")], {
        encoding: "utf8",
        cwd: ROOT,
        env: { ...process.env, GITHUB_OUTPUT: said },
      });
      expect(r.status, r.stderr).toBe(0);
      return Object.fromEntries(fs.readFileSync(said, "utf8").trim().split("\n").map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]));
    };
    const work = [
      { voice: "george", chapters: ["romans/2", "john/1"] },
      { voice: "ryan", chapters: ["romans/2"] },
    ];
    const each = plan({ run: 5, mode: "dry", each: true, atOnce: 6, rtf: { kokoro: 3.3, ming: 0.3, qwen: 0.2 }, work });
    expect(JSON.parse(each.shards)).toEqual([
      { shard: 1, engine: "ming" },
      { shard: 2, engine: "ming" },
      { shard: 3, engine: "qwen" },
    ]);
    expect(each.at_once).toBe("6");
    expect(each.mode).toBe("dry");
    // A voice to a runner without it, and GitHub's own 20 at once where a run names no number.
    const voices = plan({ run: 6, mode: "dry", rtf: 3.3, work });
    expect(JSON.parse(voices.shards)).toHaveLength(2);
    expect(voices.at_once).toBe("20");
  });

  it("hears a sentence back as lost only where words are lost or added, not where the recogniser spells them its own way", () => {
    const compare = (want: string, heard: string) => {
      const code = `import json,sys; sys.path.insert(0, ${JSON.stringify(path.join(ROOT, "scripts", "voices"))}); import record as R; print(json.dumps(R.lost_words(${JSON.stringify(want.split(" "))}, ${JSON.stringify(heard.split(" "))})))`;
      const r = spawnSync(python as string, ["-c", code], { encoding: "utf8" });
      expect(r.status, r.stderr).toBe(0);
      return JSON.parse(r.stdout) as [number, number, [string, string][]];
    };
    // Psalm 117 (the Septuagint's), 2026-12-11: "for ever" heard as "forever" sent good takes back three times.
    const [share, gap] = compare("for his mercy endures for ever", "for his mercy endures forever");
    expect(gap).toBe(0);
    expect(share).toBeGreaterThan(0.99);
    // A name misheard is a swap, said as one: nothing lost.
    expect(compare("the house of aaron say", "the house of erin say").slice(1)).toEqual([0, [["aaron", "erin"]]]);
    // Three words dropped, and a model talking on past its sentence, are what send a take back.
    expect(compare("o lord send now prosperity", "o prosperity")[1]).toBe(3);
    expect(compare("praise ye the lord", "praise ye the lord and all the people")[1]).toBe(4);
    // George's Romans 2, 2027-01-02: what he lost, and what was only the recogniser's spelling.
    expect(compare("o man whosoever thou art that judgest for wherein thou judgest another", "o man whosoever thou art that judgest another")[1]).toBe(4);
    expect(compare("his goodness and forbearance and longsuffering", "his goodness and long suffering")[1]).toBeGreaterThan(0);
    expect(compare("not knowing that the goodness of god leadeth thee", "knowing that the goodness of god leadeth thee")[1]).toBe(1);
    expect(compare("thou that makest thy boast thou hast and doest honour", "thou that makes thy boast thou has and does honor")[1]).toBe(0);
  });

  it("speaks a verse clause by clause where a phrase of it is lost in one breath, and says which it never heard whole (N35)", () => {
    // An engine that loses what stands between a word and its second coming, as George's did; the hearing is exact.
    const code = `import json,sys; sys.path.insert(0, ${JSON.stringify(path.join(ROOT, "scripts", "voices"))}); import record as R
class Loses:
    def __init__(self): self.said = []
    def speak(self, text, voice, attempt=0):
        self.said.append(text); w = R.plain_words(text)
        i = next((i for i, x in enumerate(w) if x == "judgest" and "judgest" in w[i+1:]), None)
        self.now = w if i is None else w[:i] + w[i + 1 + w[i+1:].index("judgest"):]
        if "nobody" in w: self.now = w[:-1]
        return R.array("f", [0.5] * (R.SR // 10) * len(self.now))
e = Loses(); h = R.HeardBack.__new__(R.HeardBack); h.engine = e; h.misses = []; h.others = []; h.in_parts = []; h.heard = lambda samples: " ".join(e.now)
verse = "O man, whosoever thou art that judgest: for wherein thou judgest another, thou condemnest thyself."
audio = h.speak(verse, "george"); whole = list(e.said); e.said = []
plain = h.speak("There is no respect of persons with God.", "george"); once = len(e.said)
h.speak("The word nobody says.", "george")
print(json.dumps({"whole": whole, "seconds": len(audio) / R.SR, "once": once, "misses": h.misses, "clauses": R.clauses(verse)}))`;
    const r = spawnSync(python as string, ["-c", code], { encoding: "utf8" });
    expect(r.status, r.stderr).toBe(0);
    const said = JSON.parse(r.stdout) as { whole: string[]; seconds: number; once: number; misses: { text: string }[]; clauses: [string, number][] };
    expect(said.clauses.map(([c]) => c)).toEqual(["O man, whosoever thou art that judgest:", "for wherein thou judgest another, thou condemnest thyself."]);
    // Three tries of the whole, then each clause once: fifteen words, and the rest after a colon.
    expect(said.whole).toHaveLength(5);
    expect(said.seconds).toBeCloseTo(1.5 + 0.36, 1);
    expect(said.once).toBe(1);
    expect(said.misses.map((m) => m.text)).toEqual(["The word nobody says."]);
  });

  it("never lets the hiss a model ends on into a recording, and says a clause comma by comma where it is lost again (N35)", () => {
    // As George's engine was at Romans 2:22 in the World English Bible, 2027-01-02: it stopped at a comma and hissed on.
    const code = `import json,sys; sys.path.insert(0, ${JSON.stringify(path.join(ROOT, "scripts", "voices"))}); import record as R
tone = lambda seconds, level: [level * (1 if (i // 40) % 2 else -1) for i in range(round(seconds * R.SR))]
class Hisses:
    def __init__(self): self.said = []
    def speak(self, text, voice, attempt=0):
        self.said.append(text); w = R.plain_words(text); i = text.find(",")
        lost = 0 < i < len(text) - 1
        self.now = R.plain_words(text[:i]) if lost else w
        return R.array("f", tone(0.3 * len(self.now), 0.2) + (tone(5, 0.012) if lost else []))
e = Hisses(); h = R.HeardBack.__new__(R.HeardBack); h.engine = e; h.misses = []; h.others = []; h.in_parts = []; h.heard = lambda samples: " ".join(e.now)
audio = h.speak("Do you commit adultery? You who abhor idols, do you rob temples?", "george")
inner = R.array("f", tone(1, 0.2) + tone(2, 0.012) + tone(1, 0.2)); breath = R.array("f", tone(1, 0.2) + tone(0.6, 0.012) + tone(1, 0.2) + tone(0.3, 0.012))
print(json.dumps({"seconds": len(audio) / R.SR, "misses": h.misses, "last": e.said[-2:], "inner": R.without_hiss(inner)[1], "breath": [R.without_hiss(breath)[1], len(R.without_hiss(breath)[0]) == len(breath)], "parts": R.at_commas("Yes, you who abhor idols, do you rob temples?")}))`;
    const r = spawnSync(python as string, ["-c", code], { encoding: "utf8" });
    expect(r.status, r.stderr).toBe(0);
    const said = JSON.parse(r.stdout) as { seconds: number; misses: unknown[]; last: string[]; inner: boolean; breath: [boolean, boolean]; parts: [string, number][] };
    expect(said.misses).toEqual([]);
    expect(said.last).toEqual(["You who abhor idols,", "do you rob temples?"]);
    // Twelve words, a rest after the question and one after the comma: none of the five seconds.
    expect(said.seconds).toBeCloseTo(12 * 0.3 + 0.45 + 0.26, 1);
    expect(said.inner).toBe(true);
    // A breath, and the end of a word, are the voice's own.
    expect(said.breath).toEqual([false, true]);
    expect(said.parts.map(([p]) => p)).toEqual(["Yes, you who abhor idols,", "do you rob temples?"]);
  });

  it("takes a breath between two comings of one word where a clause has no mark to cut at, and says so (N35)", () => {
    // As Charlotte's Romans 2:4 and 2:5 were, 2027-01-02: from a word she leapt to its second coming.
    const code = `import json,sys; sys.path.insert(0, ${JSON.stringify(path.join(ROOT, "scripts", "voices"))}); import record as R
class Leaps:
    def __init__(self): self.said = []
    def speak(self, text, voice, attempt=0):
        self.said.append(text); w = R.plain_words(text)
        for word in ("wrath", "and"):
            if w.count(word) > 1: i = w.index(word); w = w[:i] + w[i + 1 + w[i+1:].index(word):]
        self.now = w
        return R.array("f", [0.5] * (R.SR // 10) * len(w))
e = Leaps(); h = R.HeardBack.__new__(R.HeardBack); h.engine = e; h.misses = []; h.others = []; h.in_parts = []; h.heard = lambda samples: " ".join(e.now)
h.speak("treasurest up unto thyself wrath against the day of wrath and revelation of the righteous judgment of God;", "charlotte"); five = e.said[-2:]
h.speak("Or despisest thou the riches of his goodness and forbearance and longsuffering;", "charlotte"); four = e.said[-2:]
print(json.dumps({"five": five, "four": four, "misses": h.misses, "parts": len(h.in_parts), "none": R.at_turn("There is no respect of persons with God."), "alike": [p for p, _ in R.at_turn("and their thoughts amongst themselves accusing or else excusing them)")]}))`;
    const r = spawnSync(python as string, ["-c", code], { encoding: "utf8" });
    expect(r.status, r.stderr).toBe(0);
    const said = JSON.parse(r.stdout) as { five: string[]; four: string[]; misses: unknown[]; parts: number; none: unknown[]; alike: string[] };
    expect(said.five).toEqual(["treasurest up unto thyself wrath", "against the day of wrath and revelation of the righteous judgment of God;"]);
    expect(said.four).toEqual(["Or despisest thou the riches of his goodness and forbearance", "and longsuffering;"]);
    expect(said.misses).toEqual([]);
    expect(said.parts).toBe(2);
    expect(said.none).toHaveLength(1);
    expect(said.alike).toEqual(["and their thoughts amongst themselves accusing", "or else excusing them)"]);
  });

  it("cuts every verse of the New Testament into clauses without losing a mark of it, in both English Bibles (N35)", () => {
    const code = `import json,sys; sys.path.insert(0, ${JSON.stringify(path.join(ROOT, "scripts", "voices"))}); import record as R
wrong = []
for b in R.bible_books():
    if b["testament"] != "NT": continue
    for n in range(1, b["chapters"] + 1):
        for t in ("kjv", "web"):
            for v in R.bible_chapter(f"{b['slug']}/{n}", t)["verses"]:
                for cut in (R.clauses, R.at_commas, R.at_turn):
                    parts = [p for p, _ in cut(v["text"])]
                    if "".join(parts).replace(" ", "") != R.spoken(v["text"]).replace(" ", "") or any(R.words(p) == 0 for p in parts): wrong.append([b["slug"], n, t, v["n"]])
print(json.dumps([wrong, R.spoken_plainly("O man, THIS IS JESUS THE KING: O LORD")]))`;
    const r = spawnSync(python as string, ["-c", code], { encoding: "utf8" });
    expect(r.status, r.stderr).toBe(0);
    expect(JSON.parse(r.stdout)).toEqual([[], "Oh man, This Is Jesus The King: Oh Lord"]);
  });

  it("records his four voices alone: the voices he passed over are refused, and there is no private bucket to prove", () => {
    for (const voice of ["bf_emma", "am_michael", "am_fenrir"]) {
      const named = record("record", "--engine", "stand-in", "--voice", voice, "--chapter", "obadiah/1", "--out", path.join(tmp, "refused"));
      expect(named.status, voice).not.toBe(0);
      expect(record("where", "--voice", voice, "--chapter", "genesis/1").status, voice).not.toBe(0);
    }
    expect(fs.existsSync(path.join(tmp, "refused"))).toBe(false);
    const runFile = path.join(tmp, "run-plus.json");
    fs.writeFileSync(runFile, JSON.stringify({ run: 3, mode: "full", rtf: 6, shardHours: 2.5, work: [{ voice: "am_fenrir", groups: ["history"] }] }));
    const plan = record("plan", "--run", runFile, "--batches", path.join(tmp, "batches"), "--out", path.join(tmp, "plan-plus.json"));
    expect(plan.status).not.toBe(0);
    expect(plan.stderr).toContain("is not one of the voices");
    // The probe of the private bucket went with it.
    expect(record("probe").status).not.toBe(0);
  });

  it("plans every recording once, in shards under their hours, in whole waves of 20", () => {
    const runFile = path.join(tmp, "run-full.json");
    fs.writeFileSync(runFile, JSON.stringify({ run: 2, mode: "full", rtf: 6, shardHours: 2.5, work: [{ voice: "af_heart", groups: ["history", "old-testament"] }] }));
    const planFile = path.join(tmp, "plan.json");
    const r = record("plan", "--run", runFile, "--batches", path.join(tmp, "batches"), "--out", planFile);
    expect(r.status, r.stderr).toBe(0);
    const plan = JSON.parse(fs.readFileSync(planFile, "utf8")) as {
      shards: { hours: number; items: { voice: string; kind: string; id: string; minutes: number }[] }[];
      plus?: boolean;
    };
    const items = plan.shards.flatMap((s) => s.items);
    const keys = items.map((i) => `${i.voice}|${i.kind}|${i.id}`);
    expect(new Set(keys).size).toBe(keys.length);
    const books = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "bible", "books.json"), "utf8")) as { slug: string; testament: string; chapters: number }[];
    const chapters = (t: string) => books.filter((b) => b.testament === t).reduce((n, b) => n + b.chapters, 0);
    expect(items.filter((i) => i.voice === "af_heart" && i.kind === "chapter").length).toBe(chapters("OT"));
    expect(items.filter((i) => i.kind === "batch").length).toBe(1);
    expect(new Set(items.map((i) => i.voice))).toEqual(new Set(["af_heart"]));
    expect(plan.plus).toBeUndefined();
    expect(plan.shards.length % 20 === 0 || plan.shards.length < 20).toBe(true);
    const longest = Math.max(...items.map((i) => i.minutes / 6 / 60));
    for (const s of plan.shards) expect(s.hours).toBeLessThanOrEqual(2.5 + longest);
  });
});

/** Held without Python: what the go starts, and what the workflow is handed. */
describe("Heart's recording, as the go starts it", () => {
  const full = JSON.parse(fs.readFileSync(path.join(ROOT, "scripts", "voices", "full.json"), "utf8")) as {
    mode: string;
    work: { voice: string; groups?: string[]; chapters?: string[]; batches?: string[] }[];
  };
  const workflow = fs.readFileSync(path.join(ROOT, ".github", "workflows", "voices-record.yml"), "utf8");

  it("is Heart's recordings alone: the Old Testament and batches 1 to 5, never the published New Testament", () => {
    expect(full.mode).toBe("full");
    expect(full.work.map((w) => w.voice)).toEqual(["af_heart"]);
    expect(full.work[0].groups).toEqual(["lives", "councils", "theology", "history", "lives-in-their-witnesses", "old-testament"]);
    expect(JSON.stringify(full)).not.toMatch(/bf_emma|am_michael|am_fenrir|new-testament/);
  });

  it("hands the recorders the Bible's bucket's four secrets, and the private bucket's name only for a run of the Plus voices", () => {
    expect(workflow).not.toMatch(/record\.py probe/);
    const secrets = [...new Set([...workflow.matchAll(/secrets\.(\w+)/g)].map((m) => m[1]))].sort();
    expect(secrets).toEqual(["R2_ACCESS_KEY_ID", "R2_BUCKET", "R2_ENDPOINT", "R2_PLUS_BUCKET", "R2_SECRET_ACCESS_KEY"]);
    // Checked before any recorder starts: the four always, the fifth when the plan records a Plus voice.
    expect(workflow).toContain('[ "${{ steps.plan.outputs.plus }}" = "true" ] && names="$names R2_PLUS_BUCKET"');
    // Still started only by a push that changes the run file.
    expect(workflow).toMatch(/paths: \[scripts\/voices\/run\.json\]/);
  });

  it("hands a dry run no secret at all, and sets up on each runner the engine its shard is spoken with", () => {
    const steps = workflow.split(/\n {6}- /);
    const dry = steps.filter((s) => s.includes("outputs.mode == 'dry'"));
    expect(dry.length).toBeGreaterThan(1);
    for (const s of dry) expect(s).not.toContain("secrets.");
    for (const engine of ["kokoro", "ming", "qwen"]) {
      expect(steps.some((s) => s.includes(`if: matrix.engine == '${engine}'`) && s.includes("pip install")), engine).toBe(true);
    }
    // What is installed on a runner is pinned.
    for (const file of ["requirements.txt", "requirements-qwen.txt", "requirements-ming.txt"]) {
      expect(workflow, file).toContain(`pip install ${file === "requirements.txt" ? "" : "-q "}-r scripts/voices/${file}`);
      const lines = fs.readFileSync(path.join(ROOT, "scripts", "voices", file), "utf8").split("\n").filter((l) => l && !/^(#|--)/.test(l));
      expect(lines.length, file).toBeGreaterThan(10);
      for (const l of lines) expect(l, file).toMatch(/^[A-Za-z0-9_.-]+(\[[a-z,]+\])?==\S+$/);
    }
  });
});
