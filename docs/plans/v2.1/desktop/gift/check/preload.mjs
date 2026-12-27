import http from "node:http";
import https from "node:https";

// Loaded before the website's server: nothing leaves this machine. Every call to another host is told to the bench
// (bench.mjs) and answered from there; anything that goes another way is refused and written down.
const DOOR = `http://127.0.0.1:${Number(process.env.BENCH_PORT ?? 54321) + 79}/`;
const real = globalThis.fetch;
const local = (h) => ["localhost", "127.0.0.1", "::1"].includes(h);
globalThis.fetch = async function (input, init) {
  const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
  let u; try { u = new URL(url); } catch { return real(input, init); }
  if (local(u.hostname)) return real(input, init);
  const r = await real(DOOR, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ method: init?.method ?? input.method ?? "GET", url: u.href, body: typeof init?.body === "string" ? init.body.slice(0, 800) : null }) });
  const a = await r.json();
  return new Response(a.body === null ? null : JSON.stringify(a.body), { status: a.status, headers: { "content-type": "application/json" } });
};
for (const [name, m] of Object.entries({ http, https })) {
  const was = m.request;
  m.request = function (...a) {
    const o = typeof a[0] === "string" ? new URL(a[0]) : a[0]; const h = o.hostname ?? (o.host ?? "localhost").split(":")[0];
    if (local(h)) return was.apply(this, a);
    void real(DOOR, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ method: o.method ?? "GET", url: `${name}://${h}${o.path ?? o.pathname ?? ""}`, body: null, refused: true }) }).catch(() => {});
    throw new Error(`nothing leaves this machine: ${h}`);
  };
}
