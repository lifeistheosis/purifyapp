#!/usr/bin/env python3
# The voices recorder (Purify 1.9, and 2.1): Purify's voices, recorded ahead from the repository alone on
# GitHub's own runners (.github/workflows/voices-record.yml; his yes of 2026-11-16, about 00:33 UTC). From
# 2026-11-16 to 2026-12-11 Heart was the one voice ("only leave one the standard prerecorded voices"); on
# 2026-12-11 he asked for more ("let's choose two more voices ... I want everything pre-recorded now") and
# picked Heart, Charlotte, George and Ryan from open-licensed models alone (VOICES below;
# docs/plans/v2.1/voices.md). His steps are docs/1.9-build/OWNER-STEPS.md, "Voices on GitHub's runners".
#
#   plan    the work a run file names, packed into shards
#             record.py plan --run scripts/voices/run.json --batches listen-batches --out plan/plan.json
#   record  one shard of a plan, or chapters and batches named here
#             record.py record --plan plan/plan.json --shard 1 --out out
#             record.py record --voice af_heart --chapter genesis/1 --batch listen-batches/history/pentecost.json --out out
#   report  measures what was recorded, beside Heart's New Testament
#             record.py report --out out
#   code    fetches the pinned code Charlotte's and George's engine is run from
#             record.py code --to ~/ming-code
#   where   the bucket and key a recording goes to
#
# What a recording is, each part measured on Heart's New Testament where the
# app plays it (audio.purifyapp.net/read/, 2026-11-16):
# - Kokoro 82M through kokoro-onnx 0.6.1, the engine Heart's New Testament was
#   made with (docs/licensing/audio-provenance.md), at speed 1.0, its fp16
#   model. On John 1 the fp16 model reads within 1.4 percent of Heart's length
#   (the fp32 model 2.7 percent short, the int8 3.6 percent short).
# - After every verse, 0.45 s of silence: all 7,697 gaps and all 260 endings in
#   Heart's New Testament timings are 0.45 s. In a batch (V1), 0.45 s after
#   each sentence and twice that, 0.9 s, after each block.
# - Loudness: each recording brought to -22.2 LUFS integrated, Heart's level
#   (John 1 -22.1, Romans 8 -22.5, Mark 4 -22.1), its sample peak kept at or
#   under -1.0 dBFS, Heart's own (-1.00, -0.92, -1.01).
# - Sound: mp3, 24 kHz, mono, LAME VBR quality 7, as Heart's chapters are
#   (LAME 3.100 VBR, 39.8 to 40.3 kbit/s).
# - Timings: Heart's chapter files exactly ({"voice", "seconds", "verses":
#   [{"n", "at", "end", "text"}]}) and V1's batch files ({"voice", "seconds",
#   "blocks": [{"at"?, "s": [[start, end], ...]}]}), each time to the
#   hundredth, with the sound laid so that every time is where the sound is.
#
# Python 3.10 or later. The model, numpy and ffmpeg are needed only to record
# for real; the plan, and the stand-in engine the tests use, need none of them.

import argparse
import json
import math
import os
import re
import subprocess
import sys
import time
import unicodedata
import wave
from array import array
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SR = 24000
SPEED = 1.0
VERSE_PAUSE = 0.45
BLOCK_PAUSE = 0.90
TARGET_LUFS = -22.2
PEAK_CEILING_DB = -1.0
MP3_VBR_QUALITY = "7"
DEFAULT_MODEL = "kokoro-v1.0.fp16.onnx"
VOICES_FILE = "voices-v1.0.bin"
# Heart's pace with its pauses: 180,798 words in 16.34 hours (scripts/listen-batches.mjs).
WORDS_A_MINUTE = 184.4
# GitHub's limits for a public repository: 20 jobs at once, 256 in one run, 6 hours a job.
MAX_PARALLEL = 20
MAX_SHARDS = 256
PUBLIC_BASE = "https://audio.purifyapp.net"

# The voices, his picks of 2026-12-11 ("Heart is really nice, but I'd also say Charlotte is one of the
# best. And Quen to Ryan is actually really good also. And Ming 3 George is also really good. Those are
# the ones I'd use"), open licences alone (his word the same hour: "don't show any of the voices that are
# not public domain. Or open license"). Heart, the Bible's voice since 1.5, stays where the 1.9 and 2.0
# apps stream it, at the bucket's root; each new voice under its own name (docs/plans/v2.1/voices.md).
#   engine   kokoro: Kokoro 82M, Apache 2.0 (kokoro-onnx, the fp16 model of models.sha256)
#            ming:   Ming-3.0-tts 0.5B, Ant Group, MIT (its built-in voices, by name)
#            qwen:   Qwen3-TTS 12Hz 1.7B CustomVoice, Alibaba, Apache 2.0 (its preset voices, by name)
VOICES = {
    "af_heart": {"engine": "kokoro", "lang": "en-us", "prefix": ""},
    "charlotte": {"engine": "ming", "ip": "UK_Charlotte", "prefix": "charlotte/"},
    "george": {"engine": "ming", "ip": "UK_George", "prefix": "george/"},
    "ryan": {"engine": "qwen", "speaker": "ryan", "prefix": "ryan/"},
}
ENGINES = ("kokoro", "ming", "qwen")
# The Bibles that are read aloud, and each one's folder among the chapters: the King James the app carries, and since
# N35 the World English Bible (public/bibles/en-web/, public domain), which the apps' readers download.
TEXTS = {"kjv": "", "web": "web/"}
# The new engines' models and code, pinned: each is fetched at exactly this revision.
MING_MODEL = ("inclusionAI/Ming-3.0-tts-0.5B", "ffd36ab5764c39c7e5565dfed66a3aeeced58ab9")
MING_CODE = ("https://github.com/inclusionAI/Ming-3.0-tts.git", "c88c023ea6ccc08fd1e7a1d289cb6246c21deff1")
QWEN_MODEL = ("Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice", "0c0e3051f131929182e2c023b9537f8b1c68adfe")
# What hears every verse back (HeardBack): faster-whisper's small.en, MIT. The base model, used until 2027-01-02, missed a
# lost phrase it should have caught (George's Romans 2:4).
HEARING_MODEL = ("Systran/faster-whisper-small.en", "d1d751a5f8271d482d14ca55d9e2deeebbae577f")
NEW_TESTAMENT = "new-testament"
OLD_TESTAMENT = "old-testament"

SILENCE = array("f", [0.0])


# --- What is read -------------------------------------------------------------


def bible_books():
    return json.loads((ROOT / "data" / "bible" / "books.json").read_text(encoding="utf-8"))


def bible_chapter(ref, text="kjv"):
    book, n = parse_chapter(ref)
    if text == "web":
        # As the app keeps it: for each chapter, its verses as [number, words]. Its verses are its own (its Romans 14 has
        # 26, where the King James has those three at the end of 16).
        chapters = json.loads((ROOT / "public" / "bibles" / "en-web" / f"{book}.json").read_text(encoding="utf-8"))["chapters"]
        return {"verses": [{"n": v, "text": words} for v, words in chapters[n - 1]]}
    return json.loads((ROOT / "data" / "bible" / book / f"{n}.json").read_text(encoding="utf-8"))


