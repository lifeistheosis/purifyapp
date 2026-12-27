import { EventEmitter } from "node:events";
import http from "node:http";
import https from "node:https";
import { PassThrough } from "node:stream";

// Loaded before the website's server: nothing leaves this machine. Every call to another host is told to the bench
// (bench.mjs) and answered from there; anything that goes another way is refused and written down.
const DOOR = `http://127.0.0.1:${Number(process.env.BENCH_PORT ?? 54321) + 79}/`;
const real = globalThis.fetch;
const local = (h) => ["localhost", "127.0.0.1", "::1"].includes(h);
globalThis.fetch = async function (input, init) {
  const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
  let u; try { u = new URL(url); } catch { return real(input, init); }
  if (local(u.hostname)) return real(input, init);
  const r = await real(DOOR, { signal: init?.signal ?? undefined, method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ method: init?.method ?? input.method ?? "GET", url: u.href, body: typeof init?.body === "string" ? init.body.slice(0, 800) : null }) });
  const a = await r.json();
  return new Response(a.text ?? (a.body === null || a.body === undefined ? null : JSON.stringify(a.body)), { status: a.status, headers: { "content-type": "application/json" } });
};
function ring(o, done) {
  const call = new EventEmitter(); const parts = []; call.write = (c) => { parts.push(Buffer.from(c)); return true; }; call.setTimeout = () => call; call.destroy = () => call;
  call.end = (c) => { if (c) parts.push(Buffer.from(c)); void real(DOOR, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ method: "POST", url: `https://push.example.com${o.path ?? o.pathname}`, body: null, sealed: Buffer.concat(parts).toString("base64") }) }).then(() => { const res = new PassThrough(); Object.assign(res, { statusCode: 201, headers: {} }); done?.(res); call.emit("response", res); res.end(); }, (e) => call.emit("error", e)); return call; };
  return call;
}
for (const [name, m] of Object.entries({ http, https })) {
  const was = m.request;
  m.request = function (...a) {
    const o = typeof a[0] === "string" ? new URL(a[0]) : a[0]; const h = o.hostname ?? (o.host ?? "localhost").split(":")[0];
    if (local(h)) return was.apply(this, a);
    if (h === "push.example.com") return ring(o, a.find((x) => typeof x === "function")); // the owner's made-up browser: what is sent to it is kept by the bench, sealed as it came
    void real(DOOR, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ method: o.method ?? "GET", url: `${name}://${h}${o.path ?? o.pathname ?? ""}`, body: null, refused: true }) }).catch(() => {});
    throw new Error(`nothing leaves this machine: ${h}`);
  };
}
