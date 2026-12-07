// The sound desk (2026-12-07, from the trailer chat, on his word: "allow me to switch out the sound effects with ease
// ... So just place all your sound effects there. And same thing with the audio. Leave the Vox in ... Just allow me to
// change the sound effects and the background music."). The picture carries the news voices only. Every other sound is
// a row: what it is, when it falls, which of the Studio's sounds plays there, and how loud. The sounds follow the
// picture: play, pause or move the video and they keep step. A sound put in a row is set to the level of the one it
// replaces (a short sound by its peak, the music by its loudness over the film), and the row's slider turns it up or
// down from there. A choice is kept in the board's store (desk/<key>), so the next render uses it. A file of his own
// is kept as an asset, wrapped as JSON as the board's idea files are (the store takes no audio type), and named in the
// same document. Where the store does not answer, the desk still plays.
(() => {
  const desk = document.getElementById("sd-trailer");
  const video = desk && document.getElementById(desk.getAttribute("data-video"));
  if (!desk || !video) return;
  const AC = window.AudioContext || window.webkitAudioContext;
  const key = desk.getAttribute("data-desk");
  const rows = [...desk.querySelectorAll(".sd-row[data-cue]")];
  const stateEl = document.getElementById("sd-state"), playBtn = document.getElementById("sd-play"), resetBtn = document.getElementById("sd-reset");
  const say = (t) => { if (stateEl) stateEl.textContent = t; };
  const ID = /^[0-9a-f]{32}$/;
  const FILM = 48;          // seconds: no sound is measured or heard past the film's end
  let ctx = null, out = null, live = [], db = null, assets = null, turn = 0, saving = Promise.resolve();
  const bufs = new Map();   // a sound decoded once
  const fits = new WeakMap(); // a decoded sound's peak and loudness, measured once
  const faders = {};        // cue -> the gain its slider sets
  const own = {};           // cue -> { name, asset, n, get }: a file of his own
  const places = (row) => { try { return JSON.parse(row.getAttribute("data-at")) || []; } catch (e) { return []; } };
  const unb64 = (s) => { const bin = atob(s), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u.buffer; };
  const pick = (row) => row.querySelector("select");
  const slider = (row) => row.querySelector('input[type="range"]');
  const levelOf = (row) => { const s = slider(row), v = s ? parseFloat(s.value) : 100; return isFinite(v) ? Math.max(0, Math.min(200, v)) / 100 : 1; };
  const showLevel = (row) => { const o = row.querySelector("output"); if (o) o.textContent = Math.round(levelOf(row) * 100) + "%"; };
  // the board's sounds, as the Studio lists them now (on his PC it lists his own as well)
  const listed = () => [...document.querySelectorAll("#st-sound-list .st-snd")].map((r) => {
    const b = r.querySelector(".st-play"), n = r.querySelector(".st-snd-t b");
    const src = b ? b.getAttribute("data-src") || (document.documentElement.dataset.local === "1" && b.dataset.local ? "/_studio/f/" + b.dataset.local : "") : "";
    return { id: r.id, name: n ? n.textContent : r.id, src, film: (" " + (r.getAttribute("data-tags") || "") + " ").indexOf(" trailer ") !== -1 };
  }).filter((s) => s.id && s.src);
  const bytesOf = (src) => (src.startsWith("data:") ? Promise.resolve(unb64(src.slice(src.indexOf(",") + 1))) : fetch(src).then((r) => { if (!r.ok) throw new Error("missing"); return r.arrayBuffer(); }));
  const decode = (k, get) => {
    if (!bufs.has(k)) bufs.set(k, get().then((ab) => new Promise((ok, no) => ctx.decodeAudioData(ab, ok, no))));
    return bufs.get(k);
  };
  const fit = (buf) => {
    if (fits.has(buf)) return fits.get(buf);
    const span = Math.min(buf.length, Math.round(FILM * buf.sampleRate));
    let peak = 0, sum = 0;
    for (let c = 0; c < buf.numberOfChannels; c++) { const x = buf.getChannelData(c); for (let i = 0; i < span; i++) { const v = x[i] < 0 ? -x[i] : x[i]; if (v > peak) peak = v; sum += v * v; } }
    const f = { peak, rms: Math.sqrt(sum / Math.max(1, span * buf.numberOfChannels)) };
    fits.set(buf, f);
    return f;
  };
  // how much to turn a sound up or down so that it sits where the stand-in sat
  const match = (row, buf) => {
    const f = fit(buf), loud = parseFloat(row.getAttribute("data-rms"));
    if (!(f.peak > 0.0001)) return 0;
    const byPeak = 0.9 / f.peak;
    return Math.min(8, loud > 0 && f.rms > 0 ? Math.min(loud / f.rms, byPeak) : byPeak);
  };

  const fill = () => {
    const all = listed();
    for (const row of rows) {
      const sel = pick(row);
      const keep = sel.options.length ? sel.value : row.getAttribute("data-default");
      const add = (to, v, t) => { const o = document.createElement("option"); o.value = v; o.textContent = t; to.appendChild(o); };
      const group = (label, items) => { if (!items.length) return; const g = document.createElement("optgroup"); g.label = label; for (const s of items) add(g, s.id, s.name); sel.appendChild(g); };
      sel.textContent = "";
      add(sel, "", "None");
      if (own[row.dataset.cue]) add(sel, "own", "Mine: " + own[row.dataset.cue].name);
      group("The trailer's own", all.filter((s) => s.film));
      group("The board's sounds", all.filter((s) => !s.film));
      sel.value = [...sel.options].some((o) => o.value === keep) ? keep : "";
    }
  };
  const bufferFor = (row) => {
    const v = pick(row).value, cue = row.dataset.cue;
    if (!v) return Promise.resolve(null);
    if (v === "own") return own[cue] ? decode("o:" + cue + ":" + own[cue].n, own[cue].get) : Promise.resolve(null);
    const s = listed().find((x) => x.id === v);
    return s ? decode("s:" + s.id, () => bytesOf(s.src)) : Promise.resolve(null);
  };

  const heard = () => { if (out) out.gain.value = video.muted ? 0 : video.volume; };
  const unlock = () => {
    if (!AC) return false;
    if (!ctx) {
      ctx = new AC(); out = ctx.createGain(); out.connect(ctx.destination); heard();
      for (const row of rows) { const g = ctx.createGain(); g.gain.value = levelOf(row); g.connect(out); faders[row.dataset.cue] = g; }
      // a browser that held the sound until a tap: once it lets go, fall in with the picture
      ctx.onstatechange = () => { if (ctx.state === "running" && !video.paused) start(); };
    }
    // an iPhone on silent would mute these: they are what he pressed play for
    try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) { /* older Safari */ }
    if (ctx.state === "suspended") { const p = ctx.resume(); if (p && p.catch) p.catch(() => {}); }
    return true;
  };
  const stop = () => { turn++; for (const n of live) { try { n.stop(); } catch (e) { /* it had ended */ } } live = []; };
  const start = () => {
    if (!unlock()) { say("This browser cannot play the sounds over the picture."); return; }
    stop();
    const mine = turn;
    Promise.all(rows.map((row) => bufferFor(row).then((buf) => [row, buf], () => [row, null]))).then((got) => {
      if (mine !== turn || video.paused) return;
      if (ctx.state !== "running") { say("Press Play with these sounds: this browser holds sound until a tap."); return; }
      const rate = video.playbackRate > 0 ? video.playbackRate : 1;
      const lead = 0.05, t0 = ctx.currentTime + lead, v0 = video.currentTime + lead * rate;
      let missing = 0;
      for (const [row, buf] of got) {
        if (!buf) { if (pick(row).value) missing++; continue; }
        let at = places(row);
        // a short sound falls on every key; a longer one (a typing recording) plays once, from the first key
        if (row.hasAttribute("data-many") && buf.duration > 0.6 && at.length) at = [[at[0][0], Math.max.apply(null, at.map((p) => p[1]))]];
        const level = (parseFloat(row.getAttribute("data-gain")) || 1) * match(row, buf);
        for (const [sec, g] of at) {
          if (sec >= FILM || sec + buf.duration <= v0) continue;
          const n = ctx.createBufferSource(), gn = ctx.createGain();
          n.buffer = buf; n.playbackRate.value = rate; gn.gain.value = level * g; n.connect(gn); gn.connect(faders[row.dataset.cue]);
          if (sec >= v0) n.start(t0 + (sec - v0) / rate); else n.start(t0, v0 - sec);
          live.push(n);
        }
      }
      if (missing) say(missing === 1 ? "One sound could not be read, so it is silent." : missing + " sounds could not be read, so they are silent.");
    });
  };
  video.addEventListener("playing", start);
  for (const ev of ["pause", "waiting", "seeking", "ended"]) video.addEventListener(ev, stop);
  video.addEventListener("seeked", () => { if (!video.paused) start(); });
  video.addEventListener("ratechange", () => { if (!video.paused) start(); });
  video.addEventListener("volumechange", heard);
  // any tap on the picture or the desk wakes the sound system, so the picture's own play button works too
  for (const ev of ["pointerdown", "touchend", "click", "play"]) video.addEventListener(ev, unlock);
  desk.addEventListener("pointerdown", unlock);
  if (playBtn) playBtn.addEventListener("click", () => {
    unlock();
    if (video.paused) { if (video.ended) video.currentTime = 0; const p = video.play(); if (p && p.catch) p.catch(() => say("The picture did not start. Press play on it.")); } else video.pause();
  });
  const label = () => { if (playBtn) playBtn.textContent = video.paused ? "Play with these sounds" : "Pause"; };
  for (const ev of ["play", "pause", "ended"]) video.addEventListener(ev, label);

  // what is chosen, kept for the next render
  const choice = () => {
    const c = {};
    for (const row of rows) {
      const v = pick(row).value, cue = row.dataset.cue;
      c[cue] = v === "own" && own[cue] ? { use: "own", name: own[cue].name, asset: own[cue].asset || "" } : v ? { use: "sound", id: v } : { use: "none" };
      c[cue].level = levelOf(row);
    }
    return c;
  };
  const save = () => {
    if (!db) { say("It plays here. It is not saved: the board's store did not answer."); return; }
    const body = { kind: "desk", key, at: new Date().toISOString(), cues: choice() };
    saving = saving.then(() => db.doc("desk/" + key).set(body)).then(() => say("Saved. The next render uses these."), (e) => say("Not saved (" + ((e && e.code) || "no answer") + "). It still plays here."));
  };
  const fromStore = (name, asset) => ({ name, asset, n: asset, get: () => fetch("/_blob/" + asset).then((r) => { if (!r.ok) throw new Error("missing"); return r.json(); }).then((j) => unb64(String(j.data || ""))) });
  const apply = (cues) => {
    if (!cues || typeof cues !== "object") return;
    for (const row of rows) {
      const c = cues[row.dataset.cue];
      if (c && c.use === "own" && ID.test(String(c.asset || ""))) own[row.dataset.cue] = fromStore(String(c.name || "my file").slice(0, 80), String(c.asset));
    }
    fill();
    for (const row of rows) {
      const c = cues[row.dataset.cue], sel = pick(row), s = slider(row);
      if (!c) continue;
      const v = c.use === "own" ? "own" : c.use === "sound" ? String(c.id || "") : "";
      if ([...sel.options].some((o) => o.value === v)) sel.value = v;
      if (s && typeof c.level === "number" && isFinite(c.level)) { s.value = String(Math.round(Math.max(0, Math.min(2, c.level)) * 100)); showLevel(row); if (faders[row.dataset.cue]) faders[row.dataset.cue].gain.value = levelOf(row); }
    }
    if (!video.paused) start();
  };

  // a file of his own for one row
  let count = 0;
  const take = (row, file) => {
    const cue = row.dataset.cue;
    if (file.size > 14 * 1024 * 1024) { say("That file is over 14 MB. A shorter or smaller one will fit."); return; }
    say("Reading " + file.name + " ...");
    file.arrayBuffer().then((ab) => {
      const bytes = new Uint8Array(ab), name = String(file.name || "my file").slice(0, 80);
      own[cue] = { name, asset: "", n: "local" + (++count), get: () => Promise.resolve(bytes.slice().buffer) };
      fill();
      pick(row).value = "own";
      if (!video.paused) start();
      if (!assets) { say(name + " plays here for now. It is not saved: the board's store did not answer."); return; }
      let bin = "";
      for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
      const blob = new Blob([JSON.stringify({ v: 1, name, type: String(file.type || ""), bytes: bytes.length, data: btoa(bin) })], { type: "application/json" });
      say("Saving " + name + " ...");
      return assets.upload(blob, { type: "application/json" }).then((res) => { if (own[cue] && own[cue].name === name && res && ID.test(res.id)) { own[cue].asset = res.id; save(); } },
        (e) => say(name + " plays here, but could not be saved (" + ((e && e.code) || "no answer") + ")."));
    }, () => say("That file could not be read."));
  };
  desk.addEventListener("change", (e) => {
    const row = e.target.closest(".sd-row[data-cue]");
    if (!row) return;
    if (e.target.type === "file") { const f = e.target.files && e.target.files[0]; if (f) take(row, f); e.target.value = ""; return; }
    if (e.target.type === "range") { save(); return; }
    if (e.target.tagName === "SELECT") { save(); if (!video.paused) start(); }
  });
  // the slider is heard as it moves, and saved when it is let go
  desk.addEventListener("input", (e) => {
    const row = e.target.type === "range" && e.target.closest(".sd-row[data-cue]");
    if (!row) return;
    showLevel(row);
    const g = faders[row.dataset.cue];
    if (g && ctx) g.gain.setTargetAtTime(levelOf(row), ctx.currentTime, 0.02);
  });
  desk.addEventListener("focusin", (e) => { if (e.target.tagName === "SELECT" && e.target.options.length - 1 - (own[e.target.closest(".sd-row").dataset.cue] ? 1 : 0) !== listed().length) fill(); });
  if (resetBtn) resetBtn.addEventListener("click", () => {
    for (const row of rows) {
      const sel = pick(row), d = row.getAttribute("data-default") || "", s = slider(row);
      sel.value = [...sel.options].some((o) => o.value === d) ? d : "";
      if (s) { s.value = "100"; showLevel(row); if (faders[row.dataset.cue]) faders[row.dataset.cue].gain.value = 1; }
    }
    save();
    if (!video.paused) start();
  });

  fill();
  for (const row of rows) { const sel = pick(row), d = row.getAttribute("data-default") || ""; if ([...sel.options].some((o) => o.value === d)) sel.value = d; showLevel(row); }
  label();
  // The link to this editor is the board's link ending in the piece's own id (his word, 2026-12-07: "Send me the link
  // to the editor of the video"). The board already brings a piece into view when its link is opened; this opens the
  // piece as well and stops at the editor, so the link lands on the film and its sounds.
  const piece = desk.closest(".piece"), head = document.getElementById("sd-head");
  const arrive = () => {
    if (!piece || !piece.id || location.hash !== "#" + piece.id) return;
    let tries = 0;
    const go = () => {
      if (piece.offsetParent === null) { if (++tries < 50) setTimeout(go, 200); return; }
      const more = piece.querySelector(".vq-more");
      if (more && more.getAttribute("aria-expanded") === "false") more.click();
      setTimeout(() => { (head || video).scrollIntoView({ block: "start" }); }, 600);
    };
    go();
  };
  arrive();
  window.addEventListener("hashchange", arrive);
  if (window.claude && window.claude.use) {
    window.claude.use("db").then((d) => { if (!d) return; db = d; return d.doc("desk/" + key).get().then((snap) => { if (snap && snap.exists) apply((snap.data() || {}).cues); }); }).catch(() => {});
    window.claude.use("assets").then((a) => { assets = a || null; }, () => {});
  }
})();
