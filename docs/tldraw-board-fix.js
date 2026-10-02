/* Purify tldraw board cleanup.
 *
 * WHY YOU ARE RUNNING THIS AND NOT ME: I reached the board anonymously.
 * tldraw gave me a local-only copy, so my edits reverted on reload. The
 * script below is exactly what I ran and verified. Run it while SIGNED IN
 * as the file's owner and it persists.
 *
 * HOW: open the board, F12, Console tab, paste, Enter.
 * UNDO: Ctrl+Z on the canvas reverts the whole batch.
 *
 * WHAT IT DOES, in order:
 *   1. deletes 63 exact-duplicate shapes (same type, text, position, size)
 *   2. deletes 2 junk text fragments, "majo" and "sdd"
 *   3. fixes "Emaill" -> "Email"
 *   4. fixes the double space in "Phase 3 |  Unique Emails Per User"
 *   5. deletes 4 stale "Arabic" column headers stranded under French,
 *      Spanish, Romanian and Serbian
 *   6. deletes 14 stacked cell values in the chant matrix
 *
 * Total removed: 83 shapes, 518 down to 435. Nothing else is touched.
 * It prints a report and leaves two genuinely ambiguous cells for you.
 */
(() => {
  const e = window.editor;
  if (!e) return console.error('No tldraw editor on this page.');

  const ids = () => [...e.getPageShapeIds(e.getCurrentPageId())];
  const txt = (s) => {
    const p = s?.props || {};
    let t = p.text;
    if (!t && p.richText) {
      try {
        t = JSON.stringify(p.richText).match(/"text":"(.*?)"/g)?.map(m => m.slice(8, -1)).join(' ');
      } catch {}
    }
    return (t || '').trim();
  };
  const setText = (s, newText) => {
    const rt = JSON.parse(JSON.stringify(s.props.richText));
    let done = false;
    const walk = (n) => {
      if (done) return;
      if (n.type === 'text') { n.text = newText; done = true; return; }
      (n.content || []).forEach(walk);
    };
    walk(rt);
    e.updateShape({ id: s.id, type: s.type, props: { richText: rt } });
  };

  const before = ids().length;
  const report = { exactDupes: 0, junk: [], typos: [], staleHeaders: [], stackedCells: 0, ambiguous: [] };

  e.run(() => {
    let shapes = ids().map(i => e.getShape(i)).filter(Boolean);

    // --- 1. exact duplicates -------------------------------------------
    const map = {};
    for (const s of shapes) {
      const b = e.getShapePageBounds(s);
      if (!b) continue;
      const k = [s.type, txt(s), Math.round(b.minX), Math.round(b.minY), Math.round(b.w), Math.round(b.h)].join('|');
      (map[k] = map[k] || []).push(s);
    }
    const dupeIds = [];
    for (const v of Object.values(map)) for (let i = 1; i < v.length; i++) dupeIds.push(v[i].id);
    report.exactDupes = dupeIds.length;

    // --- 2 + 3 + 4. junk and typos -------------------------------------
    const junkIds = [];
    for (const s of shapes) {
      if (dupeIds.includes(s.id)) continue;
      const t = txt(s);
      if (t === 'Emaill') { setText(s, 'Email'); report.typos.push('Emaill -> Email'); }
      else if (t === 'Phase 3 |  Unique Emails Per User') { setText(s, 'Phase 3 | Unique Emails Per User'); report.typos.push('Phase 3 double space removed'); }
      else if (t === 'majo' || t === 'sdd') { junkIds.push(s.id); report.junk.push(t); }
    }
    e.deleteShapes([...dupeIds, ...junkIds]);

    // --- 5 + 6. the offset second layer in the chant matrix ------------
    shapes = ids().map(i => e.getShape(i)).filter(Boolean);
    const cells = [];
    for (const s of shapes) {
      if (s.type !== 'text') continue;
      const b = e.getShapePageBounds(s);
      if (!b) continue;
      if (b.midX < 200 || b.midX > 3300 || b.midY < -2600 || b.midY > -1450) continue;
      const t = txt(s);
      if (t) cells.push({ s, t, x: Math.round(b.midX), y: Math.round(b.midY) });
    }

    const del = [];
    // stale "Arabic" headers sitting under the real language names
    const hdr = cells.filter(c => Math.abs(c.y + 2460) < 40).sort((a, b) => a.x - b.x);
    for (const c of hdr) {
      if (c.t !== 'Arabic') continue;
      const collide = hdr.find(o => o !== c && o.t !== 'Arabic' && Math.abs(o.x - c.x) < 50);
      if (collide) { del.push(c.s.id); report.staleHeaders.push(`"Arabic" at x${c.x} under "${collide.t}"`); }
    }
    // stacked identical values inside one cell; conflicting ones only reported
    const rows = {};
    for (const c of cells) { const k = Math.round(c.y / 60) * 60; (rows[k] = rows[k] || []).push(c); }
    for (const [y, v] of Object.entries(rows)) {
      const sorted = v.slice().sort((a, b) => a.x - b.x);
      for (let i = 0; i < sorted.length; i++) for (let j = i + 1; j < sorted.length; j++) {
        const a = sorted[i], b = sorted[j];
        if (Math.abs(a.x - b.x) > 50) continue;
        if (del.includes(a.s.id) || del.includes(b.s.id)) continue;
        if (a.t === b.t) { del.push(b.s.id); report.stackedCells++; }
        else if (!isNaN(+a.t) && !isNaN(+b.t)) report.ambiguous.push({ y: +y, x: a.x, values: [a.t, b.t] });
      }
      for (let i = 0; i < sorted.length - 1; i++) {
        const a = sorted[i], b = sorted[i + 1], d = Math.abs(a.x - b.x);
        if (del.includes(a.s.id) || del.includes(b.s.id)) continue;
        if (d > 50 && d <= 150 && !isNaN(+a.t) && !isNaN(+b.t) && a.t !== b.t)
          report.ambiguous.push({ y: +y, x: `${a.x}/${b.x}`, values: [a.t, b.t] });
      }
    }
    e.deleteShapes(del);
  });

  console.log('--- Purify board cleanup ---');
  console.log('shapes before:', before, ' after:', ids().length);
  console.table(report.typos.map(t => ({ fix: t })));
  console.log('exact duplicates removed:', report.exactDupes);
  console.log('junk text removed:', report.junk);
  console.log('stale headers removed:', report.staleHeaders);
  console.log('stacked cell values removed:', report.stackedCells);
  console.warn('LEFT FOR YOU, conflicting values in one cell:', report.ambiguous);
  return report;
})();
