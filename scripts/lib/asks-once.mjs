/**
 * The window's height, asked as the app opens and not while the reader types (2.1).
 *
 * On Android the app's web view is made shorter when the keyboard comes, and taller when it goes. Every `@media` rule
 * that asks the window's height or its shape is asked again at each step of that, and when one answer changes the whole
 * page is styled anew: 187 ms in one piece as the keyboard comes and 151 as it goes, on Community, a phone's processor
 * slowed six times (2027-01-01). Nothing of the app is drawn otherwise for a keyboard: those rules are for a small
 * phone, a window that shares the screen, and a phone on its side.
 *
 * So in Android's export each of those rules asks a mark on <html> in place of the window:
 *
 *     @media (max-height: 700px) { .a { … } }   becomes   .a:where(html[data-asks~="3"] *, html[data-asks~="3"]) { … }
 *
 * in its own place in the sheet, and no heavier than it was (:where). The marks are set by a small script before the
 * first paint, from the same questions, and again whenever the window changes for anything but a keyboard. An iPhone
 * lays its keyboard over the page and asks nothing twice, and the website is as it was: neither is touched.
 */
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

const postcss = createRequire(createRequire(import.meta.url).resolve("@tailwindcss/postcss"))("postcss");

/** A question the keyboard changes the answer to. The screen's own (device-height) it does not. */
const ASKS_THE_HEIGHT = /(?<![\w-])(?:(?:min|max)-)?(?:height|aspect-ratio|orientation)\b/;

/** Where a selector's own part ends and its pseudo-element begins: `:where()` cannot stand after one. */
function endOfOwnPart(selector) {
  let depth = 0;
  for (let i = 0; i < selector.length; i++) {
    const c = selector[i];
    if (c === "\\") i++;
    else if (c === "(" || c === "[") depth++;
    else if (c === ")" || c === "]") depth--;
    else if (c === ":" && depth === 0 && /^(?:::|:(?:before|after|first-line|first-letter)(?![\w-]))/.test(selector.slice(i))) return i;
  }
  return selector.length;
}

function marked(selector, n) {
  const at = endOfOwnPart(selector);
  return `${selector.slice(0, at)}:where(html[data-asks~="${n}"] *,html[data-asks~="${n}"])${selector.slice(at)}`;
}

/** The sheet with those rules asking the mark. `asks` gathers the questions, and a question keeps its number across sheets. */
export function asksOnce(css, asks) {
  const root = postcss.parse(css);
  // The innermost first: a rule inside two of them asks for both.
  const list = [];
  root.walkAtRules("media", (at) => void (ASKS_THE_HEIGHT.test(at.params) && list.unshift(at)));
  for (const at of list) {
    if (at.parent.type === "rule") throw new Error(`a height asked inside a rule (@media ${at.params}): the sheet was not flattened, and this knows only flat ones`);
    const ask = at.params.trim();
    if (!asks.includes(ask)) asks.push(ask);
    const n = asks.indexOf(ask);
    at.walkRules((rule) => {
      if (/keyframes$/.test(rule.parent.name ?? "")) return;
      rule.selectors = rule.selectors.map((s) => marked(s, n));
    });
    at.replaceWith(at.nodes);
  }
  return list.length ? root.toString() : css;
}

/* What runs on the phone, before the first paint. Written as plain code and carried as its own text. */
export function askTheWindow(asks) {
  var root = document.documentElement;
  var wide = innerWidth, tall = innerHeight, keyboard = false, left;
  function typing() {
    var e = document.activeElement;
    return !!e && (e.isContentEditable || /^(INPUT|TEXTAREA)$/.test(e.tagName));
  }
  function ask() {
    wide = innerWidth;
    tall = innerHeight;
    keyboard = false;
    var said = asks.map(function (q, i) { return matchMedia(q).matches ? i : ""; }).join(" ").replace(/ +/g, " ").trim();
    if (root.getAttribute("data-asks") !== said) root.setAttribute("data-asks", said);
  }
  ask();
  addEventListener("resize", function () {
    clearTimeout(left);
    // Shorter and no narrower, with a field in use: a keyboard. It stays one until the window is as tall as it was.
    if (innerWidth === wide && innerHeight < tall && (keyboard || typing())) {
      keyboard = true;
      // Unless the field is let go of and the window stays short: then it was made so.
      left = setTimeout(function () { if (!typing()) ask(); }, 1000);
      return;
    }
    ask();
  });
}

/** Over an export: its sheets, and the script in its front door. Returns what it did, to be said. */
export function asksOnceIn(dir) {
  const asks = [];
  let sheets = 0;
  const walk = (at) => {
    for (const entry of fs.readdirSync(at, { withFileTypes: true })) {
      const file = path.join(at, entry.name);
      if (entry.isDirectory()) walk(file);
      else if (entry.name.endsWith(".css")) {
        const was = fs.readFileSync(file, "utf8");
        const now = asksOnce(was, asks);
        if (now === was) continue;
        fs.writeFileSync(file, now);
        sheets += 1;
      }
    }
  };
  walk(path.join(dir, "_next", "static"));
  const door = path.join(dir, "index.html");
  const html = fs.readFileSync(door, "utf8");
  // After the page's own width is said: before it, the window answers as a computer's would.
  const said = /<meta name="viewport"[^>]*>/.exec(html);
  if (!said) throw new Error("the front door does not say its width: the window's height would be asked of another page");
  const at = said.index + said[0].length;
  const script = `<script data-asks-once="">(${askTheWindow})(${JSON.stringify(asks)})</script>`;
  fs.writeFileSync(door, html.slice(0, at) + script + html.slice(at));
  return { asks, sheets };
}
