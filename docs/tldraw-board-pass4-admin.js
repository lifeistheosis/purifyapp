/* Purify tldraw board, pass 4: Admin panel UI Dissection.
 *
 * Mirrors the desktop UI Dissection, using the board's own Footnotes Color Key
 * (Bug Fixes red, New Additions green, UI Change blue).
 *
 * NO SCREENSHOTS, deliberately. The desktop pages are public so screenshots
 * were fine. Admin pages carry real revenue, real customer emails and real
 * shipping addresses, and this board is on a public share link. So this is
 * drawn from the code: structure, never contents. That is "sensitive info
 * drawn out", satisfied by never capturing it.
 *
 * HOW: open the board signed in, F12, Console, paste, Enter.
 * UNDO: Ctrl+Z. SAFE TO RE-RUN. Leave the tab open ~30s before reloading.
 *
 * Full write-up: docs/admin-ui-dissection.md
 */
(() => {
  // WITHDRAWN 2026-09-13. This pass reported EIKON Box, Users and Verification
  // as leaking addresses and emails under streamer mode. That was wrong: all
  // three wrap those values in <Email> and <Sensitive>. It stops here rather
  // than drawing it. docs/tldraw-board-ALL.js builds the corrected dissection,
  // and repairs a board that already has this one.
  return console.warn('Withdrawn: this pass carried two wrong findings. Paste docs/tldraw-board-ALL.js instead.');
  // eslint-disable-next-line no-unreachable
  const e = window.editor;
  if (!e) return console.error('No tldraw editor on this page.');
  const log = [];
  const nid = () => 'shape:' + Math.random().toString(36).slice(2, 12) + Date.now().toString(36).slice(-4);
  const RT = (s) => ({ type: 'doc', content: s.split('\n').map(l => l ? ({ type: 'paragraph', content: [{ type: 'text', text: l }] }) : ({ type: 'paragraph' })) });
  const txt = (s) => {
    const p = s?.props || {};
    if (p.richText) { const o = []; const w = (n) => { if (n.type === 'paragraph') { o.push((n.content || []).map(c => c.text || '').join('')); return; } (n.content || []).forEach(w); }; w(p.richText); return o.join('\n'); }
    return p.text || '';
  };
  const ids = () => [...e.getPageShapeIds(e.getCurrentPageId())];
  const find = (pred) => ids().map(i => e.getShape(i)).find(x => x && pred(txt(x)));

  if (find(t => t.includes('ADMIN UI DISSECTION'))) { console.log('Already there. Nothing to do.'); return; }

  const CLUSTERS = [
    ['💰 MONEY', 'Revenue        🟡\nCosts          🟡\nOrders         🟡 covered\nSubscriptions  🟡 covered\nSourcing       🟡 money only'],
    ['🛒 COMMERCE', 'Shop           🟢\nEIKON Box      🔴 ADDRESSES\nMarketplace    🟢\nCarts          🟡'],
    ['📖 CONTENT', 'Content        🟢\nPatch notes    🟢\nCatechism      🟢\nLibrary files  🟢\nCalendar       🟢'],
    ['👤 PEOPLE', 'Users          🔴 EMAILS\nVerification   🔴 IDENTITY\nCommunity      🔴 minor\nMessages       🟡\nAudience       🟢'],
    ['📈 GROWTH', 'Traffic        🟢\nGrowth         🟢\nGoals          🟢\nEngagement     🟢\nSustainability 🟡 covered'],
    ['⚙️ SYSTEM', 'Services       🟢\nPush           🟢\nAudit log      🟡 covered\nLive           🟢'],
    ['🔒 OWNER (gated)', 'Where we are   🔴\nProjection     🔴\nMarkets        🔴\n\nThe gate is CORRECT.\nresolveTab is\npresentation only.\nThe real gate is the\n403 in owner/actuals\nand the fetch-then-\nimport in\nOwnerSection.tsx.\nFlip isOwner in\ndevtools and you get\na nav item with\nnothing behind it.\nDo not change this.'],
  ];

  const KEY = '🔴 sensitive AND NOT hidden by\n   streamer mode\n🟡 sensitive, streamer mode covers it\n🟢 nothing sensitive\n\nStreamer mode (lib/admin/streamer.ts)\nalready exists. Its own words:\n"Hides the figures an audience should\nnot have: money and addresses."\nIt goes amber when on, because "some of\nthis screen is hidden from you" should\nbe noticed on sight, not inferred.\n\nGood feature. The problem is coverage.\nOf 32 tab components, FOUR reference it:\nAuditLog, CommerceOverview, Orders,\nSubscriptions. Money rendered through\nthe shared primitives inherits cover.\nPII does not go through those\nprimitives. That is where it leaks.';

  const F1 = 'EIKON Box claim addresses are visible\nwith streamer mode ON.\n\neikon_drop_claims.shipping_address is a\nfull postal address. EikonBoxTab renders\nit with zero streamer awareness.\n24 PII references in that file,\n0 coverage.\n\nTurn streamer on to hide money, open the\nEIKON Box tab, and every claimant home\naddress is on screen.\n\nThis is WORSE than having no streamer\nmode, because the amber toggle creates\nthe belief that the screen was made\nsafe.';

  const F2 = 'Verification and Users leak identity.\n\nVerificationTab: 20 PII references,\n  no streamer awareness.\nUsersTab: 10 PII references,\n  no streamer awareness.\n\nEmails are the obvious one.';

  const F3 = 'Streamer mode is opt-in per tab, which\nis the wrong default.\n\nRedaction that each tab must remember to\nimplement will always drift. Every new\ntab starts unredacted and nothing fails\nwhen someone forgets.\n\nINVERT IT. Render sensitive values\nthrough a component that consults\nstreamer mode by default, so a new tab\nis redacted unless it opts out.\nprimitives.tsx already proves the\npattern for money. The same needs to\nexist for an email, a name, an address.\n\nALSO: the rail is 26 flat tabs with no\ngrouping. That is past the point where\nscanning beats searching, which is why\nTabSearch.tsx exists. A search box is a\nsymptom, not a fix. Six groups, as laid\nout above.';

  const F4 = 'No test asserts that streamer mode\nhides anything.\n\nlib/admin/tabs.ts makes this exact\nargument about itself: a permission\ndecision that can only be exercised by\nrendering a client component with 23 tab\nimports behind it does not get tested,\nso it was moved into lib/ where it is\nfour lines and a test file.\n\nStreamer mode deserves the same.\n\nOne test that renders each tab with\nstreamer ON and asserts that no "@" and\nno postal-code-shaped string appears\nwould have caught the EIKON finding.';

  const NOTE = 'Drawn from the code, not from the screen.\n\nNo screenshots on purpose. The desktop\npages are public, so screenshots were\nfine there. Admin pages carry real\nrevenue, real customer emails and real\nshipping addresses, and THIS BOARD IS ON\nA PUBLIC SHARE LINK.\n\nSo: structure, never contents.\n\nSurface: one route /admin, 26 tabs\nbehind a rail, 7 sibling routes, and 55\nadmin API routes plus owner/actuals.\n\nThree preview routes ship inside the\nadmin tree: styleguide, charts-preview,\nshell-preview. Harmless, but they are\ndeveloper surfaces sitting behind the\nsame gate as customer data. Strip them\nfrom production the way the other\nweb-only trees are stashed in\nnative-build.mjs.\n\nFIX ORDER:\n 1. EikonBoxTab streamer aware\n 2. Verification and Users, same\n 3. Add the test\n 4. Invert the default\n 5. Group the rail\n\nFull write-up: docs/admin-ui-dissection.md';

  e.run(() => {
    const bs = ids().map(i => e.getShapePageBounds(i)).filter(Boolean);
    const free = (x, y, w, h) => !bs.some(b => b.minX < x + w && b.maxX > x && b.minY < y + h && b.maxY > y);
    let X = -17000, Y = 12500;
    for (let k = 0; k < 30 && !free(X, Y, 21000, 11000); k++) Y += 1500;

    const text = (x, y, s, color, scale, w) => ({ id: nid(), type: 'text', x, y, props: { richText: RT(s), color, size: 's', font: 'sans', textAlign: 'start', autoSize: false, w, scale } });
    const box = (x, y, w, h, color) => ({ id: nid(), type: 'geo', x, y, props: { geo: 'rectangle', w, h, color, fill: 'none', dash: 'draw', size: 'm', font: 'draw', align: 'middle', verticalAlign: 'middle', labelColor: 'black', growY: 0, scale: 1, url: '', flipX: false, flipY: false, richText: RT('') } });

    const mk = [];
    mk.push(text(X, Y, '🗂️ ADMIN UI DISSECTION', 'black', 3.4, 9000));
    mk.push(text(X, Y + 430, 'Sensitive info drawn out. Structure only, no screenshots, no real data.', 'grey', 1.8, 13000));

    mk.push(box(X, Y + 760, 3000, 4600, 'black'));
    mk.push(text(X + 120, Y + 880, '/admin', 'black', 2.4, 2760));
    mk.push(text(X + 120, Y + 1260, NOTE, 'black', 1.5, 2760));

    mk.push(box(X + 3200, Y + 760, 3000, 4600, 'grey'));
    mk.push(text(X + 3320, Y + 880, 'SENSITIVITY KEY', 'grey', 2.0, 2760));
    mk.push(text(X + 3320, Y + 1260, KEY, 'black', 1.5, 2760));

    CLUSTERS.forEach((c, i) => {
      const cx = X + 6400 + i * 2100, cy = Y + 760;
      const col = i === 6 ? 'red' : 'blue';
      mk.push(box(cx, cy, 1950, 4600, col));
      mk.push(text(cx + 90, cy + 110, c[0], col, 1.75, 1770));
      mk.push(text(cx + 90, cy + 460, c[1], 'black', 1.45, 1770));
    });

    const FIND = [
      ['🔴 BUG FIX  F-A1', F1, 'red'],
      ['🔴 BUG FIX  F-A2', F2, 'red'],
      ['🔵 UI CHANGE  F-A3', F3, 'blue'],
      ['🟢 NEW ADDITION  F-A4', F4, 'green'],
    ];
    FIND.forEach((f, i) => {
      const fx = X + i * 3400, fy = Y + 5700;
      mk.push(box(fx, fy, 3200, 4400, f[2]));
      mk.push(text(fx + 120, fy + 120, f[0], f[2], 1.85, 2960));
      mk.push(text(fx + 120, fy + 500, f[1], 'black', 1.55, 2960));
    });

    e.createShapes(mk);
    log.push('created ' + mk.length + ' shapes at ' + X + ',' + Y);
  });

  console.log('--- Admin UI Dissection ---');
  log.forEach(l => console.log('  ' + l));
  console.log('shapes now:', ids().length);
  console.log('Leave the tab open ~30s so it syncs before you reload.');
  return log;
})();
