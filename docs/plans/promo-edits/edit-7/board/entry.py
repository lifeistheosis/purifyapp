"""Promo edit 7: its entry on the SSM board, with a sound desk.

His word, 2026-12-07: "put it in the SSM board. Once it's done re-rendering. And allow me to switch out the sound
effects with ease. So just place all your sound effects there. And same thing with the audio. Leave the Vox in ...
Just allow me to change the sound effects and the background music."

  python3 docs/plans/promo-edits/edit-7/board/entry.py <the board's page as read> <where to write it> <voices blob> <mix blob>

Takes the board's page as the Artifact tool saved it and writes it again with four things added, each at a place
found by its own words (and refused if those words are not there exactly once):

1. the piece, first under "With you" in In the works (that group's count and the funnel's go from 3 to 4): the film
   with the news voices only, and its sound desk. It names no platform and no style code: where the trailer is
   posted is his to decide, and the board has no style card for it yet;
2. the film's seven stand-in sounds, first in the Studio's Sounds list, each inlined as the house sounds are (the
   five short ones as WAV, sample for sample, since an MP3 softens a click and plays about 25 ms late; the music and
   the rise as MP3);
3. the desk's styles (desk.css) and its script (desk.js);
4. a line in the page's note to whoever reads its source.

Nothing else on the page is touched. The two films are assets of the board, uploaded before this runs.
"""
import base64
import html
import io
import json
import os
import subprocess
import sys
import wave

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", "..", ".."))
OUT = os.path.join(ROOT, ".promo", "edit-7", "out")
SOUND = os.path.join(OUT, "sound")
KEY = "trailer-2-0-intro"
RECORD = "https://github.com/lifeistheosis/purifyapp/tree/ccr-07896cf2-bo0afd/docs/plans/promo-edits/edit-7"

# The stand-in sounds, as the Studio lists them: (id, the cues it serves, name, what it is).
SOUNDS = [
    ("trailer-music", ["music"], "Trailer music (stand-in)", "A low tone struck on every half beat, then a quiet chord. To be replaced by his music."),
    ("trailer-key", ["keys-monitor", "keys-search"], "Trailer key", "One key of a keyboard: a click and a low knock."),
    ("trailer-static", ["tear"], "Trailer static", "A tenth of a second of static, as the monitor changes story."),
    ("trailer-click", ["click"], "Trailer click", "A pointer pressed, or let go."),
    ("trailer-rise", ["rise"], "Trailer rise", "A rise of four seconds, cut dead at its top."),
    ("trailer-interference", ["interference"], "Trailer interference", "A second and a half of static in bursts, under the title's torn frames."),
    ("trailer-burst", ["burst"], "Trailer burst", "One frame of static."),
]
FILES = {"trailer-music": "music.wav", "trailer-key": "fx-keys-search.wav", "trailer-static": "fx-tear.wav", "trailer-click": "fx-click.wav",
         "trailer-rise": "fx-rise.wav", "trailer-interference": "fx-interference.wav", "trailer-burst": "fx-burst.wav"}


def samples(path):
    w = wave.open(path)
    x = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, w.getnchannels())[:, 0].astype(np.float32) / 32768
    return x, w.getframerate()


def mp3(x, rate, kbps):
    """A long sound as an MP3 in base64, as the board inlines its house sounds. A browser plays an MP3 about 25 ms
    late (the codec's own delay, measured in Chromium: 1105 samples at 44.1 kHz), which is under one frame."""
    raw = subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(rate), "-ac", "1", "-i", "-", "-ar", "44100", "-ac", "1",
                          "-c:a", "libmp3lame", "-b:a", "%dk" % kbps, "-f", "mp3", "-"], input=x.astype(np.float32).tobytes(), capture_output=True, check=True).stdout
    return "data:audio/mpeg;base64," + base64.b64encode(raw).decode()


