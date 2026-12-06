"""Fetch what the Santa edit is made from, into .promo/santa-edit/ (out of git), and check it.

  python fetch.py

The pictures (art.json) and the two faces from their open-licence packages. Every file is held to
the checksum it had when the edit was made; a file that differs is refused, never used.
Wikimedia answers "429 Too many requests" to a burst of full-size downloads: this waits and tries
again, slowly, rather than pressing it.
"""
import hashlib, json, os, subprocess, sys, tarfile, tempfile, time, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(os.path.dirname(HERE)))
ROOT = os.environ.get("SANTA_WORK") or os.path.join(REPO, ".promo", "santa-edit")
UA = {"User-Agent": "Mozilla/5.0 (X11; Linux x86_64)"}

FACES = [  # (package, file inside it, sha256 of that file, the name it is kept under); both OFL 1.1
    ("@fontsource/tinos@5.3.0", "files/tinos-latin-400-italic.woff2",
     "55fe58e551b07fc6586e4e632d10ebf50339fe1f0f4ec97cb55a2abc7d18ff79", "Tinos-Italic.ttf"),
    ("@fontsource/roboto-condensed@5.3.0", "files/roboto-condensed-latin-700-normal.woff2",
     "ab74f0c2d7ec37e44e017b9586675dd00c519591207dc3bbc8e003c5628dc9b7", "RobotoCondensed-Bold.ttf"),
]


def sha(data):
    return hashlib.sha256(data).hexdigest()


def get(url, tries=5):
    for t in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=180) as r:
                return r.read()
        except Exception as e:  # noqa: BLE001
            print("  waiting:", str(e)[:70])
            time.sleep(45 * (t + 1))
    sys.exit(f"could not fetch {url}")


def keep(rel, data, want):
    got = sha(data)
    if got != want:
        sys.exit(f"refused: {rel} is not the file the edit was made from ({got} != {want})")
    path = os.path.join(ROOT, rel)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "wb") as f:
        f.write(data)
    print("ok", rel)


def main():
    for p in json.load(open(os.path.join(HERE, "art.json"))):
        if p["key"].startswith("model_"):          # the two models: kept under models/
            rel = os.path.join("models", os.path.basename(p["file"]))
            path = os.path.join(ROOT, rel)
            if not (os.path.exists(path) and sha(open(path, "rb").read()) == p["sha256"]):
                keep(rel, get(p["source"]), p["sha256"])
            continue
        if "sha256_tif" in p:                      # the Library of Congress masters: TIFF, checked, then JPEG
            import cv2  # noqa: E402
            name = p["file"].split(" ")[0]
            path = os.path.join(ROOT, "src", name)
            if os.path.exists(path):
                print("ok", name, "(already here)")
                continue
            data = get(p["source"])
            if sha(data) != p["sha256_tif"]:
                sys.exit(f"refused: {p['source']} is not the master the edit was made from")
            tif = os.path.join(ROOT, "src", name + ".tif")
            open(tif, "wb").write(data)
            cv2.imwrite(path, cv2.imread(tif, cv2.IMREAD_COLOR), [cv2.IMWRITE_JPEG_QUALITY, 94])
            os.remove(tif)
            print("ok", name)
            continue
        rel = f"src/{p['file']}"
        path = os.path.join(ROOT, rel)
        if os.path.exists(path) and sha(open(path, "rb").read()) == p["sha256"]:
            print("ok", rel, "(already here)")
            continue
        keep(rel, get(p["source"]), p["sha256"])
        time.sleep(15)
    from fontTools.ttLib import TTFont  # pip install fonttools brotli
    with tempfile.TemporaryDirectory() as tmp:
        for pkg, inner, want, name in FACES:
            subprocess.run(["npm", "pack", pkg, "--silent", "--pack-destination", tmp], check=True, capture_output=True)
            tgz = [f for f in os.listdir(tmp) if f.endswith(".tgz") and pkg.split("/")[1].split("@")[0] in f][0]
            with tarfile.open(os.path.join(tmp, tgz)) as t:
                data = t.extractfile("package/" + inner).read()
            if sha(data) != want:
                sys.exit(f"refused: {pkg} {inner} differs from the face the edit was made with")
            src = os.path.join(tmp, os.path.basename(inner))
            open(src, "wb").write(data)
            font = TTFont(src)
            font.flavor = None
            os.makedirs(os.path.join(ROOT, "fonts"), exist_ok=True)
            font.save(os.path.join(ROOT, "fonts", name))
            print("ok", "fonts/" + name)
    print("then: python cutouts.py && python matte.py && python depth.py && python render.py")


if __name__ == "__main__":
    main()
