// The agent's side of the patch-notes review queue.
//
// WHY. /admin?tab=patch-notes shows the owner every proposed change to a
// release note as a tracked change: before, after, Accept / Deny / Suggest.
// This script is how a proposal gets INTO that queue without the agent
// writing straight into source, and how the agent reads the owner's answer.
// CLAUDE.md rule 8: no paid APIs for internal tooling; the agent is the
// pipeline. So there is no model call here. The agent writes the draft, runs
// this, and the owner sees it in the panel.
//
// Service role only, never in CI. Reads .env.local like scripts/seed-shop.mjs.
//
// Usage:
//   node scripts/patch-notes.mjs propose --file draft.json [--summary "..."] [--parent <id>]
//       Files one revision. draft.json is one note:
//         { "version": "1.4", "kind": "...", "date": "2026-09-10",
//           "title": "...", "blurb": "...",
//           "items": [{ "category": "fixes", "text": "..." }, "..."] }
//       An item is a plain string or a line filed under one of the Update
//       Hierarchy's categories: fixes, saints, library, shop, perks, stats.
//       From 1.4 every release accounts for all six; see docs/UPDATE-HIERARCHY.md.
//       A release may also carry "name", the word or two it goes by beside its
//       number (lib/whatsNew/releaseName.ts). It goes on the release's own note
//       and never on a patch, which goes by its release's. A draft that leaves
//       "name" out keeps the name the live note has; "name": "" takes it off.
//       `date` may also be "September 10, 2026". The live row with the same
//       version, if any, is snapshotted as `before`. DRY RUN unless --apply.
//       --summary defaults to "Claude changed <fields> in <version>".
//       --parent answers a suggestion the owner sent back.
//
//   node scripts/patch-notes.mjs propose --changed [--apply]
//       Files one revision for every note whose words in
//       data/changelog/entries.json differ from the live table's: the
//       release's own changes to old notes (1.9 says their keys, hovering
//       and code in plain words) and its own note, each with its before and
//       after, for the owner's Accept or Accept all in /admin. The table's
//       title, and a release name the file does not give, are kept; a note
//       that already waits in the queue is left to that revision. Run it
//       BEFORE `pull --apply`: a pull writes the table's words into the file,
//       and would take back every change the table has not accepted yet.
//       lib/whatsNew/branchWords.ts finds the same notes for the panel's own
//       button, after a deploy. DRY RUN unless --apply.
//
//   node scripts/patch-notes.mjs inbox
//       Prints every pending and suggested revision, with the owner's note.
//       A `suggested` row is the owner saying "not like that, like this":
//       read the note, read their `after`, and answer with propose --parent.
//
//   node scripts/patch-notes.mjs pull [--apply]
//       Also writes the published board_messages into data/changelog/board.json.
//       Writes the PUBLISHED rows back into data/changelog/entries.json,
//       newest first, in the page's display date format. Run this before a
//       native build and as step 1 of the release ritual, because the static
//       export bundles the file and never reads the table. Dry run prints the
//       diff in versions; --apply writes.

import fs from "node:fs/promises";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

const ROOT = process.cwd();
const args = process.argv.slice(2);
const cmd = args[0];
const APPLY = args.includes("--apply");
const opt = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};

if (!["propose", "inbox", "pull"].includes(cmd)) {
  console.error("Usage: node scripts/patch-notes.mjs <propose|inbox|pull> [options]");
  process.exit(1);
}

// Minimal .env.local loader (no dotenv dependency in this repo).
try {
  const env = await fs.readFile(path.join(ROOT, ".env.local"), "utf8");
  // \r?\n, not \n. On Windows the file is CRLF, `.` in a JS regex never
  // matches \r, so a \n split left every line unmatched and every key unset.
  // scripts/grandfather-plus.mjs and scripts/seed-shop.mjs had the \n split
  // too, and failed the same way; both split on \r?\n since 2026-09-27.
  for (const line of env.split(/\r?\n/)) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim();
  }
} catch {
  /* rely on the process env */
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.");
  process.exit(1);
}
const admin = createClient(url, key, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const isoToDisplay = (iso) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  return m ? `${MONTHS[Number(m[2]) - 1]} ${Number(m[3])}, ${m[1]}` : iso;
};
const displayToIso = (d) => {
  if (/^\d{4}-\d{2}-\d{2}$/.test(d)) return d;
  const m = /^([A-Za-z]+)\s+(\d{1,2}),\s*(\d{4})$/.exec(String(d).trim());
  if (!m) return null;
  const idx = MONTHS.findIndex((n) => n.toLowerCase() === m[1].toLowerCase());
  if (idx < 0) return null;
  return `${m[3]}-${String(idx + 1).padStart(2, "0")}-${String(m[2]).padStart(2, "0")}`;
};

