#!/usr/bin/env python3
# The Verse of the Day, each read as a sentence of its own (2.2, N50).
#
# Ven, 2026-12-29: "better daily verse reading system rather then playing a section in the full entire book
# it has its own dedicated sentence played out. and smooth". Until then Listen played a stretch of the
# chapter's recording: a verse shown in part began wherever the voice stood in the middle of a sentence, and
# nine of them could not begin at their first word at all.
#
# Here the same voice (Heart, Kokoro 82M, the recorder's own pinned model: record.py) reads the very words
# the card shows, from their first to their last, as a sentence that begins and ends. It costs nothing and
# needs no key: the model runs on any machine in a second or two a verse. Each verse gives
#   public/audio/listen/verse/<name>.mp3   the sound, about 28 KB, streamed by the apps
# and a row in data/today/verse-sound.json, which travels with the day's verse (lib/today/verseSound.ts):
#   s     how long the recording is, in seconds
#   at    each word's own start, from the model itself, then the last word's end, in hundredths of a second
#   wave  the sound's own shape: WAVE bars of it from the first word to the last, each 0 to z
# <name> is the verse and a print of its words (lib/today/machineVerse.ts, englishPrint), so other words are
# another file, and nothing that has gone out is ever changed.
#
#   python3 -m venv env && env/bin/pip install -r scripts/voices/requirements.txt onnx faster-whisper
#   env/bin/python scripts/voices/verse_of_day.py --models <folder> [--from 2027-02-01] [--hear] [--dry <folder>]
#
# <folder> holds the two files of models.sha256. --from: the first day to read (today, by default); what is
# already there is not read again. --hear: each is heard back by speech recognition, and a word lost or a
# time that is off is said. --dry: everything into that folder, nothing into the app. The sounds of each verse
# are printed: READ THEM, the engine says some of the King James's words wrongly (SAID).
# lib/today/__tests__/verseSound.test.ts fails while a verse chosen for a day to come has no sound of its own.

import argparse
import datetime
import hashlib
import json
import re
import sys
from array import array
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import record  # noqa: E402

ROOT = record.ROOT
VOICE = "af_heart"
SOUNDS = ROOT / "public" / "audio" / "listen" / "verse"
ROWS = ROOT / "data" / "today" / "verse-sound.json"
NOTE = "The Verse of the Day read alone: each verse's own recording, in public/audio/listen/verse/. Written by scripts/voices/verse_of_day.py; do not edit by hand."

# ONE CALM PACE. The voice hurries a short sentence: at the chapters' speed January's thirty run from 4.7
# syllables a second to 6.6 (Luke 21:18). Alone, each is read at the calm ones' pace, as near as it comes
# within these speeds. Measured with UTMOS (2026's open scorer of natural speech): 4.48 of 5 at the chapters'
# speed, 4.49 at 0.9 and at 0.8, and 4.46 at 0.7, where single verses fall to 3.9. So 0.8 is the floor.
CALM = 4.7
SLOWEST, FASTEST = 0.8, 0.95
# It rests at its stops, a little more than in a chapter: nothing follows it.
STOP, COMMA = 0.34, 0.16
# A phone's speaker and earphones wake in the silence before, and eat no word.
LEAD, TAIL = 0.25, 0.45
# A word's first sound is heard this much before the time the model gives it: the middle of 78 words of January that follow a rest.
EARLY = 0.05
WAVE = 44

# Words the engine's English says wrongly ("hast" as "haste"), and small words it runs into one ("be ye" into
# "be"), by the sounds they have: a word, or a few that stand together, and as many groups of sounds.
SAID = {
    "amen": "ˌɑːmˈɛn",
    "be ye therefore": "bˈiː jˌiː ðˈɛɹfˌɔːɹ",
    "beloved": "bᵻlˈʌvᵻd",
    "draweth": "dɹˈɔːᵻθ",
    "go on unto": "ɡˌoʊ ˈɔn ˌʌntʊ",
    "hast": "hˈæst",
    "liveth": "lˈɪvᵻθ",
}