def text_of(work):
    text = work.get("text", "kjv")
    if text not in TEXTS:
        raise SystemExit(f"{text!r} is not one of the Bibles that are read aloud ({', '.join(TEXTS)})")
    return text


def parse_chapter(ref):
    m = re.fullmatch(r"([a-z0-9-]+)/(\d{1,3})", ref)
    if not m:
        raise SystemExit(f"Not a chapter: {ref!r} (a book and a number, as john/1)")
    return m.group(1), int(m.group(2))


def testament_of(book):
    for b in bible_books():
        if b["slug"] == book:
            return b["testament"]
    raise SystemExit(f"No such book: {book!r}")


def words(text):
    return len(text.split())


def spoken(text):
    """What the voice is handed: the text as written, its ligatures and wide forms made plain."""
    return " ".join(unicodedata.normalize("NFKC", text).split())


def spoken_plainly(text):
    """The same for Ming and Qwen, which take a word alone for its letters: George read "O man" as "ohsee man" (Romans
    2:1 and 2:3, 2027-01-02). So the O that calls upon someone is written Oh, and a word all in capitals as a name."""
    text = re.sub(r"\bO\b(?![’'])", "Oh", spoken(text))
    return re.sub(r"\b[A-Z]{2,}\b", lambda m: m.group(0).capitalize(), text)


# Where a clause ends: after its stop and the quotation marks that close on it, or after a dash.
CLAUSE_END = re.compile(r"""(?<=[.:;?!])\s|(?<=[.:;?!][”’"')])\s|(?<=[.:;?!][”’"')][”’"')])\s|(?<=—)(?=\S)""")
# The rest a voice takes inside a verse read clause by clause, by what the clause ends with.
CLAUSE_PAUSE = {",": 0.26, ":": 0.36, ";": 0.36, "—": 0.36, ".": 0.45, "?": 0.45, "!": 0.45}
# The small words a reader may take a breath before, where a clause has no mark of its own, and that breath.
TURNS = set("and or nor but for against unto that which who whom whose when where because if as than with from by in into upon through until before after".split())
BREATH = 0.12


def clauses(text):
    """A verse in its own clauses, each with the rest after it: cut where a sentence or a part of one ends, and a clause
    still longer than fourteen words at its commas, never leaving fewer than four words alone."""
    parts = [p for p in CLAUSE_END.split(spoken(text)) if p.strip()]
    out = []
    for part in parts:
        part = part.strip()
        if words(part) <= 14:
            out.append(part)
            continue
        run = ""
        for bit in re.split(r"(?<=,)\s", part):
            run = f"{run} {bit}".strip()
            if words(run) >= 4:
                out.append(run)
                run = ""
        if run:
            out[-1:] = [f"{out[-1]} {run}"] if out and out[-1].endswith(",") else [*out[-1:], run]
    return with_rests(out)


def at_commas(text):
    """A clause cut at every comma, for one that does not come whole in one breath either: no part of fewer than two words."""
    out = []
    for bit in re.split(r"(?<=,)\s", spoken(text).strip()):
        if out and (words(out[-1]) < 2 or words(bit) < 2):
            out[-1] = f"{out[-1]} {bit}"
        else:
            out.append(bit)
    return with_rests(out)


def at_turn(text):
    """A clause with no mark to cut at, cut once: before a small word between two comings of one word, which is where these
    models leap from the first to the second and lose all between ("wrath against the day of wrath", Charlotte's Romans
    2:5, 2027-01-02), or of two that end alike ("accusing or else excusing"). Of several such places, the one that parts
    the longest word from its second coming, and then the nearest to the middle. Never fewer than two words alone."""
    bits = spoken(text).split()
    plain = [re.sub(r"[^a-z]", "", b.lower()) for b in bits]
    ends = [w[-5:] for w in plain]
    best = None
    for i in range(2, len(bits) - 1):
        if plain[i] not in TURNS:
            continue
        twice = (set(ends[:i]) & set(ends[i:])) - {""}
        if not twice:
            continue
        rank = (max(len(w) for w in twice), -abs(i - len(bits) / 2))
        if best is None or rank > best[0]:
            best = (rank, i)
    if best is None:
        return with_rests([" ".join(bits)])
    return [(" ".join(bits[: best[1]]), BREATH), *with_rests([" ".join(bits[best[1] :])])]


def with_rests(parts):
    """Each part with the rest after it, by what it ends with."""
    ends = [re.sub(r"[”’\"')\s]+$", "", p)[-1:] for p in parts]
    return [(p, CLAUSE_PAUSE.get(e, 0.26)) for p, e in zip(parts, ends)]


def still(samples, under_db=-20.0):
    """Where a take is not a voice: its fiftieths of a second this far under its loud ones, as runs of (start, end) in
    seconds. A breath or the end of a word is short; what is long is silence, or the hiss a model fills it with. A sound
    shorter than three of them in the middle of it is a crackle, not a voice."""
    frame = SR // 50
    rms = [math.sqrt(sum(x * x for x in samples[i : i + frame]) / frame) for i in range(0, len(samples) - frame + 1, frame)]
    if not rms:
        return []
    loud = sorted(rms)[int(0.9 * (len(rms) - 1))]
    low = [x < loud * 10 ** (under_db / 20) for x in rms]
    voice = 0
    for i, quiet in enumerate([*low, True]):
        if not quiet:
            voice += 1
        else:
            if 0 < voice < 3 and i > voice and i < len(low):
                low[i - voice : i] = [True] * voice
            voice = 0
    runs, start = [], None
    for i, quiet in enumerate([*low, False]):
        if quiet and start is None:
            start = i
        elif not quiet and start is not None:
            runs.append((start * frame / SR, i * frame / SR))
            start = None
    return runs


# No rest inside a verse is as long as this, and no word's end or breath before it: what is, is no voice.
NO_VOICE = 1.1


def without_hiss(samples, keep=0.2, fade=0.05):
    """A take without the long hiss a model may begin or end it with (George's Romans 2:22 in the World English Bible:
    five seconds of it where "do you rob temples?" was due, 2027-01-02), and whether one is left inside it."""
    runs = [r for r in still(samples) if r[1] - r[0] >= NO_VOICE]
    length = len(samples) / SR
    head = next((end for start, end in runs if start < 0.05), None)
    tail = next((start for start, end in runs if end > length - 0.05), None)
    inside = [r for r in runs if r[0] >= 0.05 and r[1] <= length - 0.05]
    if head is None and tail is None:
        return samples, bool(inside)
    a = round(max(0.0, head - keep) * SR) if head is not None else 0
    b = round(min(length, tail + keep) * SR) if tail is not None else len(samples)
    cut = samples[a:b]
    for i in range(min(len(cut), round(fade * SR))):
        k = i / (fade * SR)
        if tail is not None:
            cut[-1 - i] *= k
        if head is not None:
            cut[i] *= k
    return cut, bool(inside)