const NOTE_COLUMNS = "id, version, kind, date, title, blurb, items, status, updated_at";
const FIELDS = ["version", "name", "kind", "date", "title", "blurb"];

// A release's name. Copies of RELEASE_NAME_MAX, featureRelease and ownsName
// (lib/whatsNew/releaseName.ts, lib/whatsNew/version.ts), for the reason the
// category ids below are a copy; lib/whatsNew/__tests__/releaseName.test.ts
// reads this file and fails if the length ever disagrees.
const NAME_MAX = 32;
const featureRelease = (v) => String(v).split(".").slice(0, 2).join(".");
const ownsName = (v) => String(v).trim().length > 0 && featureRelease(String(v).trim()) === String(v).trim();
const cleanName = (raw) => (typeof raw === "string" ? raw.trim() : "");

// patch_notes.name is one column added after the table, by SQL the owner
// runs. Until it is there, a select that names it fails whole (42703, or
// PGRST204 from PostgREST's own schema cache), so every read asks for the
// name and asks again without it where the table has none. `named` says the
// table answered with its name column.
const columnAbsent = (error) => error?.code === "42703" || error?.code === "PGRST204";
async function readNotes(build) {
  const first = await build(`${NOTE_COLUMNS}, name`);
  if (!columnAbsent(first.error)) return { ...first, named: !first.error };
  return { ...(await build(NOTE_COLUMNS)), named: false };
}

// The Update Hierarchy's six category ids. A copy of UPDATE_CATEGORY_IDS in
// lib/whatsNew/updateHierarchy.ts, because a plain .mjs script cannot import
// TypeScript; lib/whatsNew/__tests__/updateHierarchy.test.ts reads this file
// and fails if the two lists ever disagree.
const CATEGORY_IDS = ["fixes", "saints", "library", "shop", "perks", "stats"];

// One line: a string, or { category, text } filed under the hierarchy. Mirrors
// normaliseItem there: an unknown category degrades to its text, never "[object
// Object]" and never a dropped line.
function normItem(it) {
  if (typeof it === "string") return it;
  if (it && typeof it === "object" && typeof it.text === "string") {
    // A row of What's new keeps its name, its page and its keys (2.1; headOf in updateHierarchy.ts).
    const head = typeof it.title === "string" && it.title.trim() ? { title: it.title, ...(it.href ? { href: it.href } : {}), ...(it.say ? { say: it.say } : {}) } : null;
    if (CATEGORY_IDS.includes(it.category)) return { category: it.category, ...head, text: it.text };
    return head ? { ...head, text: it.text } : it.text;
  }
  if (typeof it === "number" || typeof it === "boolean") return String(it);
  return null;
}

function normItems(items) {
  return Array.isArray(items) ? items.map(normItem).filter((it) => it !== null) : [];
}

const itemKey = (it) => (it === undefined || it === null ? "" : typeof it === "string" ? it : `${it.category ?? ""} ${it.title ?? ""} ${it.href ?? ""} ${it.text}`);

function shape(row) {
  return {
    version: row.version,
    name: cleanName(row.name),
    kind: row.kind ?? "",
    date: row.date,
    title: row.title ?? "",
    blurb: row.blurb ?? "",
    items: normItems(row.items),
  };
}

