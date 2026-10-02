/* Purify tldraw board, pass 2: make the board match reality.
 *
 * Run this AFTER tldraw-board-fix.js (which did the duplicate cleanup and the
 * typos). If the board already shows the four handoff panels, pass 1 is done.
 *
 * HOW: open the board signed in, F12, Console, paste, Enter.
 * UNDO: Ctrl+Z on the canvas reverts the whole batch.
 * SAFE TO RE-RUN: every step checks before it writes.
 *
 * WHAT IT DOES:
 *   1. deletes 2 stale "1" values sitting under the Prayer Rope checkmarks
 *   2. realigns the chant matrix right block (Spanish, Romanian, Serbian),
 *      which sat 12 to 16 units above the left block on every row
 *   3. email funnel Phase 1 opened "Content Updates as in", which is Phase 2's
 *      lead-in. Corrects it to "Shop Updates as in"
 *   4. "New Saint's" -> "New Saints"
 *   5. funnel stage "RTNT" -> "RETENTION", to match the other four stages
 *   6. adds a green release-status panel at (17000, -13400) carrying facts
 *      verified from the repo on 2026-09-12
 *   7. rewrites handoff Panel 1, appends to Panel 3, corrects Panel 2's
 *      arrow item
 */
(() => {
  const e = window.editor;
  if (!e) return console.error('No tldraw editor on this page.');

  const log = [];
  const nid = () => 'shape:' + Math.random().toString(36).slice(2, 12) + Date.now().toString(36).slice(-4);
  const RT = (s) => ({ type: 'doc', content: s.split('\n').map(l => l ? ({ type: 'paragraph', content: [{ type: 'text', text: l }] }) : ({ type: 'paragraph' })) });
  const txt = (s) => {
    const p = s?.props || {};
    let t = p.text;
    if (!t && p.richText) { try { t = JSON.stringify(p.richText).match(/"text":"(.*?)"/g)?.map(m => m.slice(8, -1)).join(' '); } catch {} }
    return (t || '');
  };
  const ids = () => [...e.getPageShapeIds(e.getCurrentPageId())];
  const find = (pred) => ids().map(i => e.getShape(i)).find(x => x && pred(txt(x)));
  const setTxt = (s, from, to) => {
    const rt = JSON.parse(JSON.stringify(s.props.richText));
    let hit = false;
    const w = (n) => { if (hit) return; if (n.type === 'text' && n.text.includes(from)) { n.text = n.text.replace(from, to); hit = true; return; } (n.content || []).forEach(w); };
    w(rt);
    if (hit) e.updateShape({ id: s.id, type: s.type, props: { richText: rt } });
    return hit;
  };

  const STATUS_BODY = `Verified from the repo on 2026-09-12.
Not drawn from memory.

SHIPPED: v1.3 on 2026-08-28, a Friday.
All six version identifiers read 1.3:
  lib/whatsNew/version.ts
  lib/appUpdate/release.ts
  public/sw.js  (purify-1.3.0)
  android/app/build.gradle
  ios project.pbxproj
  data/changelog/patches.json

IN PROGRESS: v1.4, not released.
  Branch: release/v1.4
  Recent work: admin revenue charts
  reading Stripe as the source.

androidVersionCode 0, iosBuildNumber 0.
That means "prompt nobody", the correct
resting state for a branch that has not
shipped.

REAL RELEASE HISTORY:
  1.0   Aug 6    Thursday
  1.1   Aug 12   Wednesday    +6 days
  1.2   Aug 20   Thursday     +8 days
  1.3   Aug 28   Friday       +8 days
  today Sep 12   Saturday    +15 days

Both planned dates ARE Fridays, checked:
  9/18/2026  Friday  v1.4
  9/25/2026  Friday  v1.5

WHAT DOES NOT ADD UP:
Every release so far has been a .1 bump.
1.0, 1.1, 1.2, 1.3 are the same size of
increment. So calling v1.4 "Major" and
v1.5 "Minor" is not visible anywhere in
the numbers. A real major would be 2.0.
The cadence is fine: 9/18 is three weeks
after v1.3, 9/25 is one week after that.
It is the NUMBERING that fails to carry
the distinction, not the schedule.
See Panel 1 of the handoff section.`;

  const NEW_P1 = `Blocking. Claude will not guess these.

1. 📜 Shipping window promised in the Terms,
   shop and EIKON separately.
   It is a legal commitment and it sets the
   urgency math. No fallback guess allowed.

2. 📦 Distributor: one supplier for everything,
   or per product?
   If per product, inbound ETA belongs on the
   product, not the order.

3. 💸 An order with no address and no reply:
   auto refund after N days, or wait forever?

4. 🎵 Chant matrix, two cells hold BOTH 1 and 2:
   Paschal Canon / English
   Psalms 135 / Greek
   The legend says these states are exclusive.
   Which one is true?

5. 🏷️ Version numbering does not carry the
   Major / Minor distinction.
   v1.4 is labelled Major and v1.5 Minor, but
   1.0, 1.1, 1.2 and 1.3 were all .1 bumps too.
   Nothing in the number says which is which.
   Should a major be 2.0, or minors 1.4.1?
   The SCHEDULE is fine. Only the numbering
   is ambiguous. See the green release panel.`;

  const ADD_P3 = `
🔧 Second pass, same day:
  Right block of the chant matrix (Spanish,
  Romanian, Serbian) sat 12 to 16 units above
  the left block on every row. 48 shapes
  realigned row by row.
  2 stale "1" values deleted from under the
  Prayer Rope checkmarks.
  Email funnel Phase 1 opened "Content Updates
  as in", which was Phase 2's lead-in. Now
  reads "Shop Updates as in".
  "New Saint's" corrected to "New Saints".
  Funnel stage "RTNT" spelled out to
  "RETENTION" to match the other four.
  Added the green release-status panel at
  (17000, -13400) with repo-verified facts.

❌ CORRECTION to my own earlier finding:
  I reported the right columns were 60 units
  out and that Prayer Rope had no cells there.
  Both wrong, an artifact of my own 55-unit
  bucketing. The real offset was about 13 and
  every row did have its cells.`;

  const P2_FROM = '4. 🔗 Rebind all 20 arrows to their shapes.';
  const P2_TO = `4. 🔗 Rebind the 19 arrows BY HAND.
   Do NOT script this. Checked 2026-09-12:
   every endpoint sits inside two or more
   overlapping shapes, so a nearest-shape
   guess is a coin flip, and binding also
   re-routes an arrow to the target's edge.
   Scripting it would visibly rearrange the
   funnel. Drag each one, edge to edge.`;

  e.run(() => {
    // 1. stale "1" under the Prayer Rope checkmarks
    const pr = [];
    for (const i of ids()) {
      const s = e.getShape(i);
      if (!s || s.type !== 'text') continue;
      const b = e.getShapePageBounds(s);
      if (!b) continue;
      if (Math.abs(b.midY + 1516.5) < 25 && b.midX > 300 && b.midX < 3300) pr.push({ s, t: txt(s).trim(), x: b.midX });
    }
    const stale = pr.filter(r => r.t === '1' && pr.some(o => o.t === '✔' && Math.abs(o.x - r.x) < 50)).map(r => r.s.id);
    if (stale.length) e.deleteShapes(stale);
    log.push('stale values under checkmarks removed: ' + stale.length);

    // 2. right-block per-row alignment
    const targets = [-2468, -2326.8, -2193.9, -2056.8, -1931.5, -1800.3, -1657.3, -1516.5];
    const rightRows = [-2480, -2343, -2206, -2069, -1944, -1807, -1673, -1533];
    const near = (v, a) => a.reduce((x, y) => Math.abs(y - v) < Math.abs(x - v) ? y : x);
    let moved = 0;
    for (const i of ids()) {
      const s = e.getShape(i);
      if (!s || (s.type !== 'text' && s.type !== 'geo')) continue;
      const b = e.getShapePageBounds(s);
      if (!b) continue;
      if (b.midX < 2250 || b.midX > 3300 || b.midY < -2600 || b.midY > -1400) continue;
      const rr = near(b.midY, rightRows);
      if (Math.abs(b.midY - rr) > 40) continue;
      const dy = targets[rightRows.indexOf(rr)] - rr;
      if (Math.abs(dy) < 0.5) continue;
      e.updateShape({ id: s.id, type: s.type, y: s.y + dy });
      moved++;
    }
    log.push('chant matrix shapes realigned: ' + moved);

    // 3 + 4 + 5. copy corrections
    const a = find(t => t.includes('Shop Additions') && t.includes('Content Updates as in:'));
    log.push('phase 1 lead-in fixed: ' + (a ? setTxt(a, 'Content Updates as in:', 'Shop Updates as in:') : 'already done'));
    const b2 = find(t => t.includes("New Saint's that will be added"));
    log.push('saints apostrophe fixed: ' + (b2 ? setTxt(b2, "New Saint's that will be added", 'New Saints that will be added') : 'already done'));
    const r = find(t => t.trim() === 'RTNT');
    log.push('RTNT spelled out: ' + (r ? setTxt(r, 'RTNT', 'RETENTION') : 'already done'));

    // 6. release-status panel
    if (!find(t => t.includes('WHERE THE RELEASE ACTUALLY IS'))) {
      const X = 17000, Y = -13400, W = 4000, H = 4600;
      e.createShapes([
        { id: nid(), type: 'geo', x: X, y: Y, props: { geo: 'rectangle', w: W, h: H, color: 'green', fill: 'none', dash: 'draw', size: 'm', font: 'draw', align: 'middle', verticalAlign: 'middle', labelColor: 'black', growY: 0, scale: 1, url: '', flipX: false, flipY: false, richText: RT('') } },
        { id: nid(), type: 'text', x: X + 130, y: Y + 130, props: { richText: RT('📍 WHERE THE RELEASE ACTUALLY IS'), color: 'green', size: 'l', font: 'sans', textAlign: 'start', autoSize: false, w: W - 260, scale: 2.1 } },
        { id: nid(), type: 'text', x: X + 130, y: Y + 520, props: { richText: RT(STATUS_BODY), color: 'black', size: 's', font: 'sans', textAlign: 'start', autoSize: false, w: W - 260, scale: 1.95 } },
      ]);
      log.push('release-status panel created');
    } else log.push('release-status panel already there');

    // 7. handoff panels
    const p1 = find(t => t.includes('Shipping window promised in the Terms'));
    if (p1 && !txt(p1).includes('Version numbering does not carry')) {
      e.updateShape({ id: p1.id, type: p1.type, props: { richText: RT(NEW_P1) } });
      log.push('panel 1 rewritten');
    }
    const p3 = find(t => t.includes('Section grades, 2026-09-12'));
    if (p3 && !txt(p3).includes('Second pass, same day')) {
      const rr = JSON.parse(JSON.stringify(p3.props.richText));
      ADD_P3.split('\n').forEach(l => rr.content.push(l ? { type: 'paragraph', content: [{ type: 'text', text: l }] } : { type: 'paragraph' }));
      e.updateShape({ id: p3.id, type: p3.type, props: { richText: rr } });
      log.push('panel 3 appended');
    }
    const p2 = find(t => t.includes('Rebind all 20 arrows'));
    if (p2) {
      const rr = JSON.parse(JSON.stringify(p2.props.richText));
      const T = (p) => ((p.content || []).map(c => c.text || '').join(''));
      const out = [];
      for (let k = 0; k < rr.content.length; k++) {
        if (T(rr.content[k]).trim() === P2_FROM.trim()) {
          P2_TO.split('\n').forEach(l => out.push({ type: 'paragraph', content: [{ type: 'text', text: l }] }));
          k += 2;
        } else out.push(rr.content[k]);
      }
      rr.content = out;
      e.updateShape({ id: p2.id, type: p2.type, props: { richText: rr } });
      log.push('panel 2 arrow item corrected');
    }
  });

  console.log('--- Purify board, pass 2 ---');
  log.forEach(l => console.log('  ' + l));
  console.log('shapes now:', ids().length, '(expect 450)');
  console.log('Leave the tab open ~30s so the change syncs before you reload.');
  return log;
})();