# Where a reader takes a breath that the printing does not mark. The voice's alone: the words shown stay the edition's.
BREATHS = {"shadow of death light": "shadow of death, light"}


def print_of(text):
    """englishPrint of lib/today/machineVerse.ts: FNV-1a over the text's UTF-16 units."""
    h = 0x811C9DC5
    raw = text.encode("utf-16-le")
    for i in range(0, len(raw), 2):
        h = ((h ^ int.from_bytes(raw[i : i + 2], "little")) * 0x01000193) & 0xFFFFFFFF
    return f"{h:08x}"


def chosen(first):
    """Every verse chosen for a day from `first` on, once, with the words its card shows."""
    picks = json.loads((ROOT / "data" / "today" / "verse-picks.json").read_text(encoding="utf-8"))["picks"]
    out = {}
    for day in sorted(d for d in picks if d >= first):
        p = picks[day]
        whole = next(v["text"] for v in record.bible_chapter(f"{p['book']}/{p['chapter']}")["verses"] if v["n"] == p["verse"])
        whole = " ".join(whole.split())
        words = p["part"] if p.get("part") and p["part"] in whole else whole
        name = f"{p['book']}-{p['chapter']}-{p['verse']}-{print_of(words)}"
        out.setdefault(name, {"name": name, "day": day, "words": words})
    return list(out.values())


def timed_model(models):
    """The recorder's model with one thing more said: how long each sound lasts. Its voice is the same to the last sample."""
    import onnx

    for line in (Path(__file__).parent / "models.sha256").read_text().split("\n"):
        if not line.strip():
            continue
        want, name = line.split()
        if hashlib.sha256((models / name).read_bytes()).hexdigest() != want:
            raise SystemExit(f"{name} is not the recorder's own file (models.sha256)")
    to = models / "timed.onnx"
    if not to.exists():
        m = onnx.load(str(models / record.DEFAULT_MODEL))
        m.graph.node.append(onnx.helper.make_node("Identity", ["/encoder/Gather_output_0"], ["duration"], name="said_duration"))
        m.graph.output.append(onnx.helper.make_tensor_value_info("duration", onnx.TensorProto.INT64, ["sequence_length"]))
        onnx.save(m, str(to))
    return to.name


# --- Each word's own time -------------------------------------------------------

MARKS = "ˈˌː .,;:!?—…\"“”‘’'"


def bare(sounds):
    return "".join(c for c in sounds if c not in MARKS)


def distance(a, b):
    row = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        last, row[0] = row[0], i
        for j, y in enumerate(b, 1):
            last, row[j] = row[j], min(row[j] + 1, row[j - 1] + 1, last + (x != y))
    return row[-1]


def spread(words, sounds):
    """Which of the sentence's sounds are each word's: [(first, past the last)], in `sounds`.

    The engine runs small words together ("for the" is one group of sounds), so each word is said alone once
    (`words`: the sounds of each), and the sentence is parted where the parts come nearest to those.
    """
    kept = [i for i, c in enumerate(sounds) if c not in MARKS]
    line = "".join(sounds[i] for i in kept)
    said = [bare(w) for w in words]
    far = float("inf")
    best = [[far] * (len(line) + 1) for _ in range(len(words) + 1)]
    came = [[0] * (len(line) + 1) for _ in range(len(words) + 1)]
    best[0][0] = 0
    for i, want in enumerate(said, 1):
        for j in range(i, len(line) + 1):
            for k in range(max(i - 1, j - 2 * len(want) - 3), j):
                if best[i - 1][k] == far:
                    continue
                cost = best[i - 1][k] + distance(want, line[k:j])
                if cost < best[i][j]:
                    best[i][j], came[i][j] = cost, k
    if best[-1][-1] == far:
        raise SystemExit(f"{sounds!r} could not be parted into its words")
    parts, j = [], len(line)
    for i in range(len(words), 0, -1):
        k = came[i][j]
        a, b = kept[k], kept[j - 1] + 1
        # A word's stress mark stands before its sound, and a long sound's mark after it: both are the word's.
        while a > 0 and sounds[a - 1] in "ˈˌ":
            a -= 1
        while b < len(sounds) and sounds[b] == "ː":
            b += 1
        parts.append((a, b))
        j = k
    return parts[::-1]