function describe(before, after) {
  if (!before) return `Claude proposed a new note, ${after.version}`;
  const parts = [];
  for (const f of FIELDS) if ((before[f] ?? "") !== (after[f] ?? "")) parts.push(`the ${f}`);
  const max = Math.max(before.items.length, after.items.length);
  const items = [];
  for (let i = 0; i < max; i++) if (itemKey(before.items[i]) !== itemKey(after.items[i])) items.push(i + 1);
  if (items.length === 1) parts.push(`item ${items[0]}`);
  else if (items.length > 1) parts.push(`items ${items.join(", ")}`);
  if (parts.length === 0) return null;
  const list = parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}`;
  return `Claude changed ${list} in ${after.version}`;
}

// Thrown by fail() and caught at the bottom. process.exit() from inside an
// awaited supabase call trips a libuv assertion on Windows (UV_HANDLE_CLOSING)
// and turns a clean "exit 1" into a crash with exit 127.
class Quit extends Error {}
function fail(msg) {
  console.error(msg);
  process.exitCode = 1;
  throw new Quit(msg);
}
function done() {
  throw new Quit("done");
}

// supabase-js answers a missing relation with PostgREST's PGRST205, not
// Postgres's 42P01; see lib/admin/tableAbsent.ts.
function absent(error) {
  return error?.code === "42P01" || error?.code === "PGRST205";
}

try {

if (cmd === "propose" && args.includes("--changed")) {
  const entries = JSON.parse(await fs.readFile(path.join(ROOT, "data/changelog/entries.json"), "utf8"));
  const { data: rows, error, named } = await readNotes((columns) => admin.from("patch_notes").select(columns));
  if (absent(error)) fail("patch_notes is not applied. Merge supabase/migrations/20260904000100_patch_notes.sql first.");
  if (error) fail(`read failed: ${error.message}`);
  const { data: open, error: openErr } = await admin.from("patch_note_revisions").select("version").in("status", ["pending", "suggested"]);
  if (openErr) fail(`read failed: ${openErr.message}`);
  const waiting = new Set((open ?? []).map((r) => r.version));
  const byVersion = new Map((rows ?? []).map((r) => [r.version, r]));
  const found = [];
  for (const e of entries) {
    if (waiting.has(e.version)) {
      console.log(`  ${e.version}: already waits in the queue; left to it`);
      continue;
    }
    const iso = displayToIso(e.date ?? "");
    if (!iso) {
      console.log(`  ${e.version}: the file's date "${e.date}" is not Month D, YYYY; skipped`);
      continue;
    }
    const row = byVersion.get(e.version) ?? null;
    const before = row ? shape(row) : null;
    // What only the table holds is kept: its title, and a name the file does not give.
    const after = shape({ ...e, name: cleanName(e.name) || cleanName(row?.name), date: iso, title: row?.title ?? "" });
    if (before && JSON.stringify(before) === JSON.stringify(after)) continue;
    if (/—/.test(JSON.stringify(after))) fail(`${e.version} in the file carries an em dash. Release notes may not. Fix it and run again.`);
    const summary = describe(before, after);
    if (summary) found.push({ row, before, after, summary });
  }
  if (found.length === 0) {
    console.log("Every note in the file says what the table says. Nothing to propose.");
    done();
  }
  console.log(`${APPLY ? "Filing" : "Would file"} ${found.length}:`);
  for (const f of found) console.log(`  ${f.summary}`);
  if (found.some((f) => f.after.name) && !named) console.log("  patch_notes has no name column yet: a proposal that gives a name waits, and accepting it is refused until the owner adds the column.");
  if (!APPLY) {
    console.log("Dry run. Add --apply to write them.");
    done();
  }
  const { error: insErr } = await admin.from("patch_note_revisions").insert(
    found.map((f) => ({ note_id: f.row?.id ?? null, version: f.after.version, author: "claude", summary: f.summary, before: f.before, after: f.after, status: "pending" })),
  );
  if (insErr) fail(`insert failed: ${insErr.message}`);
  console.log(`Filed ${found.length}. They wait in /admin?tab=patch-notes, with Accept all.`);
}