def wav(x, rate):
    """A short sound as it was rendered, sample for sample (16 bits, one channel): an MP3 softens a click and plays
    it late, and these fall on single frames."""
    out = io.BytesIO()
    w = wave.open(out, "wb")
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(rate)
    w.writeframes(np.round(np.clip(x, -1, 1) * 32767).astype("<i2").tobytes())
    w.close()
    return "data:audio/wav;base64," + base64.b64encode(out.getvalue()).decode()


def shape(x):
    """The sound's shape as the board draws one: 48 bars in a box 96 by 24."""
    n = 48
    parts = np.array_split(np.abs(x), n)
    peak = max(1e-6, max(float(p.max()) if len(p) else 0.0 for p in parts))
    d = ""
    for i, p in enumerate(parts):
        h = max(1.6, round((float(p.max()) if len(p) else 0.0) / peak * 22, 1))
        y = round((24 - h) / 2, 1)
        d += "M%d %sh1.3v%sh-1.3z" % (i * 2, ("%g" % y), ("%g" % h))
    return d


def clock(sec):
    return "%d:%02d" % (int(sec) // 60, int(sec) % 60)


def jpeg(frame_time, vf, quality):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", "%.2f" % frame_time, "-i", os.path.join(OUT, "edit-7-intro.mp4"), "-frames:v", "1",
                          "-vf", vf, "-q:v", str(quality), "-f", "mjpeg", "-"], capture_output=True, check=True).stdout
    return "data:image/jpeg;base64," + base64.b64encode(raw).decode()


