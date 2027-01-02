// Selectors, most of them with :has(), that make a small change of one element's style restyle a whole page. Each cost Purify a
// slow app once, and nothing showed it but a phone:
//
//   "style"     `[style…]` asked inside :has(). While one such rule stands, every change of any inline style makes the
//               browser ask every :has() rule of the page's root again. A sheet pulled by a finger changes one at each
//               move (Edgar, December 28, 2026, of the bell's: "pulling this up and down is buggy": 404 elements a
//               move, 16 without it).
//   "nameless"  a :has() before the last part of a selector whose last part names nothing (`*`, `:last-child`). Each
//               asking then counts every element of the page and not the ones the rule dresses.
//
//   "tag"       a :has() before the last part of a selector whose last part is a tag alone (`> button`, `h1`). Each time
//               anything enters or leaves the page, every element of that tag in it is worked out again: a chapter of the
//               Bible has two buttons for each verse, and six such rules cost any sheet opened there 29 ms each on a slow
//               phone; a member's profile opened with a tenth more work (January 2, 2027, two chats, each by its own
//               measure). The cure is a mark on the few it means. `body` and `html` stand once, and may be named; so
//               may `textarea`, of which a page has one or two: counted that day on six pages, such a rule had nothing
//               more worked out. One that ends in `svg` had 575 of them, on the longest psalm on a computer.
//
//   "inline"    `[style…]` asked of anything before the last part of a selector, when that part names a tag alone or
//               nothing. Every change of any inline style then restyles each such element under the one that changed:
//               the patron saint's sheet, pulled by a finger, 2,540 elements a move for a rule of the website's front
//               page that ended in `> span` (December 28, 2026). This one needs no :has().
//
//   "sibling"   a step after a `+` or a `~` that names nothing (`* + *`, `+ :has(x)`). When an element comes or goes among
//               others, the browser asks such a rule of everything under their parent. Under <body> that is the page: the
//               Ambience sheet over Now Playing restyled 4,145 elements in the middle of its rise, as the sheet it was
//               opened from left, for five such rules of five other places (January 2, 2027). `> :not(:first-child)` says
//               what `> * + *` says, in `:where()` at its weight; `+ :where(li, .ui-row):has(x)` names its own.
//
// Read of the source by lib/ui/__tests__/cheapHas.test.ts, and of the built stylesheet, where Tailwind's own rules are
// too, by scripts/export-walk.mjs, section 88.

/** Where the bracket opened at `i` closes. */
function closes(s, i) {
  let depth = 0;
  for (let at = i; at < s.length; at++) {
    if (s[at] === "\\") at++;
    else if (s[at] === '"' || s[at] === "'") at = s.indexOf(s[at], at + 1);
    else if (s[at] === "(" || s[at] === "[") depth++;
    else if ((s[at] === ")" || s[at] === "]") && --depth === 0) return at;
    if (at < 0) break;
  }
  return s.length - 1;
}

/** A selector cut at its own commas or at its own combinators, never at those inside brackets. */
function cut(s, at) {
  const parts = [""];
  for (let i = 0; i < s.length; i++) {
    if (s[i] === "\\") parts[parts.length - 1] += s[i] + (s[++i] ?? "");
    else if (s[i] === "(" || s[i] === "[") {
      const end = closes(s, i);
      parts[parts.length - 1] += s.slice(i, end + 1);
      i = end;
    } else if (at.test(s[i])) parts.push("");
    else parts[parts.length - 1] += s[i];
  }
  return parts.map((p) => p.trim()).filter(Boolean);
}
const list = (s) => cut(s, /,/);
const steps = (s) => cut(s, /[\s>+~]/);

/** Whether one step of a selector names a tag, a class, an id or an attribute; `tags` false, a tag alone does not count. */
function names(step, tags = true) {
  let own = "";
  for (let i = 0; i < step.length; i++) {
    if (step[i] === "\\") own += step[i] + (step[++i] ?? "");
    else if (step[i] === "[") return true;
    else if (step[i] === ":") {
      const word = /^::?[-\w]+/.exec(step.slice(i))[0];
      i += word.length - 1;
      if (step[i + 1] !== "(") continue;
      const end = closes(step, i + 1);
      const inside = step.slice(i + 2, end);
      i = end;
      // :is(a, b) names what each of its own selectors ends in; :not(), :has() and :nth-child() name nothing.
      if (/^:(is|where)$/.test(word) && list(inside).every((s) => names(steps(s).at(-1) ?? "", tags))) return true;
    } else own += step[i];
  }
  return (tags ? /[.#\w]/ : /[.#]/).test(own.replace(/\*/g, ""));
}

/** The steps of a selector that stand right after a `+` or a `~` of its own, never one inside brackets. */
function afterSiblings(s) {
  const found = [];
  for (let i = 0; i < s.length; i++) {
    if (s[i] === "\\") i++;
    else if (s[i] === "(" || s[i] === "[") i = closes(s, i);
    else if (s[i] === "+" || s[i] === "~") {
      const next = steps(s.slice(i + 1))[0];
      if (next) found.push(next);
    }
  }
  return found;
}

/** Each dear selector of a stylesheet, and why it is dear. `&` stands for the rule it is nested in and is taken as named. */
export function dearSelectors(css) {
  const found = [];
  const text = css.replace(/\/\*[\s\S]*?\*\//g, "");
  for (const [, head] of text.matchAll(/([^{};]*\[style\b[^{};]*)\{/g)) {
    if (/^\s*@/.test(head)) continue;
    for (const selector of list(head.trim())) {
      const parts = steps(selector);
      if (parts.slice(0, -1).some((s) => /\[style\b/.test(s)) && !names(parts.at(-1).replaceAll("&", ".x"), false)) found.push({ why: "inline", selector });
    }
  }
  for (const [, head] of text.matchAll(/([^{};]*:has\([^{};]*)\{/g)) {
    if (/^\s*@/.test(head)) continue;
    for (const selector of list(head.trim())) {
      for (let at = selector.indexOf(":has("); at >= 0; at = selector.indexOf(":has(", at + 1)) {
        if (/\[style\b/.test(selector.slice(at, closes(selector, at + 4) + 1))) {
          found.push({ why: "style", selector });
          break;
        }
      }
      const parts = steps(selector);
      // The part a rule dresses stands inside :is() too: `.a:is(:where(.b):has(c) *)`, as Tailwind writes group-has.
      const inner = [...selector.matchAll(/:(?:is|where)\(/g)].flatMap((m) => list(selector.slice(m.index + m[0].length, closes(selector, m.index + m[0].length - 1))).map(steps));
      if ([parts, ...inner].some((p) => p.slice(0, -1).some((s) => s.includes(":has(")) && !names(p.at(-1).replaceAll("&", ".x")))) found.push({ why: "nameless", selector });
      else if (parts.slice(0, -1).some((s) => s.includes(":has(")) && !names(parts.at(-1).replaceAll("&", ".x"), false) && !/^(body|html|textarea)(?![-\w])/.test(parts.at(-1))) found.push({ why: "tag", selector });
    }
  }
  for (const [, head] of text.matchAll(/([^{};]*[+~][^{};]*)\{/g)) {
    if (/^\s*@/.test(head)) continue;
    for (const selector of list(head.trim())) if (afterSiblings(selector).some((step) => !names(step.replaceAll("&", ".x")))) found.push({ why: "sibling", selector });
  }
  return found;
}
