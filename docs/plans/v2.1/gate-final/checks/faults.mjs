// What a reader's eye would catch in the words of a screen, read from the page itself: a word broken in two, words cut,
// words over other words, words past the screen's edge. It names each; the eye then looks at the picture.
export const faults = (page, { edge = 1.5, top = 0, bottom = 1e9 } = {}) => page.evaluate(({ edge, top, bottom }) => {
  const out = []; const g = document.createRange(); const W = innerWidth;
  const hidden = (e) => { for (let x = e; x && x !== document.documentElement; x = x.parentElement) { const s = getComputedStyle(x); if (s.display === "none" || s.visibility === "hidden" || parseFloat(s.opacity) < 0.05) return true; if (x.classList.contains("sr-only")) return true; if (s.clipPath && s.clipPath !== "none" && /inset\((50|100)%/.test(s.clipPath)) return true; if (s.clip === "rect(0px, 0px, 0px, 0px)") return true; } return false; };
  const layer = (e) => { for (let x = e; x && x !== document.body; x = x.parentElement) { const s = getComputedStyle(x); if (s.position === "fixed" || s.position === "sticky") return x; } return null; };
  /** The room the words can be seen in: each parent that hides what runs over. */
  const seen = (e) => { let L = -1e9, R = 1e9, T = -1e9, B = 1e9, scroll = false; for (let x = e.parentElement; x && x !== document.documentElement; x = x.parentElement) { const s = getComputedStyle(x); if (/hidden|clip|auto|scroll/.test(s.overflowX)) { const q = x.getBoundingClientRect(); if (/auto|scroll/.test(s.overflowX) && x.scrollWidth > x.clientWidth + 1) scroll = true; L = Math.max(L, q.left); R = Math.min(R, q.right); } if (/hidden|clip|auto|scroll/.test(s.overflowY)) { const q = x.getBoundingClientRect(); T = Math.max(T, q.top); B = Math.min(B, q.bottom); } } return { L, R, T, B, scroll }; };
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.nodeValue.trim() && !/^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE)$/.test(n.parentElement?.tagName ?? "") ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT) });
  const words = []; const cutSaid = new Set();
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    const e = n.parentElement; if (!e || hidden(e)) continue; g.selectNodeContents(n); const all = [...g.getClientRects()].filter((q) => q.width > 0.5 && q.height > 0.5); if (!all.length) continue;
    const y = all[0].top + scrollY; if (y < top || y > bottom) continue;
    const box = seen(e); const word = n.nodeValue.trim().replace(/\s+/g, " ").slice(0, 34); const s = getComputedStyle(e);
    if (all.every((q) => q.right <= box.L + 1 || q.left >= box.R - 1 || q.bottom <= box.T + 1 || q.top >= box.B - 1)) continue;
    // broken: one word on two lines where no hyphen stands
    for (const m of n.nodeValue.matchAll(/[^\s\u200b\u00ad/·—–-]+/gu)) { if (m[0].length < 2) continue; g.setStart(n, m.index); g.setEnd(n, m.index + m[0].length); const q = [...g.getClientRects()].filter((r) => r.width > 0.5); if (new Set(q.map((r) => Math.round(r.top / 3))).size > 1 && s.hyphens !== "auto") { out.push(`BROKEN "${m[0].slice(0, 28)}" at ${s.fontSize}`); break; } }
    // cut: the words' own box hides the end of them
    for (let x = e, d = 0; x && d < 3; x = x.parentElement, d++) { const c = getComputedStyle(x); if (/hidden|clip/.test(c.overflowX) && x.scrollWidth > x.clientWidth + 1.5 && (c.textOverflow === "ellipsis" || x === e) && x.clientWidth > 0) { if (!cutSaid.has(x)) { cutSaid.add(x); out.push(`CUT "${word}" ${x.scrollWidth} in ${x.clientWidth} at ${s.fontSize}`); } break; } const clamp = c.webkitLineClamp; if (clamp && clamp !== "none" && x.scrollHeight > x.clientHeight + 3) { if (!cutSaid.has(x)) { cutSaid.add(x); out.push(`CLAMPED to ${clamp} "${word}"`); } break; } }
    const clean = all.map((q) => ({ l: Math.max(q.left, box.L), r: Math.min(q.right, box.R), t: Math.max(q.top, box.T), b: Math.min(q.bottom, box.B) })).filter((q) => q.r - q.l > 1 && q.b - q.t > 1);
    if (!box.scroll) for (const q of all) if (q.right > W + edge || q.left < -edge) { out.push(`PAST THE EDGE "${word}" ${Math.round(q.left)}..${Math.round(q.right)} of ${W}`); break; }
    for (const q of clean) { const h = q.b - q.t, fs = parseFloat(s.fontSize) || h; const trim = Math.max(0, (h - fs * 0.72) / 2); words.push({ e, layer: layer(e), word, l: q.l, r: q.r, t: q.t + trim, b: q.b - trim, o: s.pointerEvents }); }
  }
  // over: the ink of two different lines meets
  words.sort((a, c) => a.t - c.t); const said = new Set();
  for (let i = 0; i < words.length; i++) for (let j = i + 1; j < words.length && words[j].t < words[i].b; j++) { const a = words[i], c = words[j]; if (a.layer !== c.layer) continue; if (a.e === c.e || a.e.contains(c.e) || c.e.contains(a.e)) { if (a.e === c.e) continue; } const x = Math.min(a.r, c.r) - Math.max(a.l, c.l), y = Math.min(a.b, c.b) - Math.max(a.t, c.t); if (x > 1.5 && y > 2) { const k = `${a.word}|${c.word}`; if (said.has(k)) continue; said.add(k); out.push(`OVER "${a.word}" and "${c.word}" by ${x.toFixed(0)}x${y.toFixed(0)}`); } }
  if (document.documentElement.scrollWidth > W + 1) out.push(`THE PAGE IS WIDER THAN THE SCREEN ${document.documentElement.scrollWidth} of ${W}`);
  return [...new Set(out)];
}, { edge, top, bottom });
/** Scrolls the page down and up again, so that what comes in on the way is there. */
export const run = (page, max = 9000) => page.evaluate(async (max) => { for (let y = 0; y < Math.min(document.documentElement.scrollHeight, max); y += 600) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } scrollTo(0, 0); await new Promise((r) => setTimeout(r, 150)); }, max);
