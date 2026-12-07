"""Promo edit 7: its editor pack on the SSM board.

His words, 2026-12-07: "allow me to open it on the editor", then "send the link in the ssm board".

The pack (pack.py) is a zip of 48 MB. The board's asset store takes no zip and nothing over 20 MiB, so:

  python3 docs/plans/promo-edits/edit-7/board/editor.py --split
      cuts the zip into parts of 12 MB, each wrapped as JSON as the board's idea files are, in .promo/edit-7/out/board,
      and prints them. Each is then uploaded to the board as an asset, with the timeline's picture.

  python3 docs/plans/promo-edits/edit-7/board/editor.py <the board's page> <where to write it> <picture blob> <part id> <part id> ...
      takes the board's page, with the piece already on it (entry.py), and adds under the sound desk a block with one
      button that puts the parts together again and hands the zip to the viewer (pack.js, the downloads capability),
      the picture of the timeline under a fold, and a line in the piece's history. Each place is found by its own
      words, and the script refuses if a place is not there exactly once. Nothing else on the page is touched.

The page must then be published with downloads added to what the board already declares (assets, and its store's
one rule), or the button says that this view cannot save a file.
"""
import base64
import hashlib
import html
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", "..", ".."))
OUT = os.path.join(ROOT, ".promo", "edit-7", "out")
ZIP = os.path.join(OUT, "send", "purify-2.0-trailer-intro-editor-pack.zip")
NAME = "Purify 2.0 trailer intro - editor pack.zip"
PART = 12 * 1024 * 1024          # as JSON in base64 a part is 16 MB, under the store's 20 MiB


def part_path(i, n):
    return os.path.join(OUT, "board", "editor-pack-part-%d-of-%d.json" % (i + 1, n))


def split():
    raw = open(ZIP, "rb").read()
    n = (len(raw) + PART - 1) // PART
    os.makedirs(os.path.join(OUT, "board"), exist_ok=True)
    for i in range(n):
        piece = raw[i * PART:(i + 1) * PART]
        body = {"v": 1, "name": NAME, "type": "application/zip", "part": i + 1, "of": n, "bytes": len(piece), "data": base64.b64encode(piece).decode()}
        with open(part_path(i, n), "w", encoding="utf8") as f:
            json.dump(body, f, separators=(",", ":"))
        print(part_path(i, n), "%.1f MB" % (os.path.getsize(part_path(i, n)) / 1e6))
    # put back together from the files as written, it is the zip
    back = b"".join(base64.b64decode(json.load(open(part_path(i, n)))["data"]) for i in range(n))
    print("parts", n, "| the zip", len(raw), "bytes, sha256", hashlib.sha256(raw).hexdigest(), "| together again the same:", back == raw)


def once(page, old, new, what):
    n = page.count(old)
    if n != 1:
        raise SystemExit("%s: its place is there %d times, not once" % (what, n))
    return page.replace(old, new)


def patch(src, dst, picture, parts):
    raw = open(ZIP, "rb").read()
    page = open(src, encoding="utf8").read()
    if 'id="p-trailer-2-0-intro"' not in page:
        raise SystemExit("the piece is not on this page: entry.py first")
    if 'id="sd-pack"' in page:
        raise SystemExit("the editor pack is on this page already")
    for p in parts:
        if len(p) != 32 or any(c not in "0123456789abcdef" for c in p):
            raise SystemExit("not an asset id: %s" % p)
    if len(parts) != (len(raw) + PART - 1) // PART:
        raise SystemExit("%d parts given, the zip is cut into %d" % (len(parts), (len(raw) + PART - 1) // PART))
    esc = lambda t: html.escape(t, quote=True)
    alt = ("A timeline. On top the film, with the news voices inside it. Under it eight sound tracks, each as long as the film and each starting at 0:00: "
           "background music, typing on the monitor, the monitor changing story, typing in the search bar, the pointer on the highlights, "
           "the build under the fast pages, the title's interference, the flash before the credit. Marks on each track show when its sound falls.")
    block = (
        '          <!-- The editor pack: added by hand on Dec 7 from a cloud chat, the trailer chat, on the owner\'s word ("allow me to open it on the editor", then "send the link in the ssm board"). Its zip (48 MB) is kept as %d assets, each a part wrapped as JSON; the script "The editor pack on the board" puts them together and hands the zip over with the downloads capability, which that publish added to what the board declares (assets and db as they were). A publish that declares capabilities without downloads leaves the button saying it cannot save. Port it into ssm/ at the next sync. -->\n' % len(parts)
        + '          <div class="sd-pack" id="sd-pack" data-name="%s" data-bytes="%d" data-sha256="%s" data-parts="%s">\n' % (esc(NAME), len(raw), hashlib.sha256(raw).hexdigest(), ",".join(parts))
        + '            <b>For your video editor</b>\n'
        + '            <p class="dim small">The same film as a pack: the film with the news voices, and the music and each sound effect as its own track. Put every file at the very start of the timeline and it is all in step. Mute a track and lay your own sound where its marks are.</p>\n'
        + '            <div class="sd-bar"><button class="btn" type="button" id="sd-pack-get">Download the editor pack</button><span class="dim small">%d MB, a zip</span><span class="sd-state" role="status"></span></div>\n' % round(len(raw) / 1e6)
        + '            <details><summary>How it sits in an editor</summary><img class="sd-pic" src="%s" alt="%s" width="1080" height="2054" loading="lazy"></details>\n' % (esc(picture), esc(alt))
        + '          </div>\n')
    css = ("/* The editor pack, under the desk: one button, its state, and the timeline's picture under a fold. */\n"
           ".sd-pack { display: grid; gap: 8px; max-width: 640px; padding-top: 14px; border-top: 1px solid var(--line); }\n"
           ".sd-pack > b { font-size: 14px; font-weight: 600; }\n"
           ".sd-pic { display: block; width: 100%; max-width: 420px; height: auto; border-radius: var(--r); }\n")
    js = "<script>" + open(os.path.join(HERE, "pack.js"), encoding="utf8").read() + "</script>\n"
    if "</script" in js[8:-10].lower():
        raise SystemExit("a closing tag inside the script")
    before = len(page.encode())
    page = once(page, '          <details><summary>The whole mix as one film</summary>\n', block + '          <details><summary>The whole mix as one film</summary>\n', "the block")
    page = once(page, '</style>\n<section id="works">', css + '</style>\n<section id="works">', "the styles")
    page = once(page, '<script>// The sound desk', js + '<script>// The sound desk', "the script")
    page = once(page, 'Leave the Vox in&quot;</li></ul></details>', 'Leave the Vox in&quot;</li><li><span class="dim">Dec 7</span> %s</li></ul></details>' % esc('"allow me to open it on the editor", "send the link in the ssm board": the pack for a video editor, to download here'), "the history")
    open(dst, "w", encoding="utf8").write(page)
    print("written", dst, "%.2f MB (was %.2f MB)" % (len(page.encode()) / 1e6, before / 1e6))


if __name__ == "__main__":
    if sys.argv[1:2] == ["--split"]:
        split()
    else:
        patch(sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4:])
