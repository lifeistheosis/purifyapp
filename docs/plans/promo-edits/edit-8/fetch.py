"""Promo edit 8: bring back what is outside git, into .promo/edit-8/: the pictures of art.json that are missing.

  python3 docs/plans/promo-edits/edit-8/fetch.py

The rest of what edit.py reads there is made or fetched once:
  fonts/DMSans-<weight>.ttf    the app's own DM Sans (app/fonts/google), one weight to a file, by fontTools' instancer
  fonts/DMSansX-<weight>.ttf   the same with its extended letters joined on, for the board's Serbian names
  depth.onnx                   Depth Anything V2 Small (Apache 2.0); the maps in depth/ are made by edit.py when missing
  ref/f/000.jpg to 572.jpg     the reference's frames, by yt-dlp and ffmpeg (docs/handoffs/promo-edits.md)
"""
import json
import os
import subprocess
import time

HERE = os.path.dirname(os.path.abspath(__file__))
ART = os.path.abspath(os.path.join(HERE, "..", "..", "..", "..", ".promo", "edit-8", "art"))
AGENT = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36"

os.makedirs(ART, exist_ok=True)
for p in json.load(open(os.path.join(HERE, "art.json"), encoding="utf8"))["pictures"]:
    path = os.path.join(ART, p["file"] + ".jpg")
    if os.path.exists(path):
        continue
    for wait in (0, 15, 60):          # Wikimedia answers 429 when it is asked too fast
        time.sleep(wait)
        said = subprocess.run(["curl", "-sSL", "-m", "60", "-A", AGENT, "-o", path + ".part", "-w", "%{http_code}",
                               p["fetched"].replace(" ", "%20")], capture_output=True, text=True).stdout
        if said == "200":
            os.replace(path + ".part", path)
            break
    print(p["file"], said)
    time.sleep(1)