def build(voices_blob, mix_blob):
    cues = json.load(open(os.path.join(SOUND, "cues.json")))
    by_key = {c["key"]: c for c in cues["effects"]}
    esc = lambda t: html.escape(t, quote=True)

    # ---- the sounds, as rows of the Studio's list
    rows, gains, loud = [], {}, 0.0
    for sid, serves, name, what in SOUNDS:
        x, rate = samples(os.path.join(SOUND, FILES[sid]))
        if sid == "trailer-music":
            x = x[:int(40.75 * rate)]                         # it ends where the title's interference begins
            peak = float(np.abs(x).max())
            gains["music"] = round(peak / 0.9, 5)             # the file is brought to a full level; this brings it back to the mix's
            x = x / peak * 0.9
            loud = round(float(np.sqrt(np.mean(x * x))), 5)   # its loudness: other music is set to this, not to its peak
        else:
            for k in serves:
                gains[k] = by_key[k]["gain"]
        data = mp3(x, rate, 64) if sid == "trailer-music" else mp3(x, rate, 96) if sid == "trailer-rise" else wav(x, rate)
        secs = len(x) / rate
        rows.append(
            '    <div class="st-snd" role="listitem" id="%s" data-tags="trailer" data-text="%s">\n' % (sid, esc((name + " " + what + " 2.0 trailer intro").lower()))
            + '      <button type="button" class="st-play" data-src="%s" aria-label="Play %s"><svg class="st-i-play" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg><svg class="st-i-stop" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><rect x="7" y="7" width="10" height="10" rx="1.5" fill="currentColor"/></svg></button>\n' % (data, esc(name))
            + '      <div class="st-snd-t"><b>%s</b><span>%s</span></div>\n' % (esc(name), esc(what))
            + '      <span class="st-wave" aria-hidden="true"><svg viewBox="0 0 96 24" preserveAspectRatio="none"><path id="wv-%s" d="%s"/></svg><i><svg viewBox="0 0 96 24" preserveAspectRatio="none"><use href="#wv-%s"/></svg></i></span>\n' % (sid, shape(x), sid)
            + '      <span class="st-len">%s s</span>\n' % ("%.2f" % secs if secs < 10 else "%.1f" % secs)
            + '      <span class="st-kind">2.0 trailer</span>\n'
            + '      <span class="st-used">Used in the 2.0 trailer\'s intro</span>\n'
            + '      \n'
            + '    </div>\n')
    sounds = ('    <!-- The 2.0 trailer intro\'s sounds (ids trailer-*): added by hand on Dec 7 from a cloud chat, on the owner\'s word ("just place all your sound effects there. And same thing with the audio"). Stand-ins made in code, inlined so they play anywhere; the piece\'s sound desk (id sd-trailer, In the works) plays them over its film and lets him change each. Port them into ssm/ at the next sync. -->\n'
              + "".join(rows))

    # ---- the desk's rows
    first = lambda k: by_key[k]["at"][0][0]
    last = lambda k: by_key[k]["at"][-1][0]
    when = {
        "music": "0:02 to 0:41 · a stand-in, to be replaced",
        "keys-monitor": "%d keys, %s to %s" % (len(by_key["keys-monitor"]["at"]), clock(first("keys-monitor")), clock(last("keys-monitor") + 1)),
        "tear": "%d times: %s" % (len(by_key["tear"]["at"]), ", ".join(clock(a) for a, _ in by_key["tear"]["at"])),
        "keys-search": "%d keys, %s to %s" % (len(by_key["keys-search"]["at"]), clock(first("keys-search")), clock(last("keys-search") + 1)),
        "click": "%d clicks, %s to %s" % (len(by_key["click"]["at"]), clock(first("click")), clock(last("click"))),
        "rise": "%s to %s" % (clock(first("rise")), clock(first("rise") + by_key["rise"]["seconds"])),
        "interference": "%s to %s" % (clock(first("interference")), clock(first("interference") + 1.44)),
        "burst": "at %s" % clock(first("burst")),
    }
    names = {"music": "Background music", "keys-monitor": "Typing on the monitor", "tear": "The monitor changing story", "keys-search": "Typing in the search bar",
             "click": "The pointer on the highlights", "rise": "The build under the fast pages", "interference": "The title's interference", "burst": "The flash before the credit"}
    default = {k: sid for sid, serves, _, _ in SOUNDS for k in serves}
    desk = ['          <div class="sd-row"><div class="sd-t"><b>News voices</b><span>0:04 to 0:35 · the broadcasts\' own words</span></div><span class="sd-kept">In the picture. They stay.</span></div>\n']
    for k in ("music", "keys-monitor", "tear", "keys-search", "click", "rise", "interference", "burst"):
        at = [[0, 1]] if k == "music" else by_key[k]["at"]
        desk.append(
            '          <div class="sd-row" data-cue="%s" data-default="%s" data-gain="%s" data-at="%s"%s%s><div class="sd-t"><b>%s</b><span>%s</span></div>'
            % (k, default[k], gains[k], esc(json.dumps(at, separators=(",", ":"))), " data-many" if k.startswith("keys") else "", ' data-rms="%s"' % loud if k == "music" else "", esc(names[k]), esc(when[k]))
            + '<select id="sd-pick-%s" aria-label="Sound for %s"></select>' % (k, esc(names[k].lower()))
            + '<label class="sd-own">My own<input type="file" id="sd-file-%s" accept="audio/*,video/mp4,.mp3,.wav,.m4a,.aac,.ogg" aria-label="Use a file of my own for %s"></label>' % (k, esc(names[k].lower()))
            + '<label class="sd-lv">Level<input type="range" id="sd-level-%s" min="0" max="200" step="5" value="100" aria-label="Level of %s"><output for="sd-level-%s">100%%</output></label></div>\n' % (k, esc(names[k].lower()), k))

    poster = jpeg(14.3, "crop=1920:864:0:108,scale=480:216", 6)
    thumb = jpeg(14.3, "crop=560:746:685:227,scale=84:112", 5)
    q = lambda t: esc(t)
    article = (
        '<!-- The 2.0 trailer\'s intro, with you (its Approve and Changes buttons are left out, as the meek edit\'s are): added by hand on Dec 7 from a cloud chat, the trailer chat, on the owner\'s word ("put it in the SSM board ... allow me to switch out the sound effects with ease ... Leave the Vox in"). Its film carries the news voices only; the sound desk under it (id sd-trailer, the script "The sound desk" near the end of the page, styles .sd-*) plays the Studio\'s sounds over it and keeps what he chooses in the store at desk/trailer-2-0-intro. Port it into ssm/ at the next sync. -->\n'
        '<article class="piece vq wq" id="p-%s" data-changed="2026-12-07">\n' % KEY
        + '      <div class="vq-row">\n'
        + '        <img class="thumb s" src="%s" alt="">\n' % thumb
        + '        <div class="vq-main"><h3>The 2.0 trailer: its intro</h3></div>\n'
        + '        <span class="vq-facts">Edit · 3 of 6 gates</span>\n'
        + '        <span class="vq-act"><button type="button" class="vq-more" aria-expanded="false" aria-controls="wq-%s">Details<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 10l5 5 5-5"/></svg></button></span>\n' % KEY
        + '      </div>\n'
        + '      <div class="vq-detail wq-detail" id="wq-%s"><div class="vq-in"><div class="vq-cols wq-cols">\n' % KEY
        + '        <div class="wq-a">\n'
        + '          <div class="gates" role="img" aria-label="The six gates"><span class="g done">✓ Brief</span><span class="g done">✓ Build</span><span class="g done">✓ Check</span><span class="g now">You</span><span class="g todo">Post</span><span class="g todo">Numbers</span></div>\n'
        + '          <div class="row"><span class="pill warn">With you</span></div>\n'
        + '          <b class="sd-head" id="sd-head">Sound editor</b>\n'
        + '          <div class="stage sd-stage"><video id="sd-video" controls playsinline preload="metadata" src="%s" poster="%s"></video></div>\n' % (voices_blob, poster)
        + '          <p class="dim small">This film carries the news voices only. The sounds listed under it play over it, so what you hear is the whole mix. Change one and play again.</p>\n'
        + '          <div class="sd" id="sd-trailer" data-desk="%s" data-video="sd-video">\n' % KEY
        + "".join(desk)
        + '          </div>\n'
        + '          <div class="sd-bar"><button class="btn" type="button" id="sd-play">Play with these sounds</button><button class="btn small" type="button" id="sd-reset">Back to the stand-ins</button><span class="sd-state" id="sd-state" role="status"></span></div>\n'
        + '          <p class="dim small">Pick any sound of the board for a row (they are all in Studio, Sounds, where the film\'s own seven are first), or My own for a file from this device, or None. A sound you put in is set to the level of the one it replaces, and Level turns it up or down from there. A short sound falls on every key; a longer one, a recording of typing, plays once from the first key. What you choose is kept, and the next render uses it.</p>\n'
        + '          <details><summary>The whole mix as one film</summary>\n'
        + '          <div class="stage sd-stage"><video controls playsinline preload="none" src="%s" poster="%s"></video></div>\n' % (mix_blob, poster)
        + '          <p class="dim small">As rendered on Dec 7, with the stand-in sounds in it.</p></details>\n'
        + '        </div>\n'
        + '        <div class="wq-b">\n'
        + '          <p class="dim small">%s</p>\n' % q("The first 48 seconds of the 2.0 drop trailer, in the manner of a documentary's cold open he sent (Onyx Lumora's, measured frame by frame). A monitor in a dark room plays real broadcasts, each cut off by the next: NBC, Fox reading Gallup, ABC7, ABC, CBS, MSNBC; 21 cuts and no shot twice. The question is typed into Google's own page: Is Christianity dying in America. Real articles answer, first the fall (Pew 2019, Gallup 2021), then the turn (Pew 2025, \"Has Slowed, May Have Leveled Off\"; Barna 2025, \"Young Adults Lead a Resurgence in Church Attendance\"). Then: INTRODUCING PURIFY 2.0. Grey, by his word. Every headline is its publisher's own.")
        + '          <p class="dim small">%s</p>\n' % q("The sound is in parts. The news voices stay. The background music and the seven sound effects are stand-ins made in code, and each can be changed in the sound editor, under the film.")
        + '          <p class="dim small">%s <a href="%s">Its record, scripts and measurements</a>.</p>\n' % (q("To post: his to decide, and never promoted, since the broadcasts, their marks and the pages are borrowed (a holder can ask for a takedown). The rest of the trailer is still to make. The film at full size was sent to him in the chat."), RECORD)
        + '          <details><summary>History</summary><ul class="look">'
        + '<li><span class="dim">Dec 7</span> %s</li>' % q("Asked: \"we need to work on a v2.0 update video. one thats a edit then a explanation\"")
        + '<li><span class="dim">Dec 7</span> %s</li>' % q("His reference and an NBC report: \"copy that design 1-to-1 ... this is just the intro\"")
        + '<li><span class="dim">Dec 7</span> %s</li>' % q("The storyboard, 17 stills: \"they look good for the intro make it grery rather than greren though\"")
        + '<li><span class="dim">Dec 7</span> %s</li>' % q("First cut: \"this is like a 9 out of 10\", \"the sound effects is vibe coded\", \"Make sure each frame is unique\"")
        + '<li><span class="dim">Dec 7</span> %s</li>' % q("21 cuts, 21 shots; the sound in parts: \"put it in the SSM board ... allow me to switch out the sound effects with ease ... Leave the Vox in\"")
        + '</ul></details>\n'
        + '        </div>\n'
        + '      </div></div></div>\n'
        + '    </article>\n')
    return article, sounds