if (cmd === "propose" && !args.includes("--changed")) {
  const file = opt("--file");
  if (!file) fail("propose needs --file <draft.json>");
  const raw = JSON.parse(await fs.readFile(path.resolve(ROOT, file), "utf8"));
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) fail("draft must be one note object");
  const iso = displayToIso(raw.date ?? "");
  if (!iso) fail(`date "${raw.date}" must be YYYY-MM-DD or "Month D, YYYY"`);
  const after = shape({ ...raw, date: iso });
  if (!after.version) fail("draft needs a version");
  if (raw.name !== undefined && typeof raw.name !== "string") fail('"name" must be text, or left out of the draft.');
  const text = JSON.stringify(after);
  if (/—/.test(text)) fail("the draft carries an em dash. Release notes may not. Fix it and run again.");

  const { data: live, error, named } = await readNotes((columns) =>
    admin.from("patch_notes").select(columns).eq("version", after.version).maybeSingle(),
  );
  if (absent(error)) fail("patch_notes is not applied. Merge supabase/migrations/20260904000100_patch_notes.sql first.");
  if (error) fail(`read failed: ${error.message}`);

  const before = live ? shape(live) : null;
  // A draft that says nothing about the name keeps the live note's, so a
  // proposal about the blurb cannot take a release's name off by accident.
  if (raw.name === undefined && before) after.name = before.name;
  if (after.name.length > NAME_MAX) fail(`the name is ${after.name.length} characters. A release's name is at most ${NAME_MAX}.`);
  // The classes NAME_ONE_LINE refuses in lib/whatsNew/releaseName.ts: control
  // characters, the line and paragraph separators, and the direction marks.
  if (/[\p{Cc}\p{Zl}\p{Zp}\p{Bidi_Control}]/u.test(after.name)) fail("the name must be one line of plain text.");
  // NAME_HAS_TEXT in the same file: a name of only unseen characters is no name.
  if (after.name && !/[\p{L}\p{N}]/u.test(after.name)) fail("the name must hold a letter or a number.");
  if (after.name && !ownsName(after.version)) {
    const release = featureRelease(after.version);
    fail(`${after.version} is a patch and goes by ${release}'s name. Set the name on ${release} and leave it out of this draft.`);
  }
  const summary = opt("--summary") ?? describe(before, after);
  if (!summary) fail(`nothing differs from the live ${after.version}; nothing to propose`);

  console.log(`${APPLY ? "Filing" : "Would file"}: ${summary}`);
  console.log(before ? `  against live row ${live.id} (${live.status})` : "  as a new note");
  if (after.name && !named) {
    console.log("  patch_notes has no name column yet. The proposal can wait in the queue, but accepting it is refused until the owner adds the column.");
  }
  if (!APPLY) {
    console.log("Dry run. Add --apply to write it.");
    done();
  }
  const { data, error: insErr } = await admin
    .from("patch_note_revisions")
    .insert({
      note_id: live?.id ?? null,
      version: after.version,
      author: "claude",
      summary,
      before,
      after,
      status: "pending",
      parent_id: opt("--parent") ?? null,
    })
    .select("id")
    .maybeSingle();
  if (insErr) fail(`insert failed: ${insErr.message}`);
  console.log(`Filed revision ${data.id}. It is waiting in /admin?tab=patch-notes.`);
}

if (cmd === "inbox") {
  const { data, error } = await admin
    .from("patch_note_revisions")
    .select("*")
    .in("status", ["pending", "suggested"])
    .order("created_at", { ascending: true });
  if (absent(error)) fail("patch_notes is not applied. Merge supabase/migrations/20260904000100_patch_notes.sql first.");
  if (error) fail(`read failed: ${error.message}`);
  if (!data || data.length === 0) {
    console.log("Inbox empty. Nothing pending, nothing sent back.");
    done();
  }
  for (const r of data) {
    console.log(`\n${r.status.toUpperCase()}  ${r.id}`);
    console.log(`  ${r.summary}`);
    console.log(`  by ${r.author}, ${r.created_at}${r.parent_id ? `, answers ${r.parent_id}` : ""}`);
    if (r.status === "suggested") {
      console.log(`  ${r.reviewed_by_email ?? "the owner"} sent it back on ${r.reviewed_at}:`);
      console.log(`  > ${(r.review_note ?? "").split("\n").join("\n  > ")}`);
      console.log("  Their version of the note is in `after` below. Answer with: propose --parent " + r.id);
    }
    console.log("  after:", JSON.stringify(r.after, null, 2).split("\n").join("\n  "));
  }
}