def said_right(words):
    """The words of SAID in a verse, by their place in it, each with its own sounds."""
    plain = [re.sub(r"[^a-z]", "", w.lower()) for w in words]
    own = {}
    for known, sounds in SAID.items():
        want, have = known.split(), sounds.split()
        for i in range(len(plain) - len(want) + 1):
            if plain[i : i + len(want)] == want:
                own.update(zip(range(i, i + len(want)), have))
    return own


# --- One verse ------------------------------------------------------------------


VOWEL = re.compile("[ɑɐɒæəɚɛɜɪiᵻʊuʌɔoea]+")


def read(engine, text):
    """The verse as a sentence of its own: its sound, each word's start and end in it, its sounds and its speed."""
    import numpy as np

    lang = record.VOICES[VOICE]["lang"]
    alone = lambda w: engine.tokenizer.phonemize(re.sub(r"[^\w'’-]", "", w), lang).strip()
    # A part that ends at a comma or a colon is the whole of what is heard here: the voice comes to rest.
    spoken = re.sub(r"[\s,;:]*$", "", record.spoken(text))
    spoken += "" if spoken[-1] in ".!?" else "."
    for plain, rested in BREATHS.items():
        spoken = spoken.replace(plain, rested)
    words = text.split()
    sounds = " ".join(engine.tokenizer.phonemize(spoken, lang).split())
    each = [alone(w) for w in words]
    parts = spread(each, sounds)
    right = said_right(words)
    for i in sorted(right, reverse=True):
        a, b = parts[i]
        sounds, each[i] = sounds[:a] + right[i] + sounds[b:], right[i]
    if right:
        parts = spread(each, sounds)

    say = lambda speed, stop=0, comma=0: engine.create_timed(sounds, voice=VOICE, speed=speed, lang=lang, is_phonemes=True, sentence_pause=stop, clause_pause=comma)
    _, _, hurried = say(1.0)
    syllables = len(VOWEL.findall(sounds.replace("ː", ""))) / sum(t.end - t.start for t in hurried if t.phoneme not in ".,;:!? ")
    speed = round(min(FASTEST, max(SLOWEST, CALM / syllables)), 2)
    audio, rate, said = say(speed, STOP, COMMA)
    if rate != record.SR:
        raise SystemExit(f"the model spoke at {rate} Hz")
    known = [i for i, c in enumerate(sounds) if c in engine.tokenizer.vocab]
    if len(known) != len(said):
        raise SystemExit("the model gave another number of sounds than it was handed")
    time_of = {i: t for i, t in zip(known, said)}

    def span(a, b):
        inside = [time_of[i] for i in range(a, b) if i in time_of]
        return inside[0].start + LEAD, inside[-1].end + LEAD

    spans = [span(a, b) for a, b in parts]
    y = np.asarray(audio, dtype=np.float32).copy()
    up, down = int(0.005 * rate), int(0.03 * rate)
    y[:up] *= np.linspace(0, 1, up, dtype=np.float32)
    y[-down:] *= np.linspace(1, 0, down, dtype=np.float32)
    whole = np.concatenate([np.zeros(int(LEAD * rate), np.float32), y, np.zeros(int(TAIL * rate), np.float32)])
    return whole, spans, sounds, speed


def wave_of(y, first, last):
    """The sound's shape from its first word to its last: WAVE bars, each 0 to z by how loud it is there."""
    import numpy as np

    edges = np.linspace(first * record.SR, last * record.SR, WAVE + 1).astype(int)
    loud = np.array([np.sqrt(np.mean(y[a : max(b, a + 1)] ** 2)) for a, b in zip(edges, edges[1:])])
    shape = (loud / loud.max()) ** 0.7
    return "".join(np.base_repr(int(round(float(v) * 35)), 36).lower() for v in shape)


