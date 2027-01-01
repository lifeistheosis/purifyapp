# What a speech model hears in each cut verse, against the words it should hold: a word lost or a word too many.
import json, re, sys, difflib
from pathlib import Path
import subprocess
import numpy as np
from faster_whisper import WhisperModel
folder = Path(sys.argv[1]); only = sys.argv[2:]
made = json.loads((folder / "made.json").read_text()) if (folder / "made.json").exists() else [{"name": n.split("=")[0], "words": n.split("=", 1)[1]} for n in only]
sound = lambda f: np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",str(f),"-ac","1","-ar","16000","-f","s16le","-"],check=True,capture_output=True).stdout, dtype=np.int16).astype(np.float32)/32768.0
norm = lambda t: [w for w in re.sub(r"[^a-z' ]", " ", t.lower().replace("’", "'")).split()]
m = WhisperModel("small.en", device="cpu", compute_type="int8", cpu_threads=4)
bad = 0
for x in made:
    segs, _ = m.transcribe(sound(folder / f"{x['name']}.mp3"), language="en", beam_size=5, condition_on_previous_text=False, initial_prompt=None)
    heard = norm(" ".join(s.text for s in segs)); want = norm(x["words"])
    first, last = heard[:1] == want[:1], heard[-1:] == want[-1:]
    ratio = difflib.SequenceMatcher(a=want, b=heard, autojunk=False).ratio()
    ok = first and last and ratio > 0.8
    bad += not ok
    if not ok or len(made) < 10: print(("ok   " if ok else "LOOK ") + x["name"], f"{ratio:.2f}", "| want:", " ".join(want[:4]), "...", " ".join(want[-3:]), "| heard:", " ".join(heard[:6]), "...", " ".join(heard[-4:]))
print(f"{len(made)} verses, {bad} to look at")
