#!/usr/bin/env python3
# What each voice says of itself where a reader chooses one (N35): one verse, Matthew 11:28, the same for all of them, cut
# out of that voice's own reading of Matthew 11, so what is heard there is what will be heard in the chapters.
#
#   env/bin/python scripts/voices/samples.py --heart <folder> [--out <a recorder's out folder> ...]
#
# <folder> keeps Heart's Matthew 11, fetched once from audio.purifyapp.net. --out: a run's artifact, in which each voice's
# reading is <voice>/read/matthew/11.mp3 with its timings beside it. Every voice found is cut again; one that is not keeps
# what it has. Each gives
#   public/audio/listen/voices/<voice>-<print>.mp3   the sound, about 30 KB, streamed by the apps
# and a row in data/voices/samples.json, of the same shape as a Verse of the Day's (lib/today/verseSound.ts): how long it
# is, when each word begins and the last one ends, and the sound's own shape. <print> is the sound's own, so another sound
# is another file. The words are timed by speech recognition against the verse's own words, and a word it does not find is
# said and timed between its neighbours.
import argparse
import difflib
import hashlib
import json
import re
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import record  # noqa: E402
import verse_of_day  # noqa: E402

ROOT = record.ROOT
SOUNDS = ROOT / "public" / "audio" / "listen" / "voices"
ROWS = ROOT / "data" / "voices" / "samples.json"
NOTE = "One verse in each voice, for choosing among them: public/audio/listen/voices/. Written by scripts/voices/samples.py; do not edit by hand."
CHAPTER, VERSE = "matthew/11", 28
HEART = "https://audio.purifyapp.net/read/matthew/11.mp3"
LEAD, TAIL = 0.15, 0.35
ORDER = ["heart", "charlotte", "george", "ryan"]
SR = record.SR


def words_at(asr, y, words):
    """Each word's start, then the last one's end, in seconds of `y`: as heard, and between its neighbours where it was not."""
    import numpy as np

    y16 = np.interp(np.arange(0, len(y), SR / 16000), np.arange(len(y)), y).astype(np.float32)
    segments, _ = asr.transcribe(y16, language="en", word_timestamps=True, beam_size=5, condition_on_previous_text=False)
    plain = lambda w: re.sub(r"[^a-z]", "", w.lower().replace("our", "or"))  # noqa: E731
    heard = [(plain(w.word), w.start, w.end) for s in segments for w in s.words]
    want = [plain(w) for w in words]
    at = [None] * len(words)
    for m in difflib.SequenceMatcher(a=want, b=[w for w, _, _ in heard], autojunk=False).get_matching_blocks():
        for k in range(m.size):
            at[m.a + k] = heard[m.b + k][1]
    lost = [w for w, t in zip(words, at) if t is None]
    at[0] = at[0] if at[0] is not None else 0.0
    end = heard[-1][2]
    for i, t in enumerate(at):
        if t is None:
            j = next((j for j in range(i, len(at)) if at[j] is not None), len(at))
            after = at[j] if j < len(at) else end
            at[i] = at[i - 1] + (after - at[i - 1]) / (j - i + 1)
    return at + [end], lost


def main():
    import numpy as np
    from faster_whisper import WhisperModel

    p = argparse.ArgumentParser()
    p.add_argument("--heart", type=Path, required=True)
    p.add_argument("--out", type=Path, nargs="*", default=[])
    a = p.parse_args()
    a.heart.mkdir(parents=True, exist_ok=True)
    mine = a.heart / "11.mp3"
    if not mine.exists():
        subprocess.run(["curl", "-sSf", "--retry", "3", "-o", str(mine), HEART], check=True)
    found = {"heart": (mine, ROOT / "public" / "audio" / "read" / f"{CHAPTER}.json")}
    for out in a.out:
        for mp3 in sorted(out.glob(f"*/read/{CHAPTER}.mp3")):
            found[mp3.parents[2].name] = (mp3, mp3.with_suffix(".json"))

    text = next(v["text"] for v in record.bible_chapter(CHAPTER)["verses"] if v["n"] == VERSE)
    kept = json.loads(ROWS.read_text(encoding="utf-8")) if ROWS.exists() else {}
    rows = kept.get("voices", {})
    asr = WhisperModel(record.pinned(record.HEARING_MODEL), device="cpu", compute_type="int8")
    SOUNDS.mkdir(parents=True, exist_ok=True)
    for voice, (mp3, timings) in found.items():
        v = next(v for v in json.loads(timings.read_text(encoding="utf-8"))["verses"] if v["n"] == VERSE)
        raw = record.ffmpeg(["-loglevel", "error", "-i", str(mp3), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"]).stdout
        y = np.frombuffer(raw, dtype=np.float32)
        y = y[int(max(0, v["at"] - 0.05) * SR) : int((v["end"] + 0.1) * SR)]
        at, lost = words_at(asr, y, text.split())
        first, last = max(0.0, at[0]), min(at[-1], len(y) / SR)
        cut = y[int(max(0, first - LEAD) * SR) : int(min(len(y) / SR, last + TAIL) * SR)].copy()
        cut = np.concatenate([np.zeros(int(max(0, LEAD - first) * SR), dtype=np.float32), cut])
        edge = int(0.02 * SR)
        cut[:edge] *= np.linspace(0, 1, edge)
        cut[-edge:] *= np.linspace(1, 0, edge)
        shift = max(0, first - LEAD) - max(0, LEAD - first)
        at = [t - shift for t in at[:-1]] + [last - shift]
        pcm = np.clip(cut * 32767, -32768, 32767).astype("<i2").tobytes()
        name = f"{voice}-{hashlib.sha256(pcm).hexdigest()[:8]}"
        record.ffmpeg(["-loglevel", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-", "-codec:a", "libmp3lame", "-q:a", "5", "-map_metadata", "-1", str(SOUNDS / f"{name}.mp3")], pcm)
        rows[voice] = {
            "file": name,
            "s": round(len(cut) / SR, 2),
            "at": [round(t * 100) for t in at],
            "wave": verse_of_day.wave_of(cut, at[0], at[-1]),
        }
        print(f"{voice}: {rows[voice]['s']} s, {(SOUNDS / f'{name}.mp3').stat().st_size // 1024} KB, {name}" + (f"; not heard, timed between: {', '.join(lost)}" if lost else ""))
    ROWS.parent.mkdir(parents=True, exist_ok=True)
    said = ",\n".join(f"  {json.dumps(v)}: {json.dumps(rows[v], separators=(', ', ': '))}" for v in ORDER if v in rows)
    ROWS.write_text(f'{{\n "note": {json.dumps(NOTE)},\n "text": {json.dumps(text, ensure_ascii=False)},\n "voices": {{\n{said}\n }}\n}}\n', encoding="utf-8")
    used = {f"{r['file']}.mp3" for r in rows.values()}
    for old in SOUNDS.glob("*.mp3"):
        if old.name not in used:
            print(f"no row names {old.name} any more: take it away by hand")


if __name__ == "__main__":
    main()