def once(page, old, new, what):
    n = page.count(old)
    if n != 1:
        raise SystemExit("%s: its place is there %d times, not once" % (what, n))
    return page.replace(old, new)


def main():
    src, dst, voices_blob, mix_blob = sys.argv[1:5]
    page = open(src, encoding="utf8").read()
    if 'id="p-%s"' % KEY in page or 'id="sd-trailer"' in page:
        raise SystemExit("the piece is on this page already")
    article, sounds = build(voices_blob, mix_blob)
    css = "<style id=\"sd-style\">\n" + open(os.path.join(HERE, "desk.css"), encoding="utf8").read() + "</style>\n"
    js = "<script>" + open(os.path.join(HERE, "desk.js"), encoding="utf8").read() + "</script>\n"
    if "</script" in js[8:-10].lower() or "</style" in css[10:-9].lower():
        raise SystemExit("a closing tag inside the script or the styles")
    before = len(page)
    page = once(page, '<h3>With you</h3><span class="vq-n">3</span></div><div class="pieces">', '<h3>With you</h3><span class="vq-n">4</span></div><div class="pieces">' + article, "the piece")
    page = once(page, '<div class="step "><b>3</b><span>With you</span></div>', '<div class="step "><b>4</b><span>With you</span></div>', "the funnel's count")
    page = once(page, '<section id="works">', css + '<section id="works">', "the styles")
    page = once(page, '<div class="st-sounds" id="st-sound-list" role="list">\n', '<div class="st-sounds" id="st-sound-list" role="list">\n' + sounds, "the sounds")
    page = once(page, '<span class="sub">49 house sounds made in code</span>', '<span class="sub">56 sounds made in code: 49 of the house, 7 of the 2.0 trailer</span>', "the sounds' count")
    page = once(page, 'data-f="" aria-pressed="true">All 49</button>', 'data-f="" aria-pressed="true">All 56</button>', "the All chip")
    page = once(page, 'data-f="alerts" aria-pressed="undefined">Alerts 3</button>', 'data-f="alerts" aria-pressed="undefined">Alerts 3</button><button class="chip" type="button" data-f="trailer" aria-pressed="undefined">2.0 trailer 7</button>', "the trailer chip")
    page = once(page, '<script>(function () {\n  var root = document.documentElement, hold = document.getElementById("ssm-hold"), y = null;', js + '<script>(function () {\n  var root = document.documentElement, hold = document.getElementById("ssm-hold"), y = null;', "the script")
    page = once(page, 'ideas, log and\ndays. -->', 'ideas, log and\ndays; and desk, what he chose on a piece\'s sound desk (the 2.0 trailer\'s intro: id="sd-trailer", kept at desk/trailer-2-0-intro). -->', "the note to readers")
    open(dst, "w", encoding="utf8").write(page)
    print("written", dst, "%.2f MB (was %.2f MB)" % (len(page.encode()) / 1e6, before / 1e6))


if __name__ == "__main__":
    main()
