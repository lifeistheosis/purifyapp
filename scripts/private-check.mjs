// What may never reach a public repository, looked for in what a push adds: its new lines and its commit messages
// (CLAUDE.md, "Never write down"). The rule stood in words, and on 2026-12-25 a count of accounts still went into a
// file and into a commit message. The push guard runs this on every push, pages of docs included.
//
// It names the kind and the place and never repeats the value, since its own output is read in chats and logs.

/** People counted. A round thousand is a goal or a crowd made up for a test, and passes. */
const COUNTED = String.raw`(?:accounts|sign-?ups|subscribers|(?:paying|paid|active|plus|pro) (?:members|readers|subscribers|users)|(?:on|with) (?:a )?trials?)`;

/**
 * A phone number and a postal address are not looked for: "phone" here is nearly always the thing in a reader's hand, and
 * a check that cries wolf is soon walked around. Those stand on the written rule.
 * @type {[string, RegExp][]}
 */
export const PRIVATE = [
  ["a live key", /\b(?:sk_live_|rk_live_|whsec_|sk-ant-|ghp_|github_pat_|re_(?=\w*\d)\w{4,}_)[A-Za-z0-9_-]{12,}|-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ["a service key", /\beyJ[\w-]{10,}\.[\w-]*(?:c2VydmljZV9yb2xl|NlcnZpY2Vfcm9sZ|zZXJ2aWNlX3JvbG)[\w-]*\.[\w-]{10,}/],
  ["a personal email address", /\b(?!(?:someone|you|name|reader|example|test|jane|john|a|b|x|user|hello)\b)[\w.+-]{2,}@(?:gmail|googlemail|yahoo|outlook|hotmail|live|icloud|me|aol|proton|protonmail|privaterelay\.appleid)\.(?:com|me|net)\b/i],
  ["a count of accounts or members", new RegExp(String.raw`(?<![\w.,$#-])(?!\d{1,3}(?:,\d{3})*,000 )\d{1,3}(?:,\d{3})+ (?:[a-z]+ )?${COUNTED}\b|(?<![\w.,$#:-])\d{2,} (?:paying|paid) (?:members|readers|subscribers|users)\b`, "i")],
  ["a tax or company number", /\bEIN\b[^\n]{0,24}\b\d{2}-\d{7}\b|\bD-?U-?N-?S\b[^\n]{0,24}\b\d{2}-?\d{3}-?\d{4}\b/],
];

/** Each kind found in one line. A line that says its figure or address is made up is believed; a key never is. */
export const privateIn = (/** @type {string} */ line) => {
  const text = String(line).slice(0, 20_000);
  const madeUp = /\bmade[ -]up\b/i.test(text);
  return PRIVATE.filter(([what, looks]) => looks.test(text) && !(madeUp && !what.endsWith("key"))).map(([what]) => what);
};

/**
 * The places in a patch (`git diff --unified=0`) and in the messages of its commits.
 * @param {string} patch
 * @param {string} messages
 */
export function privatePlaces(patch, messages = "") {
  /** @type {{ what: string, where: string }[]} */
  const found = [];
  let file = "";
  let at = 0;
  for (const line of String(patch).split("\n")) {
    if (line.startsWith("+++ ")) file = line.slice(4).replace(/^b\//, "");
    else if (line.startsWith("@@")) at = Number(/\+(\d+)/.exec(line)?.[1] ?? 0);
    else if (line.startsWith("+")) {
      for (const what of privateIn(line.slice(1))) found.push({ what, where: `${file}:${at}` });
      at += 1;
    }
  }
  for (const line of String(messages).split("\n")) for (const what of privateIn(line)) found.push({ what, where: "a commit message" });
  return found;
}
