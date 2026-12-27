// Promo edit 9: the stage, in the page film.mjs opens. wear(t) puts on everything the picture shows at one moment of the
// film, and knows nothing but the time, so a still and the render cannot differ.
//
// One phone, one shot, no cut: it stands in front, turns to one side and the other as its page changes, comes near for the
// prayer, and turns round at the end. Its pages are the app's own (screens.mjs), moved by their own parts, and a tab gives
// way to the next as the app itself changes them. What the film
// adds is its words, a round finger mark, four corner brackets on the part that is meant, the ring, and the phone's back.
//
// Every movement runs on the app's house curve and comes to rest once, at its end.

(() => {
  const [W, H] = [1080, 1920]; // the film
  const [PW, PH] = [412, 846]; // the phone's screen, in the app's own pixels

  // ── The sound's clock ──────────────────────────────────────────────────

  const BEAT = 0.624;
  const BARS = [0.19, 2.69, 5.19, 7.68, 10.18, 12.67, 15.17, 17.67];
  const at = (bar, beat = 0) => BARS[bar] + beat * BEAT;

  const CUE = {
    mark: at(0), // the cross and the name rise
    through: at(0, 2), // the camera sets off
    inside: at(0, 3) + 0.2, // it is in Today's picture, and begins to draw back
    today: at(1), // Today's parts arrive
    discover: at(1, 2), // a tap in the bar, and the next tab
    bible: at(1, 3), // and the next
    list: at(2) - 0.2, // Settings, with its list of Churches rising
    choose: at(2, 1), // a Church is chosen
    fall: at(2, 2) - 0.2, // the list goes, and Today comes back with that Church's day
    readings: at(2, 3) - 0.12,
    calendar: at(3) - 0.2,
    days: [at(3, 1), at(3, 2)], // the forefeast, and the feast
    feast: at(3, 3), // what the second day is
    prayer: at(4) - 0.2,
    changes: [at(4, 1), at(4, 2), at(4, 2.5), at(4, 3), at(4, 3.5)],
    rope: at(5) - 0.2,
    knot: at(5) + 0.24,
    ring: at(5, 1) - 0.12, // the knot opens on a new saint's face
    life: at(5, 1) + 0.06, // his Life comes behind it
    land: at(5, 2) - 0.02, // the ring goes to rest there, as the picture at its head
    thirty: at(5, 3) - 0.04, // the list he stands in, of all the thirty
    turn: at(6) - 0.12, // the phone turns round
    now: at(7),
  };

  const WORDS = [
    { from: at(2), to: at(3), label: "Settings", big: ["Your", "Church"], line: "The day’s readings, as your Church reads them." },
    { from: at(3), to: at(4), label: "Calendar", big: ["Every", "day"], line: "Redrawn, and quick from day to day." },
    { from: at(4), to: at(5), label: "Prayers", big: ["Modern", "English"], line: "In every prayer, if you choose it." },
    { from: at(5, 1), to: at(6), label: "Discover", big: ["Thirty", "saints"], line: "join the Lives." },
  ];

  // ── Movement ───────────────────────────────────────────────────────────

  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, u) => a + (b - a) * u;
  /** The house curve, cubic-bezier(0.22, 1, 0.36, 1): app/globals.css, --ease-house. */
  function house(u) {
    if (u <= 0) return 0;
    if (u >= 1) return 1;
    const bez = (s, a, b) => 3 * (1 - s) * (1 - s) * s * a + 3 * (1 - s) * s * s * b + s * s * s;
    let [lo, hi] = [0, 1];
    for (let i = 0; i < 30; i++) {
      const mid = (lo + hi) / 2;
      if (bez(mid, 0.22, 0.36) < u) lo = mid;
      else hi = mid;
    }
    return bez((lo + hi) / 2, 1, 1);
  }
  /** The same curve, entered gently, for a thing that sets off from rest. */
  const glide = (u) => house(u * u * (3 - 2 * u));
  const go = (t, from, seconds, curve = glide) => curve(clamp((t - from) / seconds));

  // ── The phone ──────────────────────────────────────────────────────────

  // A stand puts the point (fx, fy) of the app's screen at (x, y) of the film, `k` film pixels to one of the app's, turned
  // by rx, ry and rz degrees. From `t` the phone goes there for `s` seconds; while it stands it goes on, slowly and
  // evenly, by `on` a second.
  const MIDDLE = { fx: PW / 2, fy: PH / 2 };
  const STANDS = [
    { t: -9, s: 0.1, k: 4.5, fx: 170, fy: 224, x: 540, y: 960, ry: 0, rx: 0, rz: 0, on: {} },
    { t: CUE.inside, s: 1.0, k: 1.86, ...MIDDLE, x: 540, y: 960, ry: 0, rx: 0, rz: 0, on: { k: 0.012 } },
    { t: CUE.list - 0.04, s: 0.9, k: 1.74, ...MIDDLE, x: 556, y: 1396, ry: -21, rx: 6, rz: 1.4, on: { ry: 2.2 } },
    { t: CUE.calendar - 0.04, s: 0.9, k: 1.74, ...MIDDLE, x: 524, y: 1396, ry: 21, rx: 6, rz: -1.4, on: { ry: -2.2 } },
    { t: CUE.prayer - 0.04, s: 0.9, k: 2.2, fx: PW / 2, fy: 232, x: 540, y: 1168, ry: -13, rx: 9, rz: 0.8, on: { ry: 1.6 } },
    { t: CUE.rope - 0.04, s: 0.9, k: 1.74, ...MIDDLE, x: 548, y: 1396, ry: -19, rx: 6, rz: 1.2, on: { ry: 1.6 } },
    { t: CUE.turn, s: 1.95, k: 1.86, ...MIDDLE, x: 540, y: 960, ry: -180, rx: 0, rz: 0, on: {} },
  ];
  const TURNS = ["fx", "fy", "x", "y", "ry", "rx", "rz"];
  const standing = (s, t) => Object.fromEntries([...TURNS, "k"].map((key) => [key, s[key] + (s.on[key] ?? 0) * Math.max(0, t - s.t)]));
  function poseAt(t) {
    let p = standing(STANDS[0], t);
    for (const s of STANDS.slice(1)) {
      if (t <= s.t) break;
      const u = go(t, s.t, s.s);
      const q = standing(s, t);
      const next = { k: Math.exp(lerp(Math.log(p.k), Math.log(q.k), u)) };
      for (const key of TURNS) next[key] = lerp(p[key], q[key], u);
      p = next;
    }
    return p;
  }

  // ── The page's pieces ──────────────────────────────────────────────────

  const $ = (sel, root = document) => root.querySelector(sel);
  const pages = {};
  const doc = (name) => pages[name].contentDocument;
  const el = (name, sel) => doc(name).querySelector(sel) ?? fail(`${name} has no ${sel}`);
  const fail = (text) => {
    throw new Error(text);
  };
  /** Where a part of a page stands on the phone's screen, with room round it. */
  const boxOf = (node, room = 0) => {
    const r = node.getBoundingClientRect();
    return { x: r.left - room, y: r.top - room, w: r.width + 2 * room, h: r.height + 2 * room };
  };
  const R = {}; // the places the film needs, measured once

  const day = (name, d) => [...doc(name).querySelectorAll('[data-cal-section="month"] a')].find((a) => a.querySelector("span")?.textContent === String(d)) ?? fail(`${name} has no day ${d}`);

  /** A line of large words as single letters, each in the place the whole line gave it, so the pairs keep their fit. */
  function letters(line, like = null) {
    const text = line.textContent;
    const node = line.firstChild;
    const range = document.createRange();
    const base = line.getBoundingClientRect().left;
    const wide = like ? parseFloat(like[0].parentElement.style.width) : line.getBoundingClientRect().width;
    const xs = [...text].map((_, i) => {
      if (like) return parseFloat(like[i].style.left);
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      return range.getBoundingClientRect().left - base;
    });
    line.style.width = `${wide}px`;
    line.replaceChildren(
      ...[...text].map((ch, i) => {
        const s = document.createElement("span");
        s.textContent = ch;
        s.style.left = `${xs[i]}px`;
        return s;
      }),
    );
    return [...line.children];
  }

  // ── The prayer, one word giving way to the next ────────────────────────

  /**
   * The Our Father in the app's two Englishes. The old text is taken to the new one change at a time, and each step is laid
   * out by the app's own page, so a word that both have goes from its old place to its new one, and only the words that
   * differ are exchanged.
   */
  function layPrayer() {
    const line = el("prayer-old", "#our-father [data-line]");
    const old = line.textContent.trim().split(/\s+/);
    const now = el("prayer-new", "#our-father [data-line]").textContent.trim().split(/\s+/);
    const len = Array.from({ length: old.length + 1 }, () => new Array(now.length + 1).fill(0));
    for (let i = old.length - 1; i >= 0; i--) for (let j = now.length - 1; j >= 0; j--) len[i][j] = old[i] === now[j] ? len[i + 1][j + 1] + 1 : Math.max(len[i + 1][j], len[i][j + 1]);
    const parts = []; // runs of kept words, and changes
    for (let i = 0, j = 0; i < old.length || j < now.length; ) {
      if (i < old.length && j < now.length && old[i] === now[j]) {
        parts.push({ keep: old[i] });
        i++;
        j++;
        continue;
      }
      const change = { out: [], in: [] };
      while (i < old.length || j < now.length) {
        if (i < old.length && j < now.length && old[i] === now[j]) break;
        if (j >= now.length || (i < old.length && len[i + 1][j] >= len[i][j + 1])) change.out.push(old[i++]);
        else change.in.push(now[j++]);
      }
      parts.push(change);
    }
    let id = 0;
    for (const p of parts) {
      if (p.keep) p.words = [{ id: id++, text: p.keep }];
      else {
        p.out = p.out.map((text) => ({ id: id++, text }));
        p.in = p.in.map((text) => ({ id: id++, text }));
      }
    }
    // A word put in and the same word taken out a little further on are one change ("lead us not", "do not lead us").
    const changes = [];
    for (const p of parts.filter((x) => !x.keep)) {
      const last = changes.at(-1);
      if (last && !last.out.length && !p.in.length) Object.assign(last, { out: p.out, runs: [...last.runs, p] });
      else changes.push({ out: p.out, in: p.in, runs: [p] });
    }
    const size = boxOf(line);
    const steps = [];
    const range = doc("prayer-old").createRange();
    for (let n = 0; n <= changes.length; n++) {
      const words = parts.flatMap((p) => p.words ?? (changes.findIndex((c) => c.runs.includes(p)) < n ? p.in : p.out));
      line.textContent = words.map((w) => w.text).join(" ");
      let from = 0;
      const places = new Map();
      for (const w of words) {
        range.setStart(line.firstChild, from);
        range.setEnd(line.firstChild, from + w.text.length);
        const r = range.getBoundingClientRect();
        places.set(w.id, { x: r.left - size.x, y: r.top - size.y, w: r.width, h: r.height });
        from += w.text.length + 1;
      }
      steps.push(places);
    }
    // The words stand in the line's own box, in its own type.
    line.textContent = "";
    line.style.cssText += `;display:block;position:relative;width:${size.w}px;height:${size.h}px`;
    const spans = new Map();
    for (const w of parts.flatMap((p) => p.words ?? [...p.out, ...p.in])) {
      const outer = doc("prayer-old").createElement("span");
      const inner = doc("prayer-old").createElement("span");
      outer.style.cssText = "position:absolute;left:0;top:0;display:block;overflow:clip;white-space:pre";
      inner.style.cssText = "display:block";
      inner.textContent = w.text;
      outer.append(inner);
      line.append(outer);
      spans.set(w.id, { outer, inner });
    }
    R.prayer = { steps, spans, changes, at: size };
  }

  /** The prayer at one moment: `n` changes made whole, and the next one `u` of the way. */
  function wearPrayer(t) {
    const { steps, spans, changes } = R.prayer;
    const us = changes.map((_, n) => go(t, CUE.changes[n] ?? 99, 0.3));
    const n = Math.max(0, us.filter((u) => u >= 1).length);
    const u = us[n] ?? 0;
    const [a, b] = [steps[n], steps[Math.min(n + 1, steps.length - 1)]];
    for (const [id, { outer, inner }] of spans) {
      const [p, q] = [a.get(id), b.get(id)];
      outer.style.visibility = p || q ? "visible" : "hidden";
      if (!p && !q) continue;
      const [from, to] = [p ?? q, q ?? p];
      outer.style.height = inner.style.lineHeight = `${from.h}px`;
      outer.style.transform = `translate(${lerp(from.x, to.x, u).toFixed(2)}px,${lerp(from.y, to.y, u).toFixed(2)}px)`;
      const lift = p && q ? 0 : p ? -108 * u : 108 * (1 - u);
      inner.style.transform = lift ? `translateY(${lift.toFixed(2)}%)` : "";
    }
  }

  /** The words a change has just brought in, or, where it only takes words out, the ones that close over them. */
  function changed(n) {
    const { steps, changes, at: base } = R.prayer;
    const now = steps[n + 1];
    const inside = changes[n].in.map((w) => now.get(w.id));
    if (!inside.length) return null;
    const top = inside[0].y;
    const row = inside.filter((r) => Math.abs(r.y - top) < 2);
    const x = Math.min(...row.map((r) => r.x));
    return { x: base.x + x - 3.5, y: base.y + top - 2, w: Math.max(...row.map((r) => r.x + r.w)) - x + 7.5, h: row[0].h + 4 };
  }

  // ── Ready ──────────────────────────────────────────────────────────────

  let groups = [];
  let marks = [];
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  async function ready() {
    await document.fonts.ready;
    for (const f of document.querySelectorAll("iframe")) {
      pages[f.dataset.page] = f;
      if (f.contentDocument?.readyState !== "complete" || f.contentWindow.location.href === "about:blank") await new Promise((r) => f.addEventListener("load", r, { once: true }));
      const d = f.contentDocument;
      await d.fonts.ready;
      await Promise.all([...d.images].filter((i) => i.offsetWidth).map((i) => i.decode().catch(() => fail(`${f.dataset.page}: a picture did not load`))));
      d.querySelectorAll("[data-film-top]").forEach((x) => x !== d.documentElement && (x.scrollTop = Number(x.getAttribute("data-film-top"))));
      f.contentWindow.scrollTo(0, Number(d.documentElement.getAttribute("data-film-top")));
    }
    await wait(60);

    // The list of Churches stands with Constantinople first, the same before the tap and after it.
    for (const name of ["list", "list-chosen"]) {
      const first = [...doc(name).querySelectorAll("[data-church-row]")].find((r) => /Constantinople/.test(r.textContent)) ?? fail(`${name}: no first row`);
      const scroller = [...doc(name).querySelectorAll("[data-film-top]")].find((x) => x !== doc(name).documentElement && x.contains(first)) ?? fail(`${name}: nothing scrolls`);
      scroller.scrollTop += first.closest("li").getBoundingClientRect().top - scroller.getBoundingClientRect().top - 2;
    }
    pages["today-church"].contentWindow.scrollTo(0, TOP.church);
    await wait(30);

    R.row = boxOf(el("list-chosen", "[data-church-row='georgia']"), 7);
    R.readings = boxOf(el("today-church", ".tf-readings"), 12);
    R.days = [14, 15].map((d) => boxOf(day("cal-1", d)));
    // What is meant: each day's date and fast, and last the feast's own line.
    R.said = [14, 15].map((d) => {
      const [date, fast] = [boxOf(el(`cal-${d}`, "#cal-day")), boxOf(el(`cal-${d}`, '[data-cal-section="day"]').children[1])];
      return { x: 12, y: date.y - 9, w: PW - 24, h: fast.y + fast.h - date.y + 18 };
    });
    const feast = [...doc("cal-15").querySelectorAll("main *")].filter((n) => /Meeting of Our Lord[^]*presented to Symeon/.test(n.textContent) && n.getBoundingClientRect().height).at(-1) ?? fail("no feast on the 15th");
    R.said.push(boxOf(feast.closest("[class*='rounded']"), 8));
    R.thirty = pages.new.contentWindow.scrollY + el("new", 'main a[href*="/saints/prophet-moses"]').getBoundingClientRect().top - 54;
    pages.new.contentWindow.scrollTo(0, R.thirty);
    await wait(30);
    R.face = boxOf(lukeAt());
    R.knot = { x: 296, y: 318 };
    R.tabs = Object.fromEntries(["Discover", "Bible"].map((n) => [n, boxOf([...doc("today").querySelectorAll("[data-tab-bar] a")].find((a) => a.textContent.trim() === n) ?? fail(`no tab ${n}`))]));
    R.rest = Object.fromEntries(["today", "discover", "life"].map((n) => [n, butBar(n)]));
    layPrayer();

    groups = WORDS.map((w) => {
      const g = document.createElement("div");
      g.className = "f-group";
      g.innerHTML = `<div class="f-mask"><div class="f-label">${w.label}</div></div>${w.big.map((l) => `<div class="f-big">${l}</div>`).join("")}<div class="f-mask"><div class="f-line">${w.line}</div></div>`;
      $("[data-words]").append(g);
      return { ...w, g, label: $(".f-label", g), line: $(".f-line", g), big: [...g.querySelectorAll(".f-big")].map((l) => letters(l)) };
    });
    marks = [$(".f-stage > .f-mark"), $(".f-rear > .f-mark")].map((m) => ({ m, cross: $(".f-cross > *", m), now: $(".f-now", m), nowText: $(".f-now span", m) }));
    marks[0].name = letters($(".f-name", marks[0].m));
    marks[1].name = letters($(".f-name", marks[1].m), marks[0].name); // it stands turned away, where nothing can be measured
    return { prayer: R.prayer.changes.map((c) => [c.out.map((w) => w.text).join(" "), c.in.map((w) => w.text).join(" ")]) };
  }

  const TOP = { church: 104 };
  const lukeAt = () => el("life", 'img[src*="apostle-luke"]');

  // ── A moment ───────────────────────────────────────────────────────────

  const px = (n) => `${n.toFixed(2)}px`;

  /** Rows or parts of a page, arriving one after another. */
  function arrive(nodes, t, from, gap = 0.07, rise = 26) {
    nodes.forEach((n, i) => {
      const u = go(t, from + i * gap, 0.6, house);
      n.style.opacity = u.toFixed(4);
      n.style.transform = u < 1 ? `translateY(${px(rise * (1 - u))})` : "";
    });
  }

  /** Everything on a page but its tab bar, each with the strength it has there. */
  const butBar = (name) => {
    const bar = el(name, "[data-tab-bar]");
    const rest = [];
    for (let n = bar; n !== doc(name).body; n = n.parentElement) rest.push(...[...n.parentElement.children].filter((x) => x !== n && x.style && !/^(SCRIPT|STYLE)$/.test(x.tagName)));
    return rest.map((n) => ({ n, own: Number(getComputedStyle(n).opacity) }));
  };

  function wearPages(t) {
    const show = {}; // page -> { x: how far aside, z: which lies over, dim, rest: how much of it is left but for its bar }
    const push = (from, seconds, out, into, side = 1) => {
      const u = go(t, from, seconds);
      if (u < 1 && out) show[out] = { x: -0.28 * u * side, z: 1, dim: 1 - 0.55 * u };
      if (u > 0) show[into] = { x: (1 - u) * side, z: 2, dim: 1 };
    };
    // A tab for a tab, as the app does it (app/globals.css, root.nav-swap): the page being left goes in 0.14 s, the next
    // comes over it in 0.26 s, nothing travels, and the bar stands still while its lit tab changes.
    const swap = (from, out, into) => {
      const come = go(t, from + 0.04, 0.26, house);
      if (come < 1) show[out] = { x: 0, z: 1, dim: 1, rest: 1 - go(t, from, 0.14, house) };
      if (come > 0) show[into] = { x: 0, z: 2, dim: come };
    };
    const c = CUE;
    const list = t < c.choose + 0.07 ? "list" : "list-chosen";
    const which = t < c.days[0] + 0.07 ? "cal-1" : t < c.days[1] + 0.07 ? "cal-14" : "cal-15";
    if (t < c.discover) show.today = { x: 0, z: 1, dim: 1 };
    else if (t < c.bible) swap(c.discover, "today", "discover");
    else if (t < c.list) swap(c.bible, "discover", "bible");
    else if (t < c.fall + 0.1) push(c.list, 0.5, "bible", list);
    else if (t < c.calendar) push(c.fall + 0.1, 0.5, list, "today-church", -1);
    else if (t < c.prayer) push(c.calendar, 0.5, "today-church", which);
    else if (t < c.rope) push(c.prayer, 0.5, which, "prayer-old", -1);
    else if (t < c.life) push(c.rope, 0.5, "prayer-old", t < c.knot + 0.1 ? "rope-0" : "rope-1");
    else if (t < c.thirty) push(c.life, 0.5, "rope-1", "life", -1);
    else swap(c.thirty, "life", "new");
    for (const [name, f] of Object.entries(pages)) {
      const s = show[name];
      f.style.visibility = s ? "visible" : "hidden";
      if (!s) continue;
      f.style.transform = `translateX(${(s.x * 100).toFixed(3)}%)`;
      f.style.zIndex = s.z;
      f.style.opacity = s.dim.toFixed(4);
      if (R.rest[name]) for (const { n, own } of R.rest[name]) n.style.opacity = (own * (s.rest ?? 1)).toFixed(4);
    }

    if (show.today && t < c.discover) {
      const d = doc("today");
      const parts = [...d.querySelectorAll(".tf-line, .tf-title, .tf-act, .tf-saint, .tf-readings"), d.querySelector(".verse-cross-lit")?.closest("article"), d.querySelector("[data-tab-topbar]"), d.querySelector("[data-tab-bar]")].filter(Boolean);
      arrive(parts, t, c.today - 0.02, 0.06);
    }
    if (show[list]) {
      // The sheet of Churches rises over Settings, and the dim behind it reaches down to its head, as in the app.
      const [scrim, panel] = [el(list, '[role="dialog"] > button'), el(list, '[role="dialog"] .rounded-t-3xl')];
      const u = t < c.fall ? go(t, c.list + 0.14, 0.62) : 1 - go(t, c.fall, 0.42);
      const down = (1 - u) * panel.offsetHeight;
      panel.style.transform = `translateY(${px(down)})`;
      scrim.style.opacity = u.toFixed(4);
      scrim.style.height = px(Math.min(PH, PH - panel.offsetHeight + 32 + down));
    }
    if (show[which] && which !== "cal-1") {
      const n = ["cal-14", "cal-15"].indexOf(which);
      el(which, '[data-cal-section="day"]').style.opacity = lerp(0.25, 1, go(t, c.days[n] + 0.07, 0.2, house)).toFixed(4);
    }
    if (show["prayer-old"]) wearPrayer(t);
    if (show.life) lukeAt().style.opacity = t >= c.land + LANDS ? 1 : 0;
    if (show.new) {
      const rows = [...doc("new").querySelectorAll('main a[href*="/saints/"]')].filter((a) => {
        const r = a.getBoundingClientRect();
        return r.top > 50 && r.top < PH + 180 && r.width > 300; // from Moses's down: the row above him stays under the bar
      });
      R.rows ??= rows;
      arrive(R.rows, t, c.thirty + 0.05, 0.03, 26);
    }
  }

  /** The finger: down, and off again. */
  function wearFinger(t) {
    const mid = (b) => [b.x + b.w / 2, b.y + b.h / 2];
    const mid2 = (b) => ({ x: mid(b)[0], y: mid(b)[1] });
    const c = CUE;
    const hands = [
      { t: c.discover - 0.1, ...mid2(R.tabs.Discover), s: 0.2 },
      { t: c.bible - 0.1, ...mid2(R.tabs.Bible), s: 0.2 },
      { t: c.choose - 0.1, x: 268, y: mid(R.row)[1] },
      ...R.days.map((b, i) => ({ t: c.days[i] - 0.1, x: mid(b)[0], y: b.y + 18 })),
      { t: c.knot - 0.06, x: 132, y: 300 },
    ];
    const f = $("[data-finger]");
    const h = hands.find((x) => t >= x.t - 0.14 && t <= x.t + (x.s ?? 0.3) + 0.24);
    f.style.visibility = h ? "visible" : "hidden";
    if (!h) return;
    const down = go(t, h.t - 0.14, 0.16, house);
    const off = go(t, h.t + (h.s ?? 0.3), 0.2, (x) => x);
    f.style.opacity = (down * (1 - off)).toFixed(4);
    f.style.transform = `translate(${px(h.x)},${px(h.y)}) scale(${lerp(1.35, 1, down).toFixed(4)})`;
  }

  /** Four corners round the part that is meant. They close on it once, and go. */
  function wearCorners(t) {
    const c = CUE;
    const spans = [
      { from: c.choose + 0.02, to: c.fall - 0.02, box: () => R.row },
      { from: c.readings, to: c.calendar - 0.02, box: () => R.readings },
      ...[...c.days, c.feast].map((x, i, all) => ({ from: i ? x : x + 0.1, to: all[i + 1] ?? c.prayer - 0.02, box: () => R.said[i], after: i ? R.said[i - 1] : null })),
      ...R.prayer.changes.map((_, i) => ({ from: (c.changes[i] ?? 99) + (i ? 0 : 0.12), to: c.changes[i + 1] ?? c.rope - 0.02, box: () => changed(i), after: i ? changed(i - 1) : null })),
    ].map((s, i, all) => ({ ...s, last: !all[i + 1] || Math.abs(all[i + 1].from - s.to) > 0.02 }));
    const s = spans.find((x) => t >= x.from && t < x.to + (x.last ? 0.2 : 0) && x.box());
    const svg = $("[data-corners]");
    svg.style.visibility = s ? "visible" : "hidden";
    if (!s) return;
    const b = s.box();
    const u = go(t, s.from, 0.42, house);
    const from = s.after ?? { x: b.x - 16, y: b.y - 16, w: b.w + 32, h: b.h + 32 };
    const q = Object.fromEntries(["x", "y", "w", "h"].map((key) => [key, lerp(from[key], b[key], u)]));
    const arm = Math.min(18, q.w * 0.24, q.h * 0.3);
    const [l, r, a, z] = [q.x, q.x + q.w, q.y, q.y + q.h];
    $("path", svg).setAttribute("d", `M${l} ${a + arm}V${a}H${l + arm}M${r - arm} ${a}H${r}V${a + arm}M${r} ${z - arm}V${z}H${r - arm}M${l + arm} ${z}H${l}V${z - arm}`);
    svg.style.opacity = ((s.after ? 1 : u) * (s.last ? 1 - go(t, s.to, 0.18, house) : 1)).toFixed(4);
  }

  /**
   * The knot in the hand opens on a new saint's face. The ring comes up off the phone and turns to the reader, and then
   * goes down to rest in his Life, where it is the picture at its head. It lies in the phone's own space all the way, so it
   * comes to rest exactly where the page has that picture.
   */
  const LANDS = 0.6;
  const FACE = { x: 0.5007, y: 0.3329, d: 0.7318 }; // the face in the whole icon: its middle, and how far across, by the icon's width
  function wearRing(t, p) {
    const ring = $("[data-ring]");
    const c = CUE;
    const open = go(t, c.ring, 0.72);
    const land = go(t, c.land, LANDS);
    const on = open > 0 && land < 1;
    ring.style.visibility = on ? "visible" : "hidden";
    if (!on) return;
    const mix = (a, b, u) => Object.fromEntries(Object.keys(a).map((key) => [key, lerp(a[key], b[key], u)]));
    const knot = { x: R.knot.x, y: R.knot.y, w: 0, h: 0, up: 0, face: 0 };
    const whole = { x: 199, y: 300, w: 444 + 14 * Math.max(0, t - c.ring), h: 444 + 14 * Math.max(0, t - c.ring), up: 100, face: 1 };
    const rest = { x: R.face.x + R.face.w / 2, y: R.face.y + R.face.h / 2, w: R.face.w, h: R.face.h, up: 0, face: 0 };
    const q = land > 0 ? mix(whole, rest, land) : mix(knot, whole, open);
    const turned = -q.face;
    Object.assign(ring.style, {
      width: px(q.w),
      height: px(q.h),
      borderRadius: px(lerp(q.w / 2, 12, go(land, 0.55, 0.45, (x) => x * x))),
      outlineColor: `color-mix(in srgb, var(--color-paper) ${(78 * (1 - land)).toFixed(1)}%, transparent)`,
      transform: `translate3d(${px(q.x - q.w / 2)},${px(q.y - q.h / 2)},${px(q.up)}) rotateZ(${(p.rz * turned).toFixed(3)}deg) rotateY(${(p.ry * turned).toFixed(3)}deg) rotateX(${(p.rx * turned).toFixed(3)}deg)`,
    });
    // The icon in the ring: his face alone while it is a ring, and the whole of it at rest. Its edges go straight from the
    // one to the other, so it always fills the ring and is never out of shape.
    const tall = R.face.h / R.face.w;
    const wide = 1 / FACE.d;
    const near = { l: 0.5 - FACE.x * wide, t: 0.5 - FACE.y * wide * tall, w: wide, h: wide * tall }; // by the ring's own width
    const icon = $("img", ring);
    const side = land > 0 ? { l: lerp(whole.x - whole.w / 2 + near.l * whole.w, R.face.x, land) - (q.x - q.w / 2), t: lerp(whole.y - whole.h / 2 + near.t * whole.w, R.face.y, land) - (q.y - q.h / 2), w: lerp(near.w * whole.w, R.face.w, land), h: lerp(near.h * whole.w, R.face.h, land) } : { l: near.l * q.w, t: near.t * q.w, w: near.w * q.w, h: near.h * q.w };
    Object.assign(icon.style, { left: px(side.l), top: px(side.t), width: px(side.w), height: px(side.h) });
  }

  function wearWords(t) {
    for (const g of groups) {
      const out = go(t, g.to - 0.3, 0.26, glide);
      const on = t >= g.from - 0.02 && out < 1;
      g.g.style.visibility = on ? "visible" : "hidden";
      if (!on) continue;
      const lift = (u) => `translateY(${(108 * (1 - u) - 108 * out).toFixed(2)}%)`;
      g.label.style.transform = lift(go(t, g.from, 0.5, house));
      g.big.forEach((line, n) => line.forEach((s, i) => (s.style.transform = lift(go(t, g.from + 0.04 + n * 0.1 + i * 0.026, 0.6, house)))));
      g.line.style.transform = lift(go(t, g.from + 0.34, 0.6, house));
    }
  }

  /** The cross, Purify and 2.1: before the camera goes through them, and at the end on the phone's back. */
  function wearMark(t, p) {
    const c = CUE;
    const [first, back] = marks;
    // The camera comes on evenly and goes past the mark, close by the cross; Today's picture stands far behind it.
    const u = clamp((t - c.through) / (c.inside - c.through + 0.02));
    const near = 1 / (1 - 0.968 * u * u * (1.7 - 0.7 * u));
    const seen = t >= c.mark - 0.02 && u < 1;
    first.m.style.visibility = seen ? "visible" : "hidden";
    if (seen) {
      const [ax, ay] = [50, -178]; // the open place beside the post, between the long bar and the slanted one
      const to = 1 - glide(clamp(u * 1.25));
      first.m.style.transform = `translate(${px(W / 2 + ax * to)},${px(H / 2 + ay * to)}) scale(${near.toFixed(5)}) translate(${px(-ax)},${px(-ay)})`;
      first.m.style.opacity = (1 - go(t, c.inside - 0.16, 0.16, (x) => x)).toFixed(4);
    }
    first.cross.style.transform = `translateY(${(106 * (1 - go(t, c.mark, 0.62, house))).toFixed(2)}%)`;
    first.name.forEach((s, i) => (s.style.transform = `translateY(${(108 * (1 - go(t, c.mark + 0.1 + i * 0.03, 0.6, house))).toFixed(2)}%)`));
    first.now.style.visibility = "hidden";
    const behind = Math.abs(p.ry) > 90;
    back.m.style.visibility = behind ? "visible" : "hidden";
    back.now.style.visibility = behind && t >= c.now - 0.05 ? "visible" : "hidden";
    const now = go(t, c.now - 0.04, 0.42, house);
    back.now.style.opacity = now.toFixed(4);
    back.nowText.style.transform = `translateY(${(108 * (1 - now)).toFixed(2)}%)`;
    // Today's picture comes out of the black as the camera goes through.
    return { picture: go(t, c.through + 0.12, 0.62, (x) => x * x * (3 - 2 * x)), far: lerp(0.86, 1, clamp((t - c.through) / (c.inside - c.through))) };
  }

  /** Everything at one moment. The phone never stands quite square: at exactly square the browser leaves out pieces of its corners. */
  function wear(t) {
    const p = poseAt(t);
    const m = wearMark(t, p);
    const slab = $("[data-slab]");
    const k = p.k * (t < CUE.inside ? m.far + 0.0 : 1);
    slab.style.visibility = t < CUE.through ? "hidden" : "visible";
    $("[data-space]").style.opacity = m.picture.toFixed(4);
    slab.style.transform = `translate3d(${px(p.x)},${px(p.y)},0) rotateX(${p.rx.toFixed(3)}deg) rotateY(${(p.ry + 0.03).toFixed(3)}deg) rotateZ(${p.rz.toFixed(3)}deg) scale3d(${k.toFixed(5)},${k.toFixed(5)},${k.toFixed(5)}) translate3d(${px(PW / 2 - p.fx)},${px(PH / 2 - p.fy)},0)`;
    wearPages(t);
    wearFinger(t);
    wearCorners(t);
    wearRing(t, p);
    wearWords(t);
  }

  /**
   * What is in the picture now and should never be: a Church below Jerusalem in the list, or a row whose picture was left
   * out of a kept page (screens.mjs, leaveOut).
   */
  function unwanted() {
    const spot = $("[data-spot]");
    const found = [];
    for (const [name, f] of Object.entries(pages)) {
      if (f.style.visibility !== "visible") continue;
      const aside = Number(/translateX\(([-\d.]+)%/.exec(f.style.transform)?.[1] ?? 0) / 100;
      const churches = [...doc(name).querySelectorAll("[data-church-row]")];
      const last = churches.findIndex((r) => /Jerusalem/.test(r.textContent));
      const left = [...doc(name).querySelectorAll("img")].filter((i) => i.style.visibility === "hidden");
      const bar = doc(name).querySelector("[data-mobile-topbar], [data-back-bar]")?.getBoundingClientRect().bottom ?? 0;
      for (const [what, node, over] of [...churches.slice(last + 1).map((r) => ["a Church below Jerusalem", r, 0]), ...left.map((i) => ["a picture left out", i, bar])]) {
        const r = node.getBoundingClientRect();
        if (!r.height || r.bottom <= over || r.top >= PH) continue;
        // Its top edge, put on the phone and seen in the film.
        Object.assign(spot.style, { left: px(r.left + aside * PW), top: px(r.top), width: px(r.width), height: "1px" });
        const seen = spot.getBoundingClientRect();
        if (seen.top < H && seen.right > 0 && seen.left < W) found.push(`${name}: ${what} (${(node.textContent || node.src).trim().slice(0, 60)})`);
      }
    }
    return found;
  }

  window.film = {
    ready,
    CUE,
    unwanted,
    wearNow: wear,
    async wear(t) {
      wear(t);
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    },
  };
})();
