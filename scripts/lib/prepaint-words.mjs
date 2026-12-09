// The pre-paint scripts' words, kept in the front door alone (2.1, the owner's
// yes of 2026-12-09 to docs/plans/v2.1/size.md, fix 1).
//
// app/layout.tsx draws eight small scripts into every page's head (whose
// things the device holds, the palette, motion, the language and four more),
// each with suppressHydrationWarning. In a document the browser runs them
// before the first frame. In a page's payload (index.txt, what the router
// reads on a tap) they are only words: React never runs a script it draws
// itself (react-dom creates it through innerHTML, so it cannot execute), and
// in the apps every screen but the front door is reached by the router, since
// both shells answer every address with the front door's document
// (docs/build/app-size.md, 1.5.2). Yet every inner page carried their words in
// full: 2,519 payloads, about 3 KB each, 7.5 MB packed of an 85.3 MB export
// that stood over its 85 MB ceiling (measured 2026-12-09).
//
// So after the export each inner page keeps the scripts' tags and loses their
// words: `"__html":"(function…"` becomes `"__html":""`, and a script long
// enough for React to have moved its words into a text row of their own
// (`<id>:T<hex byte length>,<bytes>`, no newline after) has that row emptied
// (`<id>:T0,`). The front door's document and its own payload keep everything,
// so the scripts run exactly as before, once, when the app opens. Nothing
// else in a payload is touched: a script without suppressHydrationWarning (the
// search engines' data, for one), and a text row anything else refers to,
// stay as they are.
//
// Pure apart from blankPrepaintIn, which walks an export. Node built-ins only.

import fs from "node:fs";
import path from "node:path";

const COLON = 0x3a;
const COMMA = 0x2c;
const NEWLINE = 0x0a;
const T = 0x54;

/**
 * A payload's rows, byte for byte: a text row as { id, text } (the bytes its
 * length names, which may hold newlines), every other row as { line } with
 * its newline. Joined back in order they are the payload again.
 */
export function payloadRows(buf) {
  const rows = [];
  let i = 0;
  while (i < buf.length) {
    const colon = buf.indexOf(COLON, i);
    const newline = buf.indexOf(NEWLINE, i);
    if (colon >= 0 && (newline < 0 || colon < newline) && colon - i <= 8 && buf[colon + 1] === T) {
      const id = buf.toString("latin1", i, colon);
      const comma = buf.indexOf(COMMA, colon + 2);
      const hex = comma > 0 ? buf.toString("latin1", colon + 2, comma) : "";
      if (/^[0-9a-f]*$/.test(id) && /^[0-9a-f]{1,8}$/.test(hex)) {
        const end = comma + 1 + parseInt(hex, 16);
        if (end > buf.length) throw new Error(`a text row (${id}) runs past the end of the payload`);
        rows.push({ id, text: buf.subarray(comma + 1, end) });
        i = end;
        continue;
      }
    }
    const end = newline < 0 ? buf.length : newline + 1;
    rows.push({ line: buf.subarray(i, end) });
    i = end;
  }
  return rows;
}