if (cmd === "pull") {
  const { data, error, named } = await readNotes((columns) =>
    admin
      .from("patch_notes")
      .select(columns)
      .eq("status", "published")
      .order("date", { ascending: false })
      .order("version", { ascending: false }),
  );
  if (absent(error)) fail("patch_notes is not applied. Merge supabase/migrations/20260904000100_patch_notes.sql first.");
  if (error) fail(`read failed: ${error.message}`);
  if (!data || data.length === 0) fail("patch_notes has no published rows; refusing to empty entries.json");

  const target = path.join(ROOT, "data/changelog/entries.json");
  const current = JSON.parse(await fs.readFile(target, "utf8"));
  // While the table has no name column it cannot hold a name, so a name
  // already in the file is kept: a pull must not take off what only the file
  // could carry.
  const inFile = new Map(current.map((e) => [e.version, e.name]));
  const next = data.map((r) => {
    // The name is written only where there is one, and only on the release's
    // own entry: every release before names keeps the five keys it had.
    const name = ownsName(r.version) ? cleanName(named ? r.name : inFile.get(r.version)) : "";
    return {
      version: r.version,
      ...(name ? { name } : {}),
      kind: r.kind ?? "",
      date: isoToDisplay(r.date),
      blurb: r.blurb ?? "",
      items: normItems(r.items),
    };
  });
  const bad = next.find((e) => /—/.test(JSON.stringify(e)));
  if (bad) fail(`live row ${bad.version} carries an em dash; fix it in /admin before pulling`);

  const was = new Set(current.map((e) => e.version));
  const now = new Set(next.map((e) => e.version));
  const added = [...now].filter((v) => !was.has(v));
  const removed = [...was].filter((v) => !now.has(v));
  const changed = next.filter((e) => {
    const c = current.find((x) => x.version === e.version);
    return c && JSON.stringify(c) !== JSON.stringify(e);
  }).map((e) => e.version);

  console.log(`${next.length} published rows, ${current.length} in the file.`);
  console.log(`  added: ${added.join(", ") || "none"}`);
  console.log(`  removed: ${removed.join(", ") || "none"}`);
  console.log(`  changed: ${changed.join(", ") || "none"}`);
  if (added.length + removed.length + changed.length === 0) {
    // No done() here: the board block below still has to run.
    console.log("entries.json already matches.");
  } else if (!APPLY) {
    console.log("Dry run. Add --apply to write entries.json.");
  } else {
    await fs.writeFile(target, JSON.stringify(next, null, 2) + "\n");
    console.log(`Wrote ${target}. Run npm run test:unit; notesAgree checks it against patches.json.`);
  }
}

if (cmd === "pull") {
  // The board, same rules. A missing table is not a failure here: the notes
  // may have moved to the database before the board did.
  const { data, error } = await admin
    .from("board_messages")
    .select("week, date, eyebrow, headline, body")
    .eq("status", "published")
    .order("date", { ascending: false });
  if (absent(error)) {
    console.log("board_messages is not applied; board.json left alone.");
  } else if (error) {
    fail(`board read failed: ${error.message}`);
  } else if (!data || data.length === 0) {
    console.log("board_messages has no published rows; board.json left alone.");
  } else {
    const target = path.join(ROOT, "data/changelog/board.json");
    const current = JSON.parse(await fs.readFile(target, "utf8"));
    const next = data.map((r) => ({
      week: r.week,
      date: r.date,
      eyebrow: r.eyebrow ?? "",
      headline: r.headline ?? "",
      body: Array.isArray(r.body) ? r.body.map(String) : [],
    }));
    const bad = next.find((e) => /—/.test(JSON.stringify(e)));
    if (bad) fail(`board ${bad.week} carries an em dash; fix it in /admin before pulling`);
    if (JSON.stringify(current) === JSON.stringify(next)) {
      console.log("board.json already matches.");
    } else if (!APPLY) {
      console.log(`board.json would change: ${current.length} -> ${next.length} messages. Add --apply.`);
    } else {
      await fs.writeFile(target, JSON.stringify(next, null, 2) + "\n");
      console.log(`Wrote ${target}.`);
    }
  }
}
} catch (e) {
  if (!(e instanceof Quit)) throw e;
}
