/* A stand-in for the page's board and its connector, so the page can be tried without touching his.
   The page it opens is ../visualizer.html, or the file named in PAGE. Pictures go to SHOTS, when it is given. */
import fs from "node:fs";
import http from "node:http";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
const here = (f) => fileURLToPath(new URL(f, import.meta.url)), BOARDS = JSON.parse(fs.readFileSync(here("./boards.json"), "utf8")), PICTURE = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mM4ceLEfwAIDAN3Ff3z2gAAAABJRU5ErkJggg==", "base64");
export const THE_PAGE = process.env.PAGE || here("../visualizer.html"), SHOTS = process.env.SHOTS ? process.env.SHOTS.replace(/\/?$/, "/") : "";
export const shot = (p, name) => (SHOTS ? p.screenshot({ path: SHOTS + name }) : Promise.resolve());
const stub = (seed) => {
  const late = Date.now() - new Date(seed.read || Date.now()), move = (o) => { for (const k in o) { if (k === "at" && typeof o[k] === "string") o[k] = new Date(+new Date(o[k]) + late).toISOString(); else if (o[k] && typeof o[k] === "object") move(o[k]); } }; for (const k of ["over", "chats", "log", "plan"]) move(seed[k]); if (window.__seedFix) window.__seedFix(seed);
  const subs = {}, tell = (p) => (subs[p] || []).forEach((f) => f()), snap = (rows) => ({ docs: rows.map((r) => ({ id: r.id, exists: true, data: () => structuredClone(r) })) });
  const q = (what) => ({ orderBy: () => q(what), limit: () => q(what), onSnapshot: (f) => { const go = () => f(snap(seed[what])); (subs[what] ||= []).push(go); setTimeout(go, 10); return () => {}; } });
  const merge = (a, b) => { for (const k in b) a[k] = b[k] && typeof b[k] === "object" && !Array.isArray(b[k]) && a[k] && typeof a[k] === "object" && !Array.isArray(a[k]) ? merge({ ...a[k] }, b[k]) : b[k]; return a; }, one = new Map();
  window.__board = seed; window.__tell = tell; window.__rang = []; window.__writes = []; window.__clash = 0; window.__reply = window.__reply || []; window.__wait = window.__wait ?? 40; window.__write = window.__write ?? 30;
  const doc = (p) => { const [c, id] = p.split("/"), key = { overseer: "over" }[id] || id; return {
    onSnapshot: (f) => { const go = () => f({ exists: key === "log" || !!seed[key], data: () => (key === "log" ? { rows: seed.log } : structuredClone(seed[key])) }); (subs[p] ||= []).push(go); setTimeout(go, 10); return () => {}; },
    update: async (d) => { if (one.get(p)) window.__clash += 1; one.set(p, true); window.__writes.push([p, structuredClone(d)]); await new Promise((ok) => setTimeout(ok, window.__write)); one.set(p, false); if (window.__down) throw { code: "unavailable", message: "down" }; const row = seed[c].find((x) => x.id === id); if (!row) throw { code: "invalid_argument", message: "no document" }; merge(row, structuredClone(d)); tell(c); },
    set: async (d) => { seed[key] = d; setTimeout(() => tell(p), 30); } }; };
  const mcp = { listTools: async () => { if (window.__road === "gone") return { servers: [] }; return { servers: [{ server: "Claude Code Remote", kind: "connector", authStatus: "unknown", tools: [{ name: "update_trigger" }] }] }; },
    callTool: async (server, tool, input) => { window.__rang.push({ server, tool, input, at: Date.now(), live: navigator.userActivation?.isActive }); await new Promise((ok) => setTimeout(ok, window.__wait)); const r = window.__reply.shift(); if (r) throw r === "clock" ? { code: "tool_error", message: `failed to update trigger: run_once_at must be in the future. It is now ${new Date(Date.now() + 9 * 60000).toISOString().replace(/\.\d+/, "")}, and run_once_at was read as ${input.run_once_at}. Nothing was changed.` } : { code: r, message: r }; return { content: [], payload: { trigger: { id: input.trigger_id, enabled: input.enabled, updated_at: new Date(Date.now() + (window.__server || 0)).toISOString() } } }; } };
  window.claude = { use: async (n) => (n === "db" ? { collection: q, doc } : n === "mcp" ? (window.__road === "none" ? null : mcp) : null) };
};
export const page = (board, file = THE_PAGE) => { const t = fs.readFileSync(file, "utf8"), k = t.lastIndexOf("<script>"); return t.slice(0, k) + `<script>(${stub})(${JSON.stringify(BOARDS[board]).replace(/</g, "\\u003c")})</script>\n` + t.slice(k); };
export async function serve(pages) { const s = http.createServer((q, r) => { if (q.url.startsWith("/_blob/")) { r.setHeader("content-type", "image/png"); return r.end(PICTURE); } r.setHeader("content-type", "text/html; charset=utf-8"); r.end(pages[q.url.split(/[?#]/)[0]] || ""); }).listen(0); await new Promise((ok) => s.once("listening", ok)); return { url: `http://127.0.0.1:${s.address().port}`, close: () => s.close() }; }
export const launch = (o = {}) => { const own = "/opt/pw-browsers/chromium"; return chromium.launch({ ...(fs.existsSync(own) ? { executablePath: own } : {}), ...o }); };
