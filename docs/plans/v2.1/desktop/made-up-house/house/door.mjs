// One door that speaks as Supabase does: accounts and storage by hand, tables through PostgREST with their true row rules.
//   node door.mjs 3199
//   GET /__log            every write that came through: who, what
//   POST /__mode          { match, status?, delay?, drop?, only?: "rest"|"auth" }  makes answers fail or wait; {} clears
import http from "node:http";
import crypto from "node:crypto";
const PORT = Number(process.argv[2] ?? 3199), REST = process.env.HOUSE_REST ?? "http://127.0.0.1:54333", SECRET = "a-made-up-secret-for-a-made-up-house-0123456789";
const b64 = (x) => Buffer.from(typeof x === "string" ? x : JSON.stringify(x)).toString("base64url");
export const sign = (claims) => { const h = `${b64({ alg: "HS256", typ: "JWT" })}.${b64(claims)}`; return `${h}.${crypto.createHmac("sha256", SECRET).update(h).digest("base64url")}`; };
const verify = (t) => { const [h, p, s] = (t ?? "").split("."); if (!s) return null; if (crypto.createHmac("sha256", SECRET).update(`${h}.${p}`).digest("base64url") !== s) return null; const c = JSON.parse(Buffer.from(p, "base64url")); return c.exp && c.exp < Date.now() / 1000 ? null : c; };
const FAR = 1_990_000_000;
const ANON = sign({ role: "anon", exp: FAR }), SERVICE = sign({ role: "service_role", exp: FAR });
const swap = (t) => (t === "drawing" || !t ? ANON : t === "service-drawing" ? SERVICE : t);
const auth = async (path, init = {}) => { const r = await fetch(`${REST}${path}`, { ...init, headers: { authorization: `Bearer ${SERVICE}`, "accept-profile": "auth", "content-profile": "auth", "content-type": "application/json", prefer: "return=representation", ...init.headers } }); const j = await r.json().catch(() => null); if (!r.ok) throw new Error(JSON.stringify(j)); return j; };
const shape = (u) => ({ id: u.id, aud: "authenticated", role: "authenticated", email: u.email, email_confirmed_at: u.email_confirmed_at, phone: "", confirmed_at: u.confirmed_at, last_sign_in_at: u.last_sign_in_at, app_metadata: u.raw_app_meta_data ?? {}, user_metadata: u.raw_user_meta_data ?? {}, identities: (u.raw_app_meta_data?.providers ?? ["google"]).map((p) => ({ identity_id: u.id, id: u.id, user_id: u.id, identity_data: { email: u.email, sub: u.id }, provider: p, last_sign_in_at: u.last_sign_in_at, created_at: u.created_at, updated_at: u.updated_at, email: u.email })), created_at: u.created_at, updated_at: u.updated_at, is_anonymous: false });
export const tokenFor = (u) => sign({ aud: "authenticated", exp: FAR, iat: 1_780_000_000, sub: u.id, email: u.email, phone: "", app_metadata: u.raw_app_meta_data, user_metadata: u.raw_user_meta_data, role: "authenticated", aal: "aal1", session_id: u.id, is_anonymous: false });
const session = (u) => ({ access_token: tokenFor(u), refresh_token: `r-${u.id}`, token_type: "bearer", expires_in: FAR - Math.floor(Date.now() / 1000), expires_at: FAR, user: shape(u) });
const one = async (id) => (await auth(`/users?id=eq.${id}`))[0] ?? null;
const files = new Map(); const log = []; let modes = [];
http.createServer(async (req, res) => {
  const cors = { "access-control-allow-origin": req.headers.origin ?? "*", "access-control-allow-headers": req.headers["access-control-request-headers"] ?? "*", "access-control-allow-methods": "GET,POST,PUT,PATCH,DELETE,HEAD,OPTIONS", "access-control-expose-headers": "content-range, x-total-count", "access-control-max-age": "3600", vary: "origin" };
  const say = (code, body, more = {}) => { res.writeHead(code, { ...cors, "content-type": "application/json", ...more }); res.end(body === undefined ? undefined : JSON.stringify(body)); };
  try {
    if (req.method === "OPTIONS") return say(204);
    const u = new URL(req.url, "http://127.0.0.1"); const p = u.pathname; const chunks = []; for await (const c of req) chunks.push(c); const raw = Buffer.concat(chunks);
    if (p === "/__log") { const out = say(200, log); if (u.searchParams.get("clear")) log.length = 0; return out; }
    if (p === "/__mode") { const m = JSON.parse(raw.toString() || "{}"); if (m.match) modes.push(m); else modes = []; return say(200, modes); }
    const bearer = (req.headers.authorization ?? "").replace(/^Bearer /i, ""); const who = verify(bearer);
    for (const m of modes) if (new RegExp(m.match).test(`${req.method} ${req.url}`)) { if (m.delay) await new Promise((r) => setTimeout(r, m.delay)); if (m.drop) return req.socket.destroy(); if (m.status) return say(m.status, m.body ?? { message: "made to fail", code: "XX000" }); }
    if (!["GET", "HEAD"].includes(req.method)) log.push({ at: new Date().toISOString(), who: who?.email ?? (bearer === "service-drawing" ? "service" : bearer === "drawing" || !bearer ? "anon" : "unknown"), method: req.method, path: req.url, body: /json/.test(req.headers["content-type"] ?? "") ? raw.toString().slice(0, 3000) : `${raw.length} bytes` });
    if (p === "/auth/v1/health" || p === "/auth/v1/settings") return say(200, { external: { google: true, email: true }, disable_signup: false });
    if (p === "/auth/v1/.well-known/jwks.json") return say(200, { keys: [] });
    if (p === "/auth/v1/user") {
      if (!who?.sub) return say(401, { code: 401, error_code: "bad_jwt", msg: "invalid JWT" });
      const me = await one(who.sub); if (!me) return say(403, { code: 403, error_code: "user_not_found", msg: "User from sub claim in JWT does not exist" });
      if (req.method === "GET") return say(200, shape(me));
      const b = JSON.parse(raw.toString() || "{}");
      const [now] = await auth(`/users?id=eq.${me.id}`, { method: "PATCH", body: JSON.stringify({ raw_user_meta_data: { ...me.raw_user_meta_data, ...(b.data ?? {}) }, ...(b.password ? { encrypted_password: b.password } : {}), updated_at: new Date().toISOString() }) });
      return say(200, shape(now));
    }
    if (p === "/auth/v1/token") {
      const b = JSON.parse(raw.toString() || "{}"); let me = null;
      if (u.searchParams.get("grant_type") === "password") { me = (await auth(`/users?email=eq.${encodeURIComponent(b.email)}`))[0] ?? null; if (!me || me.encrypted_password !== b.password) return say(400, { code: 400, error_code: "invalid_credentials", msg: "Invalid login credentials" }); }
      else if (String(b.refresh_token ?? "").startsWith("r-")) me = await one(b.refresh_token.slice(2));
      return me ? say(200, session(me)) : say(400, { code: 400, error_code: "refresh_token_not_found", msg: "Invalid Refresh Token" });
    }
    if (p === "/auth/v1/logout") return say(204);
    const admin = /^\/auth\/v1\/admin\/users(?:\/([0-9a-f-]+))?$/.exec(p);
    if (admin) {
      if (bearer !== "service-drawing") return say(401, { msg: "not the server" });
      if (!admin[1]) { const n = Number(u.searchParams.get("per_page") ?? 50), g = Number(u.searchParams.get("page") ?? 1); const all = await auth(`/users?order=created_at.desc&limit=${n}&offset=${(g - 1) * n}`); return say(200, { users: all.map(shape), aud: "authenticated" }, { "x-total-count": String(all.length) }); }
      const me = await one(admin[1]); if (!me) return say(404, { msg: "User not found" });
      if (req.method === "PUT") { const b = JSON.parse(raw.toString() || "{}"); const [now] = await auth(`/users?id=eq.${me.id}`, { method: "PATCH", body: JSON.stringify({ raw_user_meta_data: { ...me.raw_user_meta_data, ...(b.user_metadata ?? {}) }, raw_app_meta_data: { ...me.raw_app_meta_data, ...(b.app_metadata ?? {}) } }) }); return say(200, shape(now)); }
      if (req.method === "DELETE") { await auth(`/users?id=eq.${me.id}`, { method: "DELETE" }); return say(200, {}); }
      return say(200, shape(me));
    }
    if (p.startsWith("/storage/v1/")) {
      const pub = /^\/storage\/v1\/object\/(?:public\/|authenticated\/)?([^/]+)\/(.+)$/.exec(p);
      if (/^\/storage\/v1\/object\/list\//.test(p)) { const b = p.split("/").pop(), { prefix = "" } = JSON.parse(raw.toString() || "{}"); return say(200, [...files.keys()].filter((k) => k.startsWith(`${b}/${prefix}`)).map((k) => ({ name: k.slice(`${b}/${prefix}`.length).replace(/^\//, ""), id: k }))); }
      if (req.method === "DELETE") { const b = p.split("/")[4]; const { prefixes = [] } = JSON.parse(raw.toString() || "{}"); for (const x of prefixes) files.delete(`${b}/${x}`); return say(200, prefixes.map((name) => ({ name }))); }
      if (pub && (req.method === "POST" || req.method === "PUT")) {
        let body = raw, type = req.headers["content-type"] ?? "application/octet-stream";
        if (type.startsWith("multipart/")) { const form = await new Response(raw, { headers: { "content-type": type } }).formData(); for (const [, v] of form) if (typeof v !== "string") { body = Buffer.from(await v.arrayBuffer()); type = v.type; } }
        files.set(`${pub[1]}/${decodeURIComponent(pub[2])}`, { body, type }); return say(200, { Key: `${pub[1]}/${pub[2]}`, Id: crypto.randomUUID() });
      }
      if (pub) { const f = files.get(`${pub[1]}/${decodeURIComponent(pub[2])}`); if (!f) return say(404, { error: "not_found" }); res.writeHead(200, { ...cors, "content-type": f.type, "cache-control": "max-age=3600" }); return res.end(f.body); }
      return say(404, {});
    }
    if (p.startsWith("/rest/v1/") || p === "/rest/v1") {
      const headers = {}; for (const [k, v] of Object.entries(req.headers)) if (!["host", "connection", "content-length", "authorization", "apikey", "origin", "accept-encoding", "transfer-encoding"].includes(k)) headers[k] = v;
      headers.authorization = `Bearer ${swap(bearer)}`;
      const r = await fetch(`${REST}${req.url.slice("/rest/v1".length)}`, { method: req.method, headers, body: ["GET", "HEAD"].includes(req.method) ? undefined : raw });
      const out = Buffer.from(await r.arrayBuffer()); const h = { ...cors }; for (const k of ["content-type", "content-range", "location", "preference-applied"]) if (r.headers.get(k)) h[k] = r.headers.get(k);
      if (r.status >= 400 && r.status !== 406) log.push({ refused: r.status, method: req.method, path: req.url, who: who?.email ?? bearer.slice(0, 8), said: out.toString().slice(0, 400) });
      res.writeHead(r.status, h); return res.end(r.status === 204 || r.status === 304 || req.method === "HEAD" ? undefined : out);
    }
    return say(404, { message: "not here" });
  } catch (e) { log.push({ error: String(e.message ?? e), path: req.url }); return say(500, { message: String(e.message ?? e) }); }
}).listen(PORT, "127.0.0.1", () => console.log(`the door is on ${PORT}`));