def trim(samples, floor_db=-46.0, before=0.02, after=0.06):
    """A take without the quiet it begins and ends with, so that the pause after a verse is the pause it is given."""
    frame = SR // 100
    loud = [max((abs(x) for x in samples[i : i + frame]), default=0.0) for i in range(0, len(samples), frame)]
    top = max(loud, default=0.0)
    heard = [i for i, x in enumerate(loud) if x > top * 10 ** (floor_db / 20)]
    if not top or not heard:
        return samples
    first = max(0, heard[0] * frame - round(before * SR))
    return samples[first : min(len(samples), (heard[-1] + 1) * frame + round(after * SR))]


# --- The voice ----------------------------------------------------------------


class StandIn:
    """No model: a quiet 240 Hz tone as long as the words (0.05 s a letter, at least 0.2 s). For the tests."""

    CYCLE = array("f", (0.25 * math.sin(2 * math.pi * i / 100) for i in range(100)))

    def speak(self, text, voice, attempt=0):
        n = max(int(SR * 0.05 * sum(c.isalnum() for c in text)), int(SR * 0.2))
        return (self.CYCLE * (n // 100 + 1))[:n]


def engine_of(voice):
    return VOICES[voice]["engine"]


def pinned(repo_rev):
    """A model's files at its pinned revision, fetched once into the Hugging Face cache. Asked for again after a wait
    where the site is busy: twenty runners ask at once."""
    from huggingface_hub import snapshot_download

    repo, rev = repo_rev
    for wait in (20, 60, 120, None):
        try:
            return snapshot_download(repo, revision=rev)
        except Exception as why:
            if wait is None:
                raise
            print(f"{repo}: {type(why).__name__}, asked again in {wait} s", flush=True)
            time.sleep(wait)


def fetch_code(to):
    """Ming-3.0-tts's code at its pinned commit (MING_CODE), and nothing else of its history."""
    url, commit = MING_CODE
    Path(to).mkdir(parents=True, exist_ok=True)
    for args in (["init", "-q"], ["fetch", "-q", "--depth", "1", url, commit], ["checkout", "-q", commit]):
        subprocess.run(["git", *args], cwd=to, check=True)
    print(f"{url} at {commit}")


def as_samples(y):
    out = array("f")
    out.frombytes(y.astype("<f4").tobytes())
    return out


class Kokoro:
    def __init__(self, models, model, threads=0):
        import onnxruntime as ort
        from kokoro_onnx import Kokoro as Engine

        opts = ort.SessionOptions()
        if threads:
            opts.intra_op_num_threads = threads
        session = ort.InferenceSession(str(Path(models) / model), opts, providers=["CPUExecutionProvider"])
        self.engine = Engine.from_session(session, str(Path(models) / VOICES_FILE))

    def speak(self, text, voice, attempt=0):
        if not re.search(r"\w", text):
            return array("f")
        audio, rate = self.engine.create(spoken(text), voice=voice, speed=SPEED, lang=VOICES[voice]["lang"])
        if rate != SR:
            raise SystemExit(f"The model spoke at {rate} Hz, not {SR}")
        return as_samples(audio)


class Ming:
    """Ming-3.0-tts 0.5B: a built-in voice by its name (VOICES' "ip"), its own text normalisation on (pynini),
    on the CPU. Its code is the pinned checkout (MING_CODE) at --ming-code. It speaks at 44.1 kHz, brought to
    the recorder's 24 by torchaudio. Each attempt seeds the flow head's noise differently, so a sentence spoken
    again (HeardBack) is a new take."""

    def __init__(self, code, threads=0):
        sys.path.insert(0, str(Path(code)))
        import torch
        import torchaudio

        if threads:
            torch.set_num_threads(threads)
        from ming_tts import MingTTS

        self.torch, self.torchaudio = torch, torchaudio
        self.engine = MingTTS(pinned(MING_MODEL), device="cpu", text_normalization=True)

    def speak(self, text, voice, attempt=0):
        import soundfile
        import tempfile

        if not re.search(r"\w", text):
            return array("f")
        self.torch.manual_seed(1000 + attempt)
        with tempfile.TemporaryDirectory() as tmp:
            wav = Path(tmp) / "s.wav"
            self.engine.synthesize(task="IP", text=spoken_plainly(text), language_id="English", controls={"ip": VOICES[voice]["ip"]}, output_path=str(wav))
            y, rate = soundfile.read(str(wav), dtype="float32")
        if y.ndim > 1:
            y = y.mean(axis=1)
        if rate != SR:
            y = self.torchaudio.functional.resample(self.torch.from_numpy(y), rate, SR).numpy()
        return as_samples(y)


class Qwen:
    """Qwen3-TTS 12Hz 1.7B CustomVoice: a preset voice by its name (VOICES' "speaker"), in English, on the CPU
    in float32, at 24 kHz. Each attempt seeds its sampling differently."""

    def __init__(self, threads=0):
        import torch

        if threads:
            torch.set_num_threads(threads)
        from qwen_tts import Qwen3TTSModel

        self.torch = torch
        self.engine = Qwen3TTSModel.from_pretrained(pinned(QWEN_MODEL), device_map="cpu", dtype=torch.float32)

    def speak(self, text, voice, attempt=0):
        import numpy as np

        if not re.search(r"\w", text):
            return array("f")
        self.torch.manual_seed(1000 + attempt)
        wavs, rate = self.engine.generate_custom_voice(text=spoken_plainly(text), language="English", speaker=VOICES[voice]["speaker"])
        if rate != SR:
            raise SystemExit(f"The model spoke at {rate} Hz, not {SR}")
        return as_samples(np.asarray(wavs[0], dtype=np.float32))


def plain_words(text):
    """Words to set side by side: lowercase letters only, each figure written as words (as the recogniser
    writes "a hundred and twenty" as 120)."""
    text = text.replace("’", "'")
    if re.search(r"\d", text):
        import inflect

        said = inflect.engine()
        text = re.sub(r"\d+", lambda m: " " + said.number_to_words(m.group(0), andword="") + " ", text)
    return re.findall(r"[a-z]+", text.lower().replace("'", ""))


# Old words the recogniser writes as today's: neither lost nor added.
AS_TODAY = {"ye": "you", "hath": "has", "hast": "has", "saith": "says", "doth": "does", "dost": "does", "doeth": "does", "doest": "does", "art": "are", "shalt": "shall", "wilt": "will", "thine": "thy", "oh": "o"}
# The small words that turn a sentence round. Each of them is heard, or the take is made again.
TURNING = {"not", "no", "nor", "never", "none", "neither", "nothing", "without"}


def lost_words(want, heard):
    """How the words heard stand beside the words given: the share of the given letters heard, in order; how many words
    were lost or added; and the words heard as other words, one for one, which is a name misheard or a word said wrongly.
    Letters decide whether two runs of words are one sound, so the recogniser's own spellings count for nothing ("for
    ever" heard as "forever", Psalm 117 on 2026-12-11; an old word written as today's): what counts is what is not there,
    what was not asked for, and a "not" that is not heard."""
    import difflib

    def sound(a, b):
        return difflib.SequenceMatcher(a=a, b=b, autojunk=False)

    want, heard = ([AS_TODAY.get(w, w) for w in side] for side in (want, heard))
    share = sum(size for _, _, size in sound("".join(want), "".join(heard)).get_matching_blocks()) / max(1, len("".join(want)))
    wrong, other = 0, []
    for op, i1, i2, j1, j2 in sound(want, heard).get_opcodes():
        a, b = "".join(want[i1:i2]), "".join(heard[j1:j2])
        if op == "equal" or a == b:
            continue
        turned = (TURNING & set(want[i1:i2])) ^ (TURNING & set(heard[j1:j2]))
        alike = op == "replace" and sound(a, b).ratio() >= 0.6 and abs(len(a) - len(b)) <= 3
        if turned or not (alike or i2 - i1 == j2 - j1):
            wrong += max(len(turned), i2 - i1, j2 - j1)
        elif not alike:
            other.append([" ".join(want[i1:i2]), " ".join(heard[j1:j2])])
    return share, wrong, other


class HeardBack:
    """Every verse heard back by speech recognition (HEARING_MODEL) before it is laid in its recording. A model of the
    new kind can drop, slur or add words, which Scripture cannot have. A take with a word lost or added (lost_words), or
    with a long hiss inside it (without_hiss), is spoken again with a new seed, up to three times, and one with a word
    heard as another word once more; a verse that is still not whole is spoken clause by clause, a clause that is not,
    comma by comma, and what is left, in two or three breaths (at_turn), each heard back the same way, since what these
    models lose is a phrase that comes twice in one breath (George's Romans 2:1, "for wherein thou judgest another",
    2027-01-02). The take heard best is kept. The report lists what was never heard whole (`misses`), the words heard as
    others (`others`) and the verses spoken in parts (`inParts`), for a person to listen to."""

    TRIES = 3

    def __init__(self, engine, threads=0):
        from faster_whisper import WhisperModel

        self.engine = engine
        self.asr = WhisperModel(pinned(HEARING_MODEL), device="cpu", compute_type="int8", cpu_threads=threads or 0)
        self.misses, self.others, self.in_parts = [], [], []

    def heard(self, samples):
        import numpy as np

        y = np.frombuffer(samples.tobytes(), dtype="<f4")
        # 24 kHz to the recogniser's 16 (two samples of three, linearly: enough to be heard right).
        y16 = np.interp(np.arange(0, len(y), 1.5), np.arange(len(y)), y).astype(np.float32)
        segments, _ = self.asr.transcribe(y16, language="en", beam_size=5, condition_on_previous_text=False)
        return " ".join(seg.text.strip() for seg in segments)

    def best_take(self, text, voice):
        """The best of up to TRIES takes: words lost or added, words heard as others, the sound, and what was heard."""
        want, best = plain_words(text), None
        for tryno in range(self.TRIES):
            samples, hiss = without_hiss(trim(self.engine.speak(text, voice, tryno)))
            if not want:
                return 0, [], samples, ""
            # A take far longer than its words (over a second a word, and ten seconds) talked on: not heard, made again.
            said = "" if len(samples) / SR > max(10.0, 1.0 * len(want)) else self.heard(samples)
            share, wrong, other = lost_words(want, plain_words(said))
            wrong += hiss
            if best is None or (wrong, len(other), 1 - share) < best[0]:
                best = ((wrong, len(other), 1 - share), other, samples, said)
            if not best[0][0] and (tryno or not other):
                break
        return best[0][0], best[1], best[2], best[3]

    def whole(self, text, voice, cuts=(clauses, at_commas, at_turn, at_turn)):
        """The best take of these words in one breath, or, where words are lost in every one, in smaller and smaller parts."""
        take = self.best_take(text, voice)
        for i, cut in enumerate(cuts):
            parts = cut(text) if take[0] else []
            if len(parts) < 2:
                continue
            takes = [self.whole(part, voice, cuts[i + 1 :]) for part, _ in parts]
            if sum(t[0] for t in takes) >= take[0]:
                return take
            audio = array("f")
            for k, (part, (_, rest)) in enumerate(zip(takes, parts)):
                audio.extend(part[2])
                if k < len(takes) - 1:
                    audio.extend(SILENCE * round(rest * SR))
            return sum(t[0] for t in takes), [o for t in takes for o in t[1]], audio, " | ".join(t[3] for t in takes)
        return take

    def speak(self, text, voice, attempt=0):
        lost, other, audio, said = self.whole(text, voice)
        if " | " in said:
            self.in_parts.append(said)
        if lost:
            self.misses.append({"text": text, "heard": said, "wrong": lost})
        elif other:
            self.others.append({"text": text, "heard": said, "words": other})
        return audio


# --- Laying the sound out, and its timings ------------------------------------


def lay_out(units):
    """Each (samples, pause after) in order. The times are rounded to the hundredth, as Heart's
    are, and each run of samples starts exactly at its rounded time, so the silence after it is
    its pause to within 5 ms and no time drifts from its sound. Returns the sound, each run's
    (start, end) and the length in seconds, which is the sound's own length."""
    audio = array("f")
    spans = []
    at = 0.0
    for samples, pause in units:
        start = round(at * SR)
        if start < len(audio):
            raise ValueError("a pause shorter than the rounding")
        audio.extend(SILENCE * (start - len(audio)))
        audio.extend(samples)
        end = round(at + len(samples) / SR, 2)
        spans.append((at, end))
        at = round(end + pause, 2)
    audio.extend(SILENCE * (round(at * SR) - len(audio)))
    return audio, spans, at


def record_chapter(voice_engine, voice, ref, text="kjv"):
    chapter = bible_chapter(ref, text)
    verses = chapter["verses"]
    audio, spans, seconds = lay_out([(voice_engine.speak(v["text"], voice), VERSE_PAUSE) for v in verses])
    rows = [{"n": v["n"], "at": a, "end": e, "text": v["text"]} for v, (a, e) in zip(verses, spans)]
    return audio, {"voice": voice, "seconds": seconds, "verses": rows}


def record_batch(voice_engine, voice, batch):
    units, counts = [], []
    for block in batch["blocks"]:
        sentences = block["sentences"]
        for i, sentence in enumerate(sentences):
            units.append((voice_engine.speak(sentence, voice), BLOCK_PAUSE if i == len(sentences) - 1 else VERSE_PAUSE))
        counts.append(len(sentences))
    audio, spans, seconds = lay_out(units)
    blocks, k = [], 0
    for block, count in zip(batch["blocks"], counts):
        row = {"at": block["at"]} if block.get("at") else {}
        row["s"] = [[a, e] for a, e in spans[k : k + count]]
        blocks.append(row)
        k += count
    return audio, {"voice": voice, "seconds": seconds, "blocks": blocks}


# --- Level and sound ----------------------------------------------------------


def ffmpeg(args, data=None):
    return subprocess.run(["ffmpeg", "-hide_banner", "-nostats", *args], input=data, capture_output=True, check=True)


def integrated_lufs(raw):
    """EBU R128 integrated loudness of float samples, by ffmpeg's meter: the meter Heart was measured with."""
    err = ffmpeg(["-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "pipe:0", "-af", "ebur128=framelog=quiet", "-f", "null", "-"], raw).stderr.decode()
    found = re.findall(r"I:\s+(-?\d+(?:\.\d+)?) LUFS", err)
    if not found:
        raise SystemExit("ffmpeg gave no loudness")
    return float(found[-1])


def longest_quiet(samples, threshold_db=-40.0):
    """The longest run of 10 ms frames this far under the loudest frame, in seconds."""
    import numpy as np

    x = np.frombuffer(samples, dtype=np.float32) if isinstance(samples, (bytes, bytearray)) else np.asarray(samples, dtype=np.float32)
    frame = SR // 100
    n = len(x) // frame
    if n == 0:
        return 0.0
    rms = np.sqrt((x[: n * frame].reshape(n, frame).astype(np.float64) ** 2).mean(1))
    quiet = rms <= rms.max() * 10 ** (threshold_db / 20)
    best = run = 0
    for q in quiet:
        run = run + 1 if q else 0
        best = max(best, run)
    return best / 100


def limit(y, ceiling):
    """Brings each sample over the ceiling under it with a smooth dip 5 ms either side of it,
    leaving every other sample as it was."""
    import numpy as np

    w = SR // 200
    ramp = np.hanning(2 * w + 1)
    y = y.copy()
    for _ in range(4):
        over = np.flatnonzero(np.abs(y) > ceiling)
        if not len(over):
            break
        gain = np.ones(len(y))
        for i in over:
            lo, hi = max(0, i - w), min(len(y), i + w + 1)
            dip = 1 - (1 - ceiling * 0.999 / abs(y[i])) * ramp[lo - (i - w) : hi - (i - w)]
            gain[lo:hi] = np.minimum(gain[lo:hi], dip)
        y *= gain
    return y


def finish(audio, path, kind_of_file):
    """Writes the sound. For real: brought to Heart's level and encoded as Heart's mp3s are.
    For the stand-in: a plain wav, untouched. Returns what was measured on the way."""
    if kind_of_file == "wav":
        with wave.open(str(path.with_suffix(".wav")), "wb") as w:
            w.setnchannels(1)
            w.setsampwidth(2)
            w.setframerate(SR)
            w.writeframes(array("h", (int(max(-1.0, min(1.0, s)) * 32767) for s in audio)).tobytes())
        return {}
    import numpy as np

    x = np.frombuffer(audio.tobytes(), dtype=np.float32).astype(np.float64)
    lufs_in = integrated_lufs(x.astype("<f4").tobytes())
    gain_db = TARGET_LUFS - lufs_in
    y = x * 10 ** (gain_db / 20)
    ceiling = 10 ** (PEAK_CEILING_DB / 20)
    over = int((np.abs(y) > ceiling).sum())
    # A recording at Heart's loudness has a handful of samples over Heart's peak (John 1: 4
    # of 7.8 million, in two places): each is brought under it by a 10 ms dip. Were there
    # many, the dips would be heard, so the whole recording is turned down instead.
    capped = over > len(y) / 1000
    if capped:
        gain_db = PEAK_CEILING_DB - 20 * math.log10(float(np.abs(x).max()))
        y = x * 10 ** (gain_db / 20)
    elif over:
        y = limit(y, ceiling)
    y = y.astype("<f4")
    raw = y.tobytes()
    ffmpeg(["-loglevel", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "pipe:0", "-c:a", "libmp3lame", "-q:a", MP3_VBR_QUALITY, "-id3v2_version", "0", str(path.with_suffix(".mp3"))], raw)
    return {
        "lufsIn": round(lufs_in, 2),
        "gainDb": round(gain_db, 2),
        "peakCapped": capped,
        "samplesLimited": 0 if capped else over,
        "peakDbfs": round(20 * math.log10(float(np.abs(y).max()) or 1e-9), 2),
        "longestQuiet": longest_quiet(raw),
        "mp3Bytes": path.with_suffix(".mp3").stat().st_size,
    }


# --- Where each recording goes --------------------------------------------------


def place(item):
    """Where the recording is written here, without its extension: as the app reads Heart's
    (lib/readAloud/chapters.ts, lib/listen/recordings.ts), each new voice under its own name, and
    the chapters of the World English Bible in a folder of their own among them."""
    kind = f"read/{TEXTS[text_of(item)]}" if item["kind"] == "chapter" else "listen/"
    return f"{VOICES[item['voice']]['prefix']}{kind}{item['id']}"


def target(item):
    """The bucket a recording goes to and its key there, without its extension. Heart: the Bible's public
    bucket (R2_BUCKET), behind audio.purifyapp.net, where every reader's app reads it. The new voices are
    Plus's (his word of 2026-12-11: "yes the voices should be plus"): a private bucket (R2_PLUS_BUCKET, with
    no public address), from which the server hands a reader who holds Plus a link that soon expires."""
    return ("R2_BUCKET" if item["voice"] == "af_heart" else "R2_PLUS_BUCKET"), place(item)


def guard(item, mode):
    """Heart's New Testament is published and its timings are in the app: a new recording of it
    would no longer match them, so it is only ever made to be measured, never uploaded. That is
    the King James's; she has not read the World English Bible's before."""
    if item["voice"] == "af_heart" and item["kind"] == "chapter" and text_of(item) == "kjv" and testament_of(parse_chapter(item["id"])[0]) == "NT" and mode != "dry":
        raise SystemExit(f"Heart's New Testament is already recorded ({item['id']}); it is never recorded again for the bucket.")


# --- The buckets ----------------------------------------------------------------


def need(name):
    if not os.environ.get(name):
        raise SystemExit(f"{name} is not set (an Actions secret: docs/1.9-build/OWNER-STEPS.md, V12)")
    return os.environ[name]


def aws(which, *args, quiet=True):
    """The aws command against the bucket named by its secret; "{bucket}" in an argument is
    its name."""
    name, endpoint = need(which), need("R2_ENDPOINT")
    need("AWS_ACCESS_KEY_ID")
    need("AWS_SECRET_ACCESS_KEY")
    env = dict(os.environ, AWS_DEFAULT_REGION="auto", AWS_REQUEST_CHECKSUM_CALCULATION="when_required", AWS_RESPONSE_CHECKSUM_VALIDATION="when_required")
    cmd = ["aws", *[a.replace("{bucket}", name) for a in args], "--endpoint-url", endpoint, "--region", "auto"]
    return subprocess.run(cmd, env=env, capture_output=quiet)


def in_bucket(which, key):
    return aws(which, "s3api", "head-object", "--bucket", "{bucket}", "--key", key).returncode == 0


def put(path, which, key):
    kind = "audio/mpeg" if path.suffix == ".mp3" else "application/json"
    done = aws(which, "s3", "cp", str(path), f"s3://{{bucket}}/{key}", "--content-type", kind, "--cache-control", "public, max-age=86400", "--only-show-errors", quiet=False)
    if done.returncode != 0:
        raise SystemExit(f"Upload failed: {key}")


# --- Plan -------------------------------------------------------------------------


def chapter_item(voice, ref, text="kjv"):
    """One chapter to record. Its Bible is named where it is not the King James."""
    other = {} if text == "kjv" else {"text": text}
    return {"voice": voice, "kind": "chapter", "id": ref, **other, "words": sum(words(v["text"]) for v in bible_chapter(ref, text)["verses"])}


def make_plan(run, batches_dir):
    batches_dir = Path(batches_dir)
    order = json.loads((batches_dir / "order.json").read_text(encoding="utf-8"))
    groups = {g["group"]: g["batches"] for g in order}
    mode = run["mode"]
    if mode not in ("dry", "full"):
        raise SystemExit("mode is dry or full")
    items = []
    for work in run["work"]:
        voice = work["voice"]
        if voice not in VOICES:
            raise SystemExit(f"{voice!r} is not one of the voices ({', '.join(sorted(VOICES))}): his picks of 2026-12-11")
        text = text_of(work)
        for group in work.get("groups", []):
            if group in (NEW_TESTAMENT, OLD_TESTAMENT):
                testament = "NT" if group == NEW_TESTAMENT else "OT"
                for b in bible_books():
                    if b["testament"] == testament:
                        items += [chapter_item(voice, f"{b['slug']}/{n}", text) for n in range(1, b["chapters"] + 1)]
            elif group in groups:
                items += [{"voice": voice, "kind": "batch", "id": b["id"], "words": b["words"]} for b in groups[group]]
            else:
                raise SystemExit(f"No such group: {group!r}")
        items += [chapter_item(voice, ref, text) for ref in work.get("chapters", [])]
        for bid in work.get("batches", []):
            batch = json.loads((batches_dir / f"{bid}.json").read_text(encoding="utf-8"))
            items.append({"voice": voice, "kind": "batch", "id": bid, "words": batch["words"]})
    seen = set()
    for item in items:
        guard(item, mode)
        key = (item["voice"], item["kind"], text_of(item), item["id"])
        if key in seen:
            raise SystemExit(f"Named twice: {key}")
        seen.add(key)
        item["minutes"] = round(item["words"] / WORDS_A_MINUTE, 2)
    # How many times real time each engine speaks on a runner: one number for all, or one for each engine
    # ({"kokoro": 3.3, "ming": 0.4, "qwen": 0.26}, measured on four cores on 2026-12-11).
    rtfs = run["rtf"]

    def rtf_of(engine):
        return float(rtfs[engine] if isinstance(rtfs, dict) else rtfs)

    # A shard is one engine's, so a runner sets up one engine.
    engines = sorted({engine_of(i["voice"]) for i in items}, key=ENGINES.index)
    if mode == "dry" and run.get("each"):
        # A runner for each recording: a few chapters in the slow engines, wanted within the hour.
        shards = [(engine_of(i["voice"]), [i]) for i in items]
    elif mode == "dry":
        voices = sorted({i["voice"] for i in items})
        shards = [(engine_of(v), [i for i in items if i["voice"] == v]) for v in voices]
    else:
        shards = []
        for engine in engines:
            mine = [i for i in items if engine_of(i["voice"]) == engine]
            total = sum(i["minutes"] for i in mine) / rtf_of(engine) / 60
            count = max(1, math.ceil(total / float(run["shardHours"])))
            # In whole waves of 20, so no shard waits alone for a second wave (a run of one engine).
            if len(engines) == 1 and count > MAX_PARALLEL:
                count = math.ceil(count / MAX_PARALLEL) * MAX_PARALLEL
            count = max(1, min(MAX_SHARDS - len(shards), count))
            parts = [[] for _ in range(count)]
            load = [0.0] * count
            for item in sorted(mine, key=lambda i: -i["minutes"]):
                k = load.index(min(load))
                parts[k].append(item)
                load[k] += item["minutes"]
            shards += [(engine, part) for part in parts]
    out = []
    for n, (engine, part) in enumerate(shards, 1):
        out.append({"shard": n, "engine": engine, "hours": round(sum(i["minutes"] for i in part) / rtf_of(engine) / 60, 2), "items": part})
    per_voice = {}
    for item in items:
        v = per_voice.setdefault(item["voice"], {"recordings": 0, "words": 0, "hoursOfSound": 0.0})
        v["recordings"] += 1
        v["words"] += item["words"]
        v["hoursOfSound"] = round(v["hoursOfSound"] + item["minutes"] / 60, 2)
    longest = max((s["hours"] for s in out), default=0)
    waves = math.ceil(len(out) / MAX_PARALLEL)
    return {
        "run": run["run"],
        "mode": mode,
        "model": run.get("model", DEFAULT_MODEL),
        "rtf": rtfs,
        "voices": per_voice,
        "hoursOfSound": round(sum(i["minutes"] for i in items) / 60, 1),
        "runnerHours": round(sum(s["hours"] for s in out), 1),
        "shards": out,
        "expectedHours": round(waves * longest, 1),
    }


def cmd_plan(a):
    run = json.loads(Path(a.run).read_text(encoding="utf-8"))
    plan = make_plan(run, a.batches)
    Path(a.out).parent.mkdir(parents=True, exist_ok=True)
    Path(a.out).write_text(json.dumps(plan, indent=1) + "\n", encoding="utf-8")
    for voice, v in plan["voices"].items():
        print(f"{voice}: {v['recordings']} recordings, {v['words']:,} words, {v['hoursOfSound']} hours of sound")
    print(f"{plan['mode']} run {plan['run']}: {plan['hoursOfSound']} hours of sound, about {plan['runnerHours']} runner hours at {plan['rtf']}x, {len(plan['shards'])} shards, the longest {max(s['hours'] for s in plan['shards'])} h, about {plan['expectedHours']} h from start to end")
    if os.environ.get("GITHUB_OUTPUT"):
        with open(os.environ["GITHUB_OUTPUT"], "a", encoding="utf-8") as f:
            # Each shard with its engine, which is what its runner sets up, and how many run at once: the free runners are
            # shared with the apps' builds and the gate, so a long run takes a part of them ("atOnce").
            f.write(f"shards={json.dumps([{'shard': s['shard'], 'engine': s['engine']} for s in plan['shards']])}\n")
            f.write(f"at_once={min(MAX_PARALLEL, int(run.get('atOnce', MAX_PARALLEL)))}\n")
            f.write(f"mode={plan['mode']}\nmodel={plan['model']}\n")
            # Whether the run sends any voice to the private bucket, whose name is a fifth secret.
            f.write(f"plus={'true' if any(v != 'af_heart' for v in plan['voices']) else 'false'}\n")


# --- Record -----------------------------------------------------------------------


def record_item(voice_engine, item, out, kind_of_file, batches_dir):
    started = time.time()
    if item["kind"] == "chapter":
        audio, timings = record_chapter(voice_engine, item["voice"], item["id"], text_of(item))
        units = len(timings["verses"])
    else:
        batch = json.loads(Path(item.get("file") or Path(batches_dir) / f"{item['id']}.json").read_text(encoding="utf-8"))
        if batch["id"] != item["id"]:
            raise SystemExit(f"{item['id']}: the batch file names {batch['id']}")
        audio, timings = record_batch(voice_engine, item["voice"], batch)
        units = sum(len(b["s"]) for b in timings["blocks"])
    spoke = time.time() - started
    path = Path(out) / place(item)
    path.parent.mkdir(parents=True, exist_ok=True)
    measured = finish(audio, path, kind_of_file)
    path.with_suffix(".json").write_text(json.dumps(timings) + "\n", encoding="utf-8")
    return {"voice": item["voice"], "kind": item["kind"], "text": text_of(item), "id": item["id"], "units": units, "seconds": timings["seconds"], "speakSeconds": round(spoke, 1), "rtf": round(timings["seconds"] / max(spoke, 1e-6), 2), "t0": round(started, 1), "t1": round(time.time(), 1), **measured}


def cmd_record(a):
    if a.plan:
        plan = json.loads(Path(a.plan).read_text(encoding="utf-8"))
        mode = plan["mode"]
        model = plan["model"]
        items = plan["shards"][a.shard - 1]["items"]
        # Two recorders of two threads each make 1.27 times the sound one of four makes on
        # four cores (John 1, 2026-11-16: 6.2x together against 5.4x), so a shard's
        # recordings are dealt between them.
        k, n = (int(x) for x in a.part.split("/"))
        items = items[k - 1 :: n]
    else:
        mode = "dry"
        model = a.model
        items = [{"voice": a.voice, "kind": "chapter", "text": a.text, "id": c} for c in a.chapter]
        for path in a.batch:
            batch = json.loads(Path(path).read_text(encoding="utf-8"))
            items.append({"voice": a.voice, "kind": "batch", "id": batch["id"], "file": path})
    upload = bool(a.upload)
    if upload and mode != "full":
        raise SystemExit("A dry run uploads nothing.")
    for item in items:
        guard(item, mode)
    engines = {engine_of(i["voice"]) for i in items}
    if len(engines) > 1:
        raise SystemExit(f"A shard is one engine's, not {sorted(engines)}")
    if a.engine == "stand-in":
        voice_engine = StandIn()
    else:
        kind = engines.pop() if engines else "kokoro"
        if kind == "kokoro":
            voice_engine = Kokoro(a.models, model, a.threads)
        elif kind == "ming":
            voice_engine = Ming(a.ming_code, a.threads)
        else:
            voice_engine = Qwen(a.threads)
        # The new engines are always heard back; Heart's Kokoro, which has read 260 chapters without a word
        # lost, when asked.
        if a.check or kind != "kokoro":
            voice_engine = HeardBack(voice_engine, a.threads)
    kind_of_file = "wav" if a.engine == "stand-in" else "mp3"
    deadline = time.time() + a.minutes * 60 if a.minutes else None
    out = Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    tag = f"{a.shard or 0}-{a.part.replace('/', 'of')}"
    report = out / f"report-{tag}.jsonl"
    left, done, kept = [], 0, 0
    for item in items:
        if deadline and time.time() > deadline:
            left.append(item)
            continue
        local = place(item)
        which, key = target(item)
        if upload and in_bucket(which, f"{key}.mp3") and in_bucket(which, f"{key}.json"):
            kept += 1
            continue
        if hasattr(voice_engine, "misses"):
            voice_engine.misses, voice_engine.others, voice_engine.in_parts = [], [], []
        row = record_item(voice_engine, item, out, kind_of_file, a.batches)
        if hasattr(voice_engine, "misses"):
            row["notHeard"], row["heardAsOthers"], row["inParts"] = voice_engine.misses, voice_engine.others, voice_engine.in_parts
        if upload:
            put(out / f"{local}.mp3", which, f"{key}.mp3")
            put(out / f"{local}.json", which, f"{key}.json")
            (out / f"{local}.mp3").unlink()
            row["uploaded"] = True
        with report.open("a", encoding="utf-8") as f:
            f.write(json.dumps(row) + "\n")
        done += 1
        print(f"{item['voice']} {TEXTS[row['text']]}{item['id']}: {row['seconds']} s of sound in {row['speakSeconds']} s ({row['rtf']}x)", flush=True)
    if left:
        (out / f"left-{tag}.json").write_text(json.dumps(left) + "\n", encoding="utf-8")
    print(f"recorded {done}, already in the bucket {kept}, left for the next run {len(left)}")


# --- Report -----------------------------------------------------------------------


def probe_file(mp3):
    info = json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "stream=codec_name,sample_rate,channels:format=duration", "-of", "json", str(mp3)], capture_output=True, check=True).stdout)
    s = info["streams"][0]
    duration = float(info["format"]["duration"])
    err = ffmpeg(["-i", str(mp3), "-af", "ebur128=framelog=quiet,astats=metadata=0:measure_perchannel=Peak_level:measure_overall=none", "-f", "null", "-"]).stderr.decode()
    lufs = re.findall(r"I:\s+(-?\d+(?:\.\d+)?) LUFS", err)
    peak = re.findall(r"Peak level dB:\s+(-?[\d.]+|-inf)", err)
    raw = ffmpeg(["-i", str(mp3), "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"]).stdout
    return {
        "codec": s["codec_name"],
        "rate": int(s["sample_rate"]),
        "channels": s["channels"],
        "seconds": round(duration, 2),
        "kbps": round(mp3.stat().st_size * 8 / duration / 1000, 1),
        "lufs": float(lufs[-1]) if lufs else None,
        "peakDbfs": float(peak[-1]) if peak else None,
        "longestQuiet": longest_quiet(raw),
        "raw": raw,
    }


def pauses(raw, spans):
    """The silence heard between each two spans, measured on the sound: the run of quiet 10 ms
    frames (40 dB under the loudest) around the middle of each gap the timings give."""
    import numpy as np

    x = np.frombuffer(raw, dtype=np.float32)
    frame = SR // 100
    n = len(x) // frame
    rms = np.sqrt((x[: n * frame].reshape(n, frame).astype(np.float64) ** 2).mean(1))
    quiet = rms <= rms.max() * 10 ** (-40 / 20)
    found = []
    for (_, end), (start, _) in zip(spans, spans[1:]):
        mid = min(n - 1, int((end + start) / 2 * 100))
        if not quiet[mid]:
            found.append(0.0)
            continue
        lo = hi = mid
        while lo > 0 and quiet[lo - 1]:
            lo -= 1
        while hi < n - 1 and quiet[hi + 1]:
            hi += 1
        found.append((hi - lo + 1) / 100)
    return found


def spans_of(timings):
    if "verses" in timings:
        return [(v["at"], v["end"]) for v in timings["verses"]]
    return [tuple(s) for b in timings["blocks"] for s in b["s"]]


def describe(mp3, timings, words_read=None):
    m = probe_file(mp3)
    spans = spans_of(timings)
    gaps = sorted(pauses(m.pop("raw"), spans))
    speech = sum(e - a for a, e in spans)
    row = {**m, "timed": round(timings["seconds"], 2)}
    if gaps:
        row["pause"] = {"median": gaps[len(gaps) // 2], "min": gaps[0], "max": gaps[-1]}
    if words_read:
        row["wordsPerSecond"] = round(words_read / speech, 2)
    return row


def cmd_report(a):
    out = Path(a.out)
    rows, lines = [], []
    heart = None
    if a.heart:
        book, n = parse_chapter(a.heart)
        ref = out / "_heart" / f"{book}-{n}.mp3"
        ref.parent.mkdir(parents=True, exist_ok=True)
        got = subprocess.run(["curl", "-sSfL", "--max-time", "120", "-o", str(ref), f"{PUBLIC_BASE}/read/{book}/{n}.mp3"])
        if got.returncode == 0:
            timings = json.loads((ROOT / "public" / "audio" / "read" / book / f"{n}.json").read_text(encoding="utf-8"))
            heart = describe(ref, timings, sum(words(v["text"]) for v in timings["verses"]))
            heart.update(voice="Heart's New Testament (the bucket)", id=a.heart)
            rows.append(heart)
        else:
            lines.append(f"Heart's {a.heart} could not be fetched from {PUBLIC_BASE} here, so nothing is measured beside it.")
            lines.append("")
    speeds, runners = {}, {}
    for f in out.glob("report-*.jsonl"):
        shard = f.stem.split("-")[1]
        for line in f.read_text(encoding="utf-8").splitlines():
            r = json.loads(line)
            s = speeds.setdefault(r["voice"], [0.0, 0.0])
            s[0] += r["seconds"]
            s[1] += r["speakSeconds"]
            w = runners.setdefault(shard, [0.0, r["t0"], r["t1"]])
            w[0] += r["seconds"]
            w[1], w[2] = min(w[1], r["t0"]), max(w[2], r["t1"])
    for mp3 in sorted(out.rglob("*.mp3")):
        if "_heart" in mp3.parts:
            continue
        timings = json.loads(mp3.with_suffix(".json").read_text(encoding="utf-8"))
        # Heart's own are at the top, each other voice's under its name (place, above).
        parts = mp3.relative_to(out).with_suffix("").as_posix().removeprefix(VOICES[timings["voice"]]["prefix"]).split("/")
        kind, rid = parts[0], "/".join(parts[1:])
        read = sum(words(v["text"]) for v in timings["verses"]) if kind == "read" else None
        row = describe(mp3, timings, read)
        row.update(voice=timings["voice"], id=rid)
        if heart and kind == "read" and rid == a.heart:
            row["againstHeart"] = round(row["timed"] / heart["timed"], 4)
        rows.append(row)
    lines.append("| voice | recording | s | kbit/s | Hz, ch | LUFS | peak dBFS | pause median (min to max) | longest quiet s | words/s | length / Heart's |")
    lines.append("|---|---|---:|---:|---|---:|---:|---|---:|---:|---:|")
    for r in rows:
        p = r.get("pause")
        lines.append(
            f"| {r['voice']} | {r['id']} | {r['seconds']} | {r['kbps']} | {r['rate']}, {r['channels']} | {r['lufs']} | {r['peakDbfs']} | "
            + (f"{p['median']} ({p['min']} to {p['max']})" if p else "")
            + f" | {r['longestQuiet']} | {r.get('wordsPerSecond', '')} | {r.get('againstHeart', '')} |"
        )
    if speeds:
        lines.append("")
        lines.append("| voice | sound s | speaking s | one recorder's real-time factor |")
        lines.append("|---|---:|---:|---:|")
        for voice, (sound, spent) in sorted(speeds.items()):
            lines.append(f"| {voice} | {round(sound, 1)} | {round(spent, 1)} | {round(sound / max(spent, 1e-6), 2)}x |")
        lines.append("")
        lines.append("| shard | sound s | from first start to last end, s | the runner's real-time factor |")
        lines.append("|---|---:|---:|---:|")
        for shard, (sound, t0, t1) in sorted(runners.items(), key=lambda kv: int(kv[0])):
            lines.append(f"| {shard} | {round(sound, 1)} | {round(t1 - t0, 1)} | {round(sound / max(t1 - t0, 1e-6), 2)}x |")
    text = "\n".join(lines)
    print(text)
    print(json.dumps(rows))
    if os.environ.get("GITHUB_STEP_SUMMARY"):
        with open(os.environ["GITHUB_STEP_SUMMARY"], "a", encoding="utf-8") as f:
            f.write(text + "\n")
    left = list(out.glob("left-*.json"))
    if left:
        raise SystemExit(f"{len(left)} shards ran out of time; their recordings are in left-*.json and a new run takes them up.")


def main():
    p = argparse.ArgumentParser(description="Records Purify's voices (scripts/voices/record.py)")
    sub = p.add_subparsers(dest="cmd", required=True)
    pl = sub.add_parser("plan")
    pl.add_argument("--run", default=str(ROOT / "scripts" / "voices" / "run.json"))
    pl.add_argument("--batches", default="listen-batches")
    pl.add_argument("--out", default="plan/plan.json")
    rc = sub.add_parser("record")
    rc.add_argument("--plan")
    rc.add_argument("--shard", type=int, default=0)
    rc.add_argument("--voice", choices=sorted(VOICES))
    rc.add_argument("--chapter", action="append", default=[])
    rc.add_argument("--text", choices=list(TEXTS), default="kjv", help="the Bible the chapters are read from")
    rc.add_argument("--batch", action="append", default=[])
    rc.add_argument("--batches", default="listen-batches")
    rc.add_argument("--out", required=True)
    rc.add_argument("--models", default=os.environ.get("VOICES_MODELS", str(Path.home() / ".cache" / "purify-voices")))
    rc.add_argument("--model", default=DEFAULT_MODEL)
    rc.add_argument("--threads", type=int, default=0)
    rc.add_argument("--part", default="1/1", help="this recorder's share of the shard, as 1/2")
    rc.add_argument("--engine", choices=["voice", "kokoro", "stand-in"], default="voice", help="the voice's own engine (kokoro, an older name for it), or the stand-in the tests use")
    rc.add_argument("--ming-code", default=os.environ.get("MING_CODE", str(Path.home() / ".cache" / "purify-voices" / "ming-code")), help="the pinned checkout of Ming-3.0-tts's code")
    rc.add_argument("--check", action="store_true", help="hear Heart's sentences back too (the new engines always are)")
    rc.add_argument("--upload", action="store_true")
    rc.add_argument("--minutes", type=float, default=0, help="start no recording after this many minutes")
    rp = sub.add_parser("report")
    rp.add_argument("--out", required=True)
    rp.add_argument("--heart", help="a New Testament chapter of Heart's to measure beside, as john/1")
    cd = sub.add_parser("code", help="fetch the pinned code Charlotte and George are spoken with")
    cd.add_argument("--to", required=True)
    wh = sub.add_parser("where")
    wh.add_argument("--voice", choices=sorted(VOICES), required=True)
    wh.add_argument("--chapter")
    wh.add_argument("--text", choices=list(TEXTS), default="kjv")
    wh.add_argument("--batch")
    a = p.parse_args()
    if a.cmd == "plan":
        cmd_plan(a)
    elif a.cmd == "record":
        if not a.plan and not a.voice:
            raise SystemExit("record needs --plan and --shard, or --voice with --chapter and --batch")
        cmd_record(a)
    elif a.cmd == "report":
        cmd_report(a)
    elif a.cmd == "code":
        fetch_code(a.to)
    else:
        item = {"voice": a.voice, "kind": "chapter" if a.chapter else "batch", "text": a.text, "id": a.chapter or a.batch}
        which, key = target(item)
        print(json.dumps({"bucket": which, "key": key, "local": place(item)}))


if __name__ == "__main__":
    main()
