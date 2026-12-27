"""Promo edit 8: bring back what is outside git, into .promo/edit-8/. art.json says what it is and where it comes from.

  python3 -I fetch.py          fetches what is missing: the stretches of film (film/<name>/001.jpg and on) and the pictures (art/)
  python3 -I fetch.py check    says of each whether it is there and the same: as many pictures, and the same first one
  python3 -I fetch.py first    the pictures of the first design (first/art.json), which first/edit.py draws from

The rest of what the code reads there is made or fetched once:
  fonts/DMSans-<weight>.ttf    the app's own DM Sans (app/fonts/google), one weight to a file, by fontTools' instancer
  fonts/DMSansX-<weight>.ttf   the same with its extended letters joined on, for the board's Serbian names
  depth.onnx                   Depth Anything V2 Small (Apache 2.0), for the first design alone
  ref/f/000.jpg to 572.jpg     the reference's frames, by yt-dlp and ffmpeg -start_number 0 (docs/handoffs/promo-edits.md)
  ref/sound.m4a                its sound, the first of its three tracks, copied as it is (ffmpeg -map 0:a:0 -c copy)
"""
import json
import os
import subprocess
import sys
import urllib.parse
from concurrent.futures import ThreadPoolExecutor

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
WORK = os.path.abspath(os.path.join(HERE, "..", "..", "..", "..", ".promo", "edit-8"))
PROXY = os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy") or ""
CA = os.environ.get("SSL_CERT_FILE") or "/etc/ssl/certs/ca-certificates.crt"


def mark(path):
    """A picture in sixteen digits: whether each of 64 places in it is lighter than the place at its right."""
    a = Image.open(path).convert("L").resize((9, 8), Image.BILINEAR)
    n = 0
    for y in range(8):
        for x in range(8):
            n = n * 2 + (a.getpixel((x, y)) > a.getpixel((x + 1, y)))
    return n


def same(d, s):
    """Whether a stretch is there whole. Two pictures more or less, and a few places of the first, are the coder's doing."""
    fs = sorted(os.listdir(d)) if os.path.isdir(d) else []
    if not fs:
        return "missing"
    off = bin(mark(os.path.join(d, fs[0])) ^ int(s["first_picture"], 16)).count("1")
    return "the same" if abs(len(fs) - s["pictures"]) <= 2 and off <= 6 else "NOT the same: %d pictures for %d, %d places of 64 differ" % (len(fs), s["pictures"], off)


def stretch(s, films):
    d = os.path.join(WORK, "film", s["name"])
    if os.path.isdir(d) and os.listdir(d):
        return s["name"], same(d, s)
    os.makedirs(d, exist_ok=True)
    film = films[s["film"]]
    url = film["page"].replace("/details/", "/download/") + "/" + urllib.parse.quote(film["file"])
    r = subprocess.run(["ffmpeg", "-v", "error", "-y", "-ca_file", CA, "-tls_verify", "1", "-ss", str(s["start"]), "-i", url,
                        "-t", str(s["seconds"]), "-an", "-sn", "-fps_mode", "passthrough", "-q:v", "1", "-qmin", "1",
                        "-pix_fmt", "yuvj444p", os.path.join(d, "%03d.jpg")],
                       env=dict(os.environ, http_proxy=PROXY), capture_output=True, text=True)
    return s["name"], same(d, s) + (" " + r.stderr.strip()[-160:] if r.returncode else "")


def picture(p):
    path = os.path.join(WORK, "art", p["file"] + ".jpg")
    if os.path.exists(path):
        return p["file"], "there"
    os.makedirs(os.path.dirname(path), exist_ok=True)
    said = subprocess.run(["curl", "-sSL", "-m", "60", "-A", "generic-client/1.0", "-o", path + ".part", "-w", "%{http_code}",
                           p["fetched"].replace(" ", "%20")], capture_output=True, text=True).stdout
    if said == "200":
        os.replace(path + ".part", path)
    return p["file"], said


if __name__ == "__main__":
    what = sys.argv[1] if len(sys.argv) > 1 else ""
    art = json.load(open(os.path.join(HERE, "first" if what == "first" else "", "art.json"), encoding="utf8"))
    if what == "check":
        for s in art["stretches"]:
            print(s["name"], same(os.path.join(WORK, "film", s["name"]), s))
        for p in art["pictures"]:
            print(p["file"], "there" if os.path.exists(os.path.join(WORK, "art", p["file"] + ".jpg")) else "missing")
    else:
        with ThreadPoolExecutor(4) as pool:          # four at a time: the Internet Archive is slow, not weak
            for name, said in pool.map(lambda s: stretch(s, art["films"]), art.get("stretches", [])):
                print(name, said, flush=True)
            for name, said in pool.map(picture, art["pictures"]):
                print(name, said, flush=True)