/** The JSON of a model row (`<id>:[...]` or `<id>:{...}`), or null for any other kind of row. */
function modelOf(line) {
  const m = /^[0-9a-f]*:([[{][\s\S]*)$/.exec(line.replace(/\n$/, ""));
  if (!m) return null;
  try {
    return JSON.parse(m[1]);
  } catch {
    return null;
  }
}

/** Every pre-paint script's words in a model: a script element with suppressHydrationWarning and inline HTML. */
function prepaintWords(node, found) {
  if (!node || typeof node !== "object") return found;
  if (Array.isArray(node)) {
    const props = node[0] === "$" && node[1] === "script" ? node[3] : null;
    const html = props && props.suppressHydrationWarning === true ? props.dangerouslySetInnerHTML?.__html : undefined;
    if (typeof html === "string" && html !== "") found.push(html);
    for (const child of node) prepaintWords(child, found);
  } else {
    for (const value of Object.values(node)) prepaintWords(value, found);
  }
  return found;
}

/**
 * One payload with its pre-paint scripts' words taken out. Answers the new
 * bytes, how many inline words and text rows were emptied, and any words it
 * found but could not find again in the row as written (there should be none).
 */
export function blankPrepaint(buf) {
  const rows = payloadRows(buf);
  const lines = rows.map((r) => (r.line ? r.line.toString("utf8") : null));
  // Every reference to a row, as React writes one ("$<id>"), counted over the
  // whole payload; and the ones a pre-paint script makes.
  const refs = new Map();
  const prepaintRefs = new Map();
  const inlineWords = lines.map(() => []);
  lines.forEach((line, n) => {
    if (line === null) return;
    // Any kind of reference counts ("$45", a lazy "$L45", a path "$45:props"):
    // a row something else names is never emptied. A row's id is hex, so
    // "$b3" is read both ways, row b3 and a "b" before row 3: counting too
    // many only ever leaves a row whole.
    const count = (id) => refs.set(id, (refs.get(id) ?? 0) + 1);
    for (const m of line.matchAll(/"\$([0-9a-f]+)(?=["\:])/g)) count(m[1]);
    for (const m of line.matchAll(/"\$[A-Za-z@#]([0-9a-f]+)(?=["\:])/g)) count(m[1]);
    const model = modelOf(line);
    if (!model) return;
    for (const html of prepaintWords(model, [])) {
      const ref = /^\$([0-9a-f]+)$/.exec(html);
      if (ref) prepaintRefs.set(ref[1], (prepaintRefs.get(ref[1]) ?? 0) + 1);
      else inlineWords[n].push(html);
    }
  });

  let inline = 0;
  let texts = 0;
  const missed = [];
  const lastRow = rows.length - 1;
  const parts = rows.map((r, n) => {
    if (r.text) {
      // Emptied only when the pre-paint scripts are all that name it, and
      // never as a payload's last row, which a reader still waiting for the
      // bytes of a zero-length row could never end.
      const only = prepaintRefs.get(r.id) && prepaintRefs.get(r.id) === refs.get(r.id);
      if (only && n !== lastRow && r.text.length > 0) {
        texts += 1;
        return Buffer.from(`${r.id}:T0,`, "latin1");
      }
      return Buffer.concat([Buffer.from(`${r.id}:T${r.text.length.toString(16)},`, "latin1"), r.text]);
    }
    let line = lines[n];
    // Each script's words as JSON writes them, emptied where the row holds
    // them exactly as many times as pre-paint scripts say them, so the same
    // words anywhere else in the row are never touched.
    const times = new Map();
    for (const html of inlineWords[n]) times.set(html, (times.get(html) ?? 0) + 1);
    for (const [html, expected] of times) {
      const written = `"__html":${JSON.stringify(html)}`;
      const found = line.split(written).length - 1;
      if (found === expected) {
        line = line.split(written).join('"__html":""');
        inline += expected;
      } else {
        missed.push(html.slice(0, 60));
      }
    }
    return line === lines[n] ? r.line : Buffer.from(line, "utf8");
  });
  return { buf: Buffer.concat(parts), inline, texts, missed };
}

/**
 * Every inner page's payload in an export, rewritten; the front door's own
 * (dir/index.txt) is left whole. Answers what it did, for the build's line.
 */
export function blankPrepaintIn(dir) {
  const door = path.join(dir, "index.txt");
  const done = { pages: 0, inline: 0, texts: 0, bytes: 0, missed: [] };
  const walk = (d) => {
    for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, entry.name);
      if (entry.isDirectory()) {
        if (entry.name !== "_next") walk(p);
      } else if (entry.isFile() && entry.name === "index.txt" && p !== door) {
        const before = fs.readFileSync(p);
        const { buf, inline, texts, missed } = blankPrepaint(before);
        if (missed.length) done.missed.push(`${path.relative(dir, p)}: ${missed.join(" | ")}`);
        if (inline || texts) {
          fs.writeFileSync(p, buf);
          done.pages += 1;
          done.inline += inline;
          done.texts += texts;
          done.bytes += before.length - buf.length;
        }
      }
    }
  };
  if (fs.existsSync(dir)) walk(dir);
  return done;
}
