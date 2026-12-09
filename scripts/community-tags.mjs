#!/usr/bin/env node
// The Community posts the owner tagged, for a chat to read and act on (his word, 2026-12-09: "add a button and call it
// "Tag". this buttons use will be for you to actually read and implement the suggestion. so i tag community posts. and
// when we work on purify you tell me which ones you worked on").
//
//   node scripts/community-tags.mjs           the open tags first, each with its words, author, day and link
//   node scripts/community-tags.mjs --all     the worked ones too
//   node scripts/community-tags.mjs --json    the raw answer, with what the record says of each
//
// It reads https://purifyapp.net/api/owner/community-tags, whose read-only key the cloud environment's proxy holds
// (docs/owner-digest.md); no chat sees the key. What a chat did about a tag is written in docs/community-tags.json, by
// post id alone, so the public repository never holds a reader's words (docs/community-tags.md).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// The key reaches purifyapp.net only through the cloud environment's proxy, and Node's fetch ignores HTTPS_PROXY unless
// NODE_USE_ENV_PROXY is set: run again with it, once (as scripts/owner-report.mjs does).
if (process.env.HTTPS_PROXY && process.env.NODE_USE_ENV_PROXY !== "1") {
  const { spawnSync } = await import("node:child_process");
  const r = spawnSync(process.execPath, ["--no-warnings", process.argv[1], ...process.argv.slice(2)], { stdio: "inherit", env: { ...process.env, NODE_USE_ENV_PROXY: "1" } });
  process.exit(r.status ?? 1);
}

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const RECORD = path.join(ROOT, "docs", "community-tags.json");

const args = process.argv.slice(2);
const all = args.includes("--all"), asJson = args.includes("--json");

const res = await fetch("https://purifyapp.net/api/owner/community-tags", { headers: { accept: "application/json" } });
if (!res.ok) {
  console.error(`purifyapp.net answered ${res.status}: the tags could not be read. A 404 means the key did not reach it (docs/owner-digest.md).`);
  process.exit(1);
}
const { tags = [] } = await res.json();
const record = JSON.parse(fs.readFileSync(RECORD, "utf8"));
const worked = new Map((record.worked ?? []).map((w) => [w.post, w]));

const rows = tags.map((t) => ({ ...t, worked: worked.get(t.postId) ?? null }));
if (asJson) {
  console.log(JSON.stringify(rows, null, 2));
  process.exit(0);
}
const open = rows.filter((r) => !r.worked), done = rows.filter((r) => r.worked);
const day = (iso) => (iso ? iso.slice(0, 10) : "?");
const line = (s, n) => String(s ?? "").replace(/\s+/g, " ").trim().slice(0, n);

console.log(`${tags.length} tagged · ${open.length} open · ${done.length} worked on\n`);
for (const r of all ? [...open, ...done] : open) {
  const p = r.post;
  console.log(`${r.worked ? "worked" : "OPEN  "}  tagged ${day(r.taggedAt)}  ${r.postId}`);
  if (!p) console.log("        the post is gone");
  else {
    console.log(`        ${p.author ?? "?"} · ${day(p.createdAt)} · ${p.kind ?? "post"} · ${p.replies} replies${p.status !== "visible" ? ` · ${p.status}` : ""}`);
    if (p.title) console.log(`        ${line(p.title, 160)}`);
    console.log(`        ${line(p.body, 600)}`);
  }
  console.log(`        ${r.url}`);
  if (r.worked) console.log(`        worked ${r.worked.on}: ${r.worked.what}${r.worked.commit ? ` (${r.worked.commit})` : ""}`);
  console.log("");
}
