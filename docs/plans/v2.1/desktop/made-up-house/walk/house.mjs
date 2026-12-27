// The made-up database at hand: ask it, put a reader back as they were, read what was written to it.
import { execFileSync } from "node:child_process";
const ROOM = process.env.HOUSE_ROOM ?? "/var/lib/postgresql/house", PORT = process.env.HOUSE_PORT ?? "54332";
export const sql = (q) => execFileSync("psql", ["-h", ROOM, "-p", PORT, "-U", "postgres", "-d", "postgres", "-v", "ON_ERROR_STOP=1", "-Atc", q], { stdio: ["ignore", "pipe", "pipe"] }).toString().trim();
export const ID = (n) => `00000000-0000-4000-8000-0000000000${n}`;
export const log = async (clear = false) => (await (await fetch(`http://127.0.0.1:3199/__log${clear ? "?clear=1" : ""}`)).json());
export const mode = (m) => fetch("http://127.0.0.1:3199/__mode", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(m) });
export const row = (n, cols = "display_name, handle, status_text, bio, patron_saint") => sql(`select row_to_json(x) from (select ${cols} from public.profiles where id='${ID(n)}') x`);
export const auth = (n) => sql(`select raw_user_meta_data->>'display_name' from auth.users where id='${ID(n)}'`);
let bad = 0; export const say = (ok, what, more = "") => { if (!ok) bad++; console.log(`${ok ? "ok  " : "LOOK"} ${what}${more !== "" ? "  ·  " + more : ""}`); }; export const bads = () => bad;

const quoted = (v) => { const d = String.fromCharCode(36) + "n" + String.fromCharCode(36); return d + v + d; };
export const nameOf = (n) => sql(`select display_name from public.profiles where id='${ID(n)}'`);
export const setName = (n, v) => { sql(`update public.profiles set display_name=${quoted(v)} where id='${ID(n)}'`); sql(`update auth.users set raw_user_meta_data = raw_user_meta_data || jsonb_build_object('display_name', ${quoted(v)}::text) where id='${ID(n)}'`); };