def heard_back(asr, path, row, words):
    """What speech recognition hears in it: the words lost, and how far its word times stand from ours."""
    import difflib
    import numpy as np

    raw = record.ffmpeg(["-loglevel", "error", "-i", str(path), "-ac", "1", "-ar", "16000", "-f", "f32le", "-"]).stdout
    segments, _ = asr.transcribe(np.frombuffer(raw, dtype=np.float32), language="en", word_timestamps=True, beam_size=5, condition_on_previous_text=False)
    plain = lambda w: re.sub(r"[^a-z]", "", w.lower())
    heard = [(plain(w.word), w.start) for s in segments for w in s.words]
    want = [plain(w) for w in words]
    off = []
    found = 0
    for m in difflib.SequenceMatcher(a=want, b=[w for w, _ in heard], autojunk=False).get_matching_blocks():
        found += m.size
        off += [abs(row["at"][m.a + k] / 100 - heard[m.b + k][1]) for k in range(m.size) if m.a + k > 0]
    return found, len(want), " ".join(w for w, _ in heard), (sorted(off)[len(off) // 2], max(off)) if off else (0, 0)


def main():
    ask = argparse.ArgumentParser()
    ask.add_argument("--models", required=True, type=Path)
    ask.add_argument("--from", dest="first", default=datetime.date.today().isoformat())
    ask.add_argument("--dry", type=Path)
    ask.add_argument("--hear", action="store_true")
    ask.add_argument("--only")
    said = ask.parse_args()

    engine = record.Kokoro(said.models, timed_model(said.models)).engine
    if not engine.has_timings:
        raise SystemExit("the model does not say how long its sounds last")
    to = said.dry or SOUNDS
    rows = said.dry / "rows.json" if said.dry else ROWS
    to.mkdir(parents=True, exist_ok=True)
    kept = json.loads(rows.read_text(encoding="utf-8"))["sounds"] if rows.exists() else {}
    asr = None
    if said.hear:
        from faster_whisper import WhisperModel

        asr = WhisperModel("small.en", device="cpu", compute_type="int8")
    made = 0
    for verse in chosen(said.first):
        name = verse["name"]
        if (said.only and said.only not in name) or (name in kept and (to / f"{name}.mp3").exists()):
            continue
        y, spans, sounds, speed = read(engine, verse["words"])
        measured = record.finish(array("f", y.tolist()), to / name, "mp3")
        first, last = spans[0][0], spans[-1][1]
        row = {"s": round(len(y) / record.SR, 2), "at": [round((a - EARLY) * 100) for a, _ in spans] + [round(last * 100)], "wave": wave_of(y, first, last)}
        kept[name] = row
        made += 1
        line = f"{verse['day']}  {name}  {row['s']} s at {speed}  {measured['mp3Bytes'] // 1000} KB  {measured['lufsIn'] + measured['gainDb']:.1f} LUFS"
        if asr:
            found, of, heard, (middle, worst) = heard_back(asr, to / f"{name}.mp3", row, verse["words"].split())
            line += f"  heard {found} of {of}{'' if found == of else ': ' + heard}  times off {middle:.2f}, at most {worst:.2f} s"
        print(line, "\n    ", sounds, flush=True)
    # In the order of their days. A verse no longer chosen keeps its file and its row: an app that has the day still asks for it.
    days = {v["name"]: v["day"] for v in chosen("0000")}
    kept = dict(sorted(kept.items(), key=lambda kv: (days.get(kv[0], "9999"), kv[0])))
    lines = ",\n".join(f"{json.dumps(name)}:{json.dumps(row, separators=(',', ':'))}" for name, row in kept.items())
    rows.write_text(f'{{"note":{json.dumps(NOTE)},\n"sounds":{{\n{lines}\n}}}}\n', encoding="utf-8")
    print(f"{made} read, {len(kept)} in the list, {sum((to / f'{n}.mp3').stat().st_size for n in kept) / 1e6:.2f} MB")
    return 0


if __name__ == "__main__":
    sys.exit(main())
