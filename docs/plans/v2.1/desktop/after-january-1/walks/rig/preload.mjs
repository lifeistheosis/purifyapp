// preload.mjs : a server of the made-up house whose clock can be moved while it runs, and which can reach nobody.
//   CLOCK_FILE   a file with one ISO moment: the server's clock shows it, and goes on from there
import dns from "node:dns"; import fs from "node:fs";
const MINE = new Set(["push.made-up.example", "fcm.googleapis.com", "oauth2.googleapis.com", "accounts.google.com", "api.push.apple.com", "api.sandbox.push.apple.com", "api.stripe.com", "localhost", "127.0.0.1", "::1"]);
const real = dns.lookup;
dns.lookup = function (host, opts, cb) {
  const done = typeof opts === "function" ? opts : cb, o = typeof opts === "object" && opts ? opts : {};
  if (!MINE.has(host)) { try { fs.appendFileSync(process.env.REACHED ?? "/home/user/checker/rig/reached.log", `${new Date().toISOString()} ${process.pid} wanted ${host}\n`); } catch {} const e = new Error(`getaddrinfo ENOTFOUND ${host}`); e.code = "ENOTFOUND"; e.errno = -3008; e.syscall = "getaddrinfo"; e.hostname = host; return process.nextTick(() => done(e)); }
  if (host === "::1") return real.call(dns, host, opts, cb);
  return process.nextTick(() => (o.all ? done(null, [{ address: "127.0.0.1", family: 4 }]) : done(null, "127.0.0.1", 4)));
};
dns.promises.lookup = (host, o = {}) => new Promise((ok, no) => dns.lookup(host, o, (e, a, f) => (e ? no(e) : ok(o.all ? a : { address: a, family: f }))));
const CF = process.env.CLOCK_FILE, D = globalThis.Date, t0 = performance.now(), d0 = D.now(); const realNow = () => d0 + (performance.now() - t0);
let at = -1e9, off = 0;
const offset = () => { if (!CF) return 0; const p = performance.now(); if (p - at < 1) return off; at = p; try { const s = fs.statSync(CF); const w = D.parse(fs.readFileSync(CF, "utf8").trim()); off = Number.isFinite(w) ? w - s.mtimeMs : 0; } catch { off = 0; } return off; };
class Moved extends D { constructor(...a) { if (a.length) super(...a); else super(realNow() + offset()); } static now() { return Math.floor(realNow() + offset()); } static parse(x) { return D.parse(x); } static UTC(...a) { return D.UTC(...a); } }
if (CF) { const call = new Proxy(Moved, { apply: () => new Moved().toString() }); globalThis.Date = call; }
