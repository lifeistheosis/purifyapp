// The made-up house, asked as its readers ask it: the same addresses the apps and the website call, with a reader's own sign-in.
import fs from "node:fs";
import { execFileSync } from "node:child_process";
export const WEB = `http://localhost:${process.env.WEB_PORT ?? 3100}`, DOOR = "http://127.0.0.1:3199";
const READERS = JSON.parse(fs.readFileSync("/home/user/house/house/readers.json", "utf8"));
const tokens = {};
export async function token(reader) {
  if (tokens[reader]) return tokens[reader];
  const r = await fetch(`${DOOR}/auth/v1/token?grant_type=password`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email: READERS[reader].email, password: "made-up-pass" }) });
  const s = await r.json(); if (!s.access_token) throw new Error(`no session for ${reader}`);
  return (tokens[reader] = s.access_token);
}
/** One call as a reader (null: signed out). Each reader comes from an address of their own, so one does not use up another's limit. */
export async function api(reader, method, path, body) {
  const headers = { origin: "https://localhost", "x-forwarded-for": `10.1.1.${reader ? READERS[reader].id.slice(-2) : 9}` };
  if (reader) headers.authorization = `Bearer ${await token(reader)}`;
  if (body !== undefined && !(body instanceof FormData)) headers["content-type"] = "application/json";
  const r = await fetch(WEB + path, { method, headers, body: body === undefined ? undefined : body instanceof FormData ? body : JSON.stringify(body) });
  const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch {}
  return { status: r.status, body: j ?? t.slice(0, 200) };
}
export const sql = (q) => execFileSync("psql", ["-h", "/var/lib/postgresql/house", "-p", "54332", "-U", "postgres", "-d", "postgres", "-v", "ON_ERROR_STOP=1", "-Atc", q], { stdio: ["ignore", "pipe", "pipe"] }).toString().trim();
export const ID = (r) => READERS[r].id;
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export const line = (who, what, got) => console.log(`${who.padEnd(11)} ${what.padEnd(66)} ${got}`);
